// Rules for partner courses that both servers share (the partner server edits and submits,
// the admin server reviews). Pure functions: nothing here touches a database.
// Design: fitrition-partner-app/lib/doc/courses_flow.md.

export const COURSE_FORMATS = ["course", "playlist", "short"] as const;
export const COURSE_STATUSES = ["draft", "in_review", "changes_requested", "published", "rejected", "archived"] as const;
export const COURSE_LEVELS = ["beginner", "intermediate", "advanced", "all"] as const;
export const LESSON_SOURCES = ["youtube", "upload"] as const;

export type CourseFormat = (typeof COURSE_FORMATS)[number];
export type CourseStatus = (typeof COURSE_STATUSES)[number];

export const LIMITS = {
  titleMin: 3,
  titleMax: 120,
  descriptionMax: 4000,
  lessonTitleMax: 120,
  moduleTitleMax: 120,
  maxTags: 10,
  maxModules: 50,
  maxLessons: 200,
  shortMaxSeconds: 90, // a short video is at most this long
  maxLessonSeconds: 6 * 60 * 60,
} as const;

/** States in which the partner may change the content. In review the course is locked. */
export const EDITABLE_STATUSES: readonly CourseStatus[] = ["draft", "changes_requested"];
/** States that still count as "a version being worked on" for a published course. */
export const OPEN_VERSION_STATUSES: readonly CourseStatus[] = ["draft", "in_review", "changes_requested"];

const TRANSITIONS: Record<CourseStatus, readonly CourseStatus[]> = {
  draft: ["in_review"],
  in_review: ["published", "changes_requested", "rejected"],
  changes_requested: ["in_review"],
  published: ["archived"],
  archived: ["published"], // the partner restoring it; a taken-down course is blocked separately
  rejected: [],
};

export const canTransition = (from: CourseStatus, to: CourseStatus): boolean => TRANSITIONS[from]?.includes(to) ?? false;

/**
 * The 11-character video id from a YouTube link, or null. Only the official hosts are accepted
 * and only the usual link shapes (watch, youtu.be, shorts, embed, live), so a lookalike address
 * is never treated as a YouTube video.
 */
export function parseYoutubeId(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const raw = input.trim();
  if (!raw || raw.length > 300) return null;
  if (/^[\w-]{11}$/.test(raw)) return raw; // a bare id
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const host = url.hostname.toLowerCase().replace(/^(www\.|m\.)/, "");
  const idOk = (v: string | undefined | null) => (v && /^[\w-]{11}$/.test(v) ? v : null);
  const parts = url.pathname.split("/").filter(Boolean);
  if (host === "youtu.be") return idOk(parts[0]);
  if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (parts[0] === "watch") return idOk(url.searchParams.get("v"));
    if (["shorts", "embed", "live", "v"].includes(parts[0])) return idOk(parts[1]);
  }
  return null;
}

export interface LessonLike {
  lessonId: string;
  moduleId?: string | null;
  title: string;
  source: string;
  youtubeId?: string | null;
  videoAssetId?: unknown;
  durationSec?: number | null;
  freePreview?: boolean;
}

export interface CourseLike {
  format: string;
  title: string;
  description?: string;
  coverUrl?: string | null;
  pricing?: { type?: string; priceInr?: number };
  modules?: { moduleId: string; title: string }[];
  lessons?: LessonLike[];
}

