import mongoose, { Model, Schema, Types } from "mongoose";
import { COURSE_FORMATS, COURSE_LEVELS, COURSE_STATUSES, LESSON_SOURCES } from "./courseRules";

export interface ICourseModule {
  moduleId: string;
  title: string;
  order: number;
}

export interface ICourseLesson {
  lessonId: string; // stable across versions so a learner's progress survives an approved edit
  moduleId?: string | null;
  title: string;
  order: number;
  source: (typeof LESSON_SOURCES)[number];
  youtubeId?: string | null;
  videoAssetId?: Types.ObjectId | null; // a CourseMedia asset; the storage behind it can change
  thumbnailUrl?: string | null;
  durationSec: number;
  notesUrl?: string | null;
  freePreview: boolean;
  needsAttention?: boolean; // the video was reported unavailable
}

export interface ICourse {
  partner: Types.ObjectId;
  format: (typeof COURSE_FORMATS)[number];
  title: string;
  description?: string;
  coverUrl?: string | null;
  coverAssetId?: Types.ObjectId | null;
  category?: string;
  tags: string[];
  level: (typeof COURSE_LEVELS)[number];
  language: string;
  pricing: { type: "free" | "paid"; priceInr: number }; // the price is stored, not charged, until payments launch
  status: (typeof COURSE_STATUSES)[number];
  version: number;
  // Set on a draft version of a published course: the live course it will replace once approved.
  liveCourseId?: Types.ObjectId | null;
  modules: ICourseModule[];
  lessons: ICourseLesson[];
  lessonCount: number; // cached
  totalDurationSec: number; // cached
  submittedAt?: Date | null;
  reviewNote?: string | null;
  reviewedBy?: Types.ObjectId | null;
  reviewedAt?: Date | null;
  publishedAt?: Date | null;
  takenDown: boolean; // an admin removed it: the partner cannot restore it
  stats: { enrollments: number; completions: number; ratingAvg: number; ratingCount: number };
  createdAt?: Date;
  updatedAt?: Date;
}

const moduleSchema = new Schema<ICourseModule>({ moduleId: { type: String, required: true }, title: { type: String, required: true, trim: true }, order: { type: Number, default: 0 } }, { _id: false });

const lessonSchema = new Schema<ICourseLesson>(
  {
    lessonId: { type: String, required: true },
    moduleId: { type: String, default: null },
    title: { type: String, required: true, trim: true },
    order: { type: Number, default: 0 },
    source: { type: String, enum: LESSON_SOURCES, required: true },
    youtubeId: { type: String, default: null },
    videoAssetId: { type: Schema.Types.ObjectId, ref: "CourseMedia", default: null },
    thumbnailUrl: { type: String, default: null },
    durationSec: { type: Number, default: 0, min: 0 },
    notesUrl: { type: String, default: null },
    freePreview: { type: Boolean, default: false },
    needsAttention: { type: Boolean, default: false },
  },
  { _id: false }
);

const courseSchema = new Schema<ICourse>(
  {
    partner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    format: { type: String, enum: COURSE_FORMATS, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    coverUrl: { type: String, default: null },
    coverAssetId: { type: Schema.Types.ObjectId, ref: "CourseMedia", default: null },
    category: { type: String, default: "", trim: true },
    tags: { type: [String], default: [] },
    level: { type: String, enum: COURSE_LEVELS, default: "all" },
    language: { type: String, default: "en" },
    pricing: {
      type: new Schema({ type: { type: String, enum: ["free", "paid"], default: "free" }, priceInr: { type: Number, default: 0, min: 0 } }, { _id: false }),
      default: () => ({ type: "free", priceInr: 0 }),
    },
    status: { type: String, enum: COURSE_STATUSES, default: "draft" },
    version: { type: Number, default: 1 },
    liveCourseId: { type: Schema.Types.ObjectId, ref: "Course", default: null },
    modules: { type: [moduleSchema], default: [] },
    lessons: { type: [lessonSchema], default: [] },
    lessonCount: { type: Number, default: 0 },
    totalDurationSec: { type: Number, default: 0 },
    submittedAt: { type: Date, default: null },
    reviewNote: { type: String, default: null },
    reviewedBy: { type: Schema.Types.ObjectId, default: null },
    reviewedAt: { type: Date, default: null },
    publishedAt: { type: Date, default: null },
    takenDown: { type: Boolean, default: false },
    stats: {
      type: new Schema({ enrollments: { type: Number, default: 0 }, completions: { type: Number, default: 0 }, ratingAvg: { type: Number, default: 0 }, ratingCount: { type: Number, default: 0 } }, { _id: false }),
      default: () => ({ enrollments: 0, completions: 0, ratingAvg: 0, ratingCount: 0 }),
    },
  },
  { timestamps: true }
);

courseSchema.index({ status: 1, publishedAt: -1 });
courseSchema.index({ status: 1, format: 1, category: 1 });
courseSchema.index({ partner: 1, status: 1 });
courseSchema.index({ title: "text", description: "text", tags: "text" });
// A published course has at most one version being worked on at a time.
courseSchema.index({ liveCourseId: 1 }, { unique: true, partialFilterExpression: { liveCourseId: { $type: "objectId" }, status: { $in: ["draft", "in_review", "changes_requested"] } } });

export const Course: Model<ICourse> = mongoose.models.Course || mongoose.model<ICourse>("Course", courseSchema);

export interface ICourseEnrollment {
  user: Types.ObjectId;
  course: Types.ObjectId;
  courseVersion: number;
  enrolledAt: Date;
  lastLessonId?: string | null;
  completedAt?: Date | null;
}

const enrollmentSchema = new Schema<ICourseEnrollment>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    course: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    courseVersion: { type: Number, default: 1 },
    enrolledAt: { type: Date, default: Date.now },
    lastLessonId: { type: String, default: null },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);
enrollmentSchema.index({ user: 1, course: 1 }, { unique: true });
enrollmentSchema.index({ course: 1 });

export const CourseEnrollment: Model<ICourseEnrollment> =
  mongoose.models.CourseEnrollment || mongoose.model<ICourseEnrollment>("CourseEnrollment", enrollmentSchema);

export interface ILessonProgress {
  user: Types.ObjectId;
  course: Types.ObjectId;
  lessonId: string;
  positionSec: number;
  completed: boolean;
  updatedAt?: Date;
}

const lessonProgressSchema = new Schema<ILessonProgress>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    course: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    lessonId: { type: String, required: true },
    positionSec: { type: Number, default: 0, min: 0 },
    completed: { type: Boolean, default: false },
  },
  { timestamps: true }
);
lessonProgressSchema.index({ user: 1, course: 1, lessonId: 1 }, { unique: true });

export const LessonProgress: Model<ILessonProgress> =
  mongoose.models.LessonProgress || mongoose.model<ILessonProgress>("LessonProgress", lessonProgressSchema);
