import mongoose, { Model, Schema, Types } from "mongoose";

export const COURSE_MEDIA_PURPOSES = ["course_cover", "lesson_thumbnail", "lesson_notes", "lesson_video"] as const;
export const COURSE_MEDIA_KINDS = ["image", "video", "document"] as const;
export const COURSE_MEDIA_PROVIDERS = ["r2", "stream"] as const;
export const COURSE_MEDIA_STATUSES = ["pending", "ready", "failed"] as const;

/**
 * A file a partner uploaded for a course (named CourseMedia because MediaAsset is the exercise-media model): a cover, a lesson thumbnail, PDF notes or a lesson video.
 *
 * Courses point at an asset by id and never at a storage address, so the storage behind it can
 * change (today files sit in R2; later a separate upload and streaming service) without touching
 * any course. `provider` says which service holds the file, `key` is that service's own reference.
 * See fitrition-partner-app/lib/doc/courses_flow.md, "Media service".
 */
export interface ICourseMedia {
  owner: Types.ObjectId; // the partner (user _id)
  purpose: (typeof COURSE_MEDIA_PURPOSES)[number];
  kind: (typeof COURSE_MEDIA_KINDS)[number];
  provider: (typeof COURSE_MEDIA_PROVIDERS)[number];
  key: string;
  url?: string | null; // address of the file itself, for images, notes and plain video files
  playbackUrl?: string | null; // adaptive stream address, when a streaming service made one
  contentType: string;
  declaredBytes: number; // what the partner said they would upload
  sizeBytes?: number | null; // what was really stored, checked at confirm
  durationSec?: number | null; // filled by a service that can read it
  status: (typeof COURSE_MEDIA_STATUSES)[number];
  failureReason?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const courseMediaSchema = new Schema<ICourseMedia>(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    purpose: { type: String, enum: COURSE_MEDIA_PURPOSES, required: true },
    kind: { type: String, enum: COURSE_MEDIA_KINDS, required: true },
    provider: { type: String, enum: COURSE_MEDIA_PROVIDERS, required: true },
    key: { type: String, required: true },
    url: { type: String, default: null },
    playbackUrl: { type: String, default: null },
    contentType: { type: String, required: true },
    declaredBytes: { type: Number, required: true, min: 1 },
    sizeBytes: { type: Number, default: null },
    durationSec: { type: Number, default: null },
    status: { type: String, enum: COURSE_MEDIA_STATUSES, default: "pending" },
    failureReason: { type: String, default: null },
  },
  { timestamps: true }
);

courseMediaSchema.index({ owner: 1, status: 1 });
courseMediaSchema.index({ provider: 1, key: 1 }, { unique: true });

export const CourseMedia: Model<ICourseMedia> =
  mongoose.models.CourseMedia || mongoose.model<ICourseMedia>("CourseMedia", courseMediaSchema);