/** What is wrong with a course that cannot be submitted yet, in words the partner can act on. */
export function validateForSubmit(course: CourseLike, readyAssetIds: ReadonlySet<string>): string[] {
  const errors: string[] = [];
  const lessons = course.lessons || [];
  const modules = course.modules || [];

  if (!course.title || course.title.trim().length < LIMITS.titleMin) errors.push("Add a title");
  if (!course.description || course.description.trim().length < 10) errors.push("Add a description of at least 10 characters");
  if (!course.coverUrl) errors.push("Add a cover image");
  if (lessons.length === 0) errors.push("Add at least one lesson");

  if (course.format === "short") {
    if (lessons.length > 1) errors.push("A short video has exactly one video");
    if (modules.length > 0) errors.push("A short video has no modules");
    if (lessons[0] && (lessons[0].durationSec || 0) > LIMITS.shortMaxSeconds) errors.push(`A short video can be at most ${LIMITS.shortMaxSeconds} seconds`);
  } else if (course.format === "playlist") {
    if (modules.length > 0) errors.push("A playlist has no modules");
  } else if (course.format === "course") {
    if (modules.length === 0 && lessons.length > 0) errors.push("Add a module to hold your lessons");
    const ids = new Set(modules.map((m) => m.moduleId));
    for (const m of modules) {
      if (!lessons.some((l) => l.moduleId === m.moduleId)) errors.push(`The module "${m.title}" has no lessons`);
    }
    for (const l of lessons) {
      if (!l.moduleId || !ids.has(l.moduleId)) errors.push(`The lesson "${l.title}" is not inside a module`);
    }
  }

  for (const l of lessons) {
    const name = `The lesson "${l.title}"`;
    if (!l.durationSec || l.durationSec < 1) errors.push(`${name} needs its length`);
    if (l.source === "youtube") {
      if (!l.youtubeId || !/^[\w-]{11}$/.test(l.youtubeId)) errors.push(`${name} needs a valid YouTube link`);
      if (course.pricing?.type === "paid") errors.push(`${name} uses YouTube, which is only allowed on free courses`);
    } else if (l.source === "upload") {
      if (!l.videoAssetId || !readyAssetIds.has(String(l.videoAssetId))) errors.push(`${name} has no finished video upload`);
    } else {
      errors.push(`${name} needs a video`);
    }
  }
  if (course.pricing?.type === "paid" && !((course.pricing.priceInr || 0) > 0)) errors.push("Set a price for a paid course");
  return [...new Set(errors)];
}

/** Whole-minute total of a course's lessons, used for the catalogue. */
export const totalDurationSec = (lessons: { durationSec?: number | null }[] = []): number =>
  lessons.reduce((n, l) => n + (l.durationSec || 0), 0);

/** Percentage (0 to 100) of a course's lessons the learner has completed. */
export function progressPercent(lessonIds: string[], completedIds: ReadonlySet<string>): number {
  if (lessonIds.length === 0) return 0;
  const done = lessonIds.filter((id) => completedIds.has(id)).length;
  return Math.round((done / lessonIds.length) * 100);
}

/**
 * The fields of an approved draft version that replace the live course's content. The live course
 * keeps its id, partner, stats and publish date, so enrollments and progress carry over; lesson ids
 * stay the same where the partner kept a lesson, so progress on it carries over too.
 */
export function contentOfVersion(draft: {
  format: string; title: string; description?: string; coverUrl?: string | null; coverAssetId?: unknown;
  category?: string; tags?: string[]; level?: string; language?: string; pricing?: unknown; modules?: unknown[]; lessons?: unknown[]; version?: number;
}) {
  return {
    format: draft.format,
    title: draft.title,
    description: draft.description,
    coverUrl: draft.coverUrl,
    coverAssetId: draft.coverAssetId,
    category: draft.category,
    tags: draft.tags,
    level: draft.level,
    language: draft.language,
    pricing: draft.pricing,
    modules: draft.modules,
    lessons: draft.lessons,
    version: draft.version,
  };
}

/** The playback description a player needs for a lesson (never a storage secret). */
export type Playback =
  | { type: "youtube"; youtubeId: string }
  | { type: "file"; url: string }
  | { type: "hls"; url: string }
  | { type: "unavailable" };

export function playbackFor(
  lesson: { source: string; youtubeId?: string | null; videoAssetId?: unknown },
  assets: Record<string, { url?: string | null; playbackUrl?: string | null; status: string }>
): Playback {
  if (lesson.source === "youtube" && lesson.youtubeId) return { type: "youtube", youtubeId: lesson.youtubeId };
  if (lesson.source === "upload" && lesson.videoAssetId) {
    const a = assets[String(lesson.videoAssetId)];
    if (a && a.status === "ready") {
      if (a.playbackUrl) return { type: "hls", url: a.playbackUrl };
      if (a.url) return { type: "file", url: a.url };
    }
  }
  return { type: "unavailable" };
}
