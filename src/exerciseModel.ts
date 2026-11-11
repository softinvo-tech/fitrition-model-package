import mongoose, { Model, Schema, Types } from "mongoose";

export const EXERCISE_KINDS = ["strength", "cardio", "yoga_pose", "yoga_flow", "mobility", "stretch", "breathing"] as const;
export const WORKOUT_FAMILIES = ["gym", "yoga", "cardio", "hiit", "mobility", "recovery"] as const;
export const EXERCISE_LEVELS = ["beginner", "intermediate", "advanced"] as const;
export const EXERCISE_IMPACT_LEVELS = ["low", "moderate", "high"] as const;
export const EXERCISE_LATERALITIES = ["none", "alternating", "both_sides_together", "each_side_separately"] as const;
export const EXERCISE_ENVIRONMENTS = ["indoor", "outdoor"] as const;
export const EXERCISE_VENUES = ["home", "gym", "yoga_studio", "outdoor_space", "track", "pool", "anywhere"] as const;
export const EXERCISE_COMPLETION_TYPES = ["duration", "repetitions", "distance", "manual"] as const;
export const EXERCISE_RECORDED_METRICS = ["duration_seconds", "repetitions", "load_kg", "distance_meters", "rounds", "rpe"] as const;
export const EXERCISE_REVISION_STATUSES = ["draft", "pending_review", "approved", "rejected"] as const;
export const EXERCISE_AUTHOR_ROLES = ["admin", "trainer", "yoga_instructor"] as const;
export const EXERCISE_SUPERVISION_LEVELS = ["not_required", "recommended", "required"] as const;
export const EXERCISE_RELATIONSHIP_TYPES = ["easier_variation", "harder_variation", "alternative", "progression", "regression"] as const;
export const MEDIA_ASSET_KINDS = ["image", "video", "caption"] as const;
export const MEDIA_ASSET_PURPOSES = [
  "exercise_poster",
  "exercise_preview",
  "exercise_tutorial",
  "instruction_image",
  "caption_track",
  "workout_plan_banner",
  "workout_plan_slider",
] as const;
export const MEDIA_ASSET_PROVIDERS = ["r2", "cloudflare_stream"] as const;
export const MEDIA_ASSET_STATUSES = ["awaiting_upload", "processing", "ready", "failed"] as const;

export type ExerciseKind = (typeof EXERCISE_KINDS)[number];
export type WorkoutFamily = (typeof WORKOUT_FAMILIES)[number];
export type ExerciseLevel = (typeof EXERCISE_LEVELS)[number];
export type ExerciseImpactLevel = (typeof EXERCISE_IMPACT_LEVELS)[number];
export type ExerciseLaterality = (typeof EXERCISE_LATERALITIES)[number];
export type ExerciseEnvironment = (typeof EXERCISE_ENVIRONMENTS)[number];
export type ExerciseVenue = (typeof EXERCISE_VENUES)[number];
export type ExerciseCompletionType = (typeof EXERCISE_COMPLETION_TYPES)[number];
export type ExerciseRecordedMetric = (typeof EXERCISE_RECORDED_METRICS)[number];
export type ExerciseRevisionStatus = (typeof EXERCISE_REVISION_STATUSES)[number];

export interface ICompletionGoal {
  type: ExerciseCompletionType;
  seconds?: number;
  repetitions?: number;
  counting?: "total" | "per_side";
  meters?: number;
}

export interface IInstructionStep {
  stepId: string;
  order: number;
  text: string;
  videoStartMs?: number;
  videoEndMs?: number;
}

export interface IExerciseModification {
  label: string;
  description: string;
  level: "easier" | "standard" | "harder";
  alternativeExerciseId?: Types.ObjectId;
}

export interface IExerciseRelationship {
  exerciseId: Types.ObjectId;
  type: (typeof EXERCISE_RELATIONSHIP_TYPES)[number];
}

export interface IExerciseSafety {
  cautions: string[];
  avoidWhen: string[];
  stopSignals: string[];
  supervision: (typeof EXERCISE_SUPERVISION_LEVELS)[number];
}

export interface IExerciseMedia {
  posterImageAssetId?: Types.ObjectId;
  previewVideoAssetId?: Types.ObjectId;
  tutorialVideoAssetId?: Types.ObjectId;
  galleryAssetIds: Types.ObjectId[];
  captionAssetIds: Types.ObjectId[];
}

export interface IExerciseTracking {
  allowedCompletionTypes: ExerciseCompletionType[];
  defaultCompletion?: ICompletionGoal;
  recordedMetrics: ExerciseRecordedMetric[];
}

export interface IExercise {
  slug: string;
  status: "active" | "archived";
  currentRevision: number;
  currentRevisionId?: Types.ObjectId;
  latestApprovedRevision?: number;
  latestApprovedRevisionId?: Types.ObjectId;
  createdBy: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IExerciseRevision {
  exerciseId: Types.ObjectId;
  revision: number;
  name: string;
  alternateNames: string[];
  sanskritName?: string;
  shortDescription: string;
  exerciseKind: ExerciseKind;
  workoutFamilies: WorkoutFamily[];
  techniqueLevel: ExerciseLevel;
  impactLevel: ExerciseImpactLevel;
  laterality: ExerciseLaterality;
  supportedEnvironments: ExerciseEnvironment[];
  supportedVenues: ExerciseVenue[];
  equipment: string[];
  primaryMuscles: string[];
  secondaryMuscles: string[];
  targetAreas: string[];
  movementPatterns: string[];
  goals: string[];
  tracking: IExerciseTracking;
  instructionSteps: IInstructionStep[];
  formCues: string[];
  breathingCues: string[];
  commonMistakes: string[];
  modifications: IExerciseModification[];
  relationships: IExerciseRelationship[];
  safety: IExerciseSafety;
  media: IExerciseMedia;
  contentStatus: ExerciseRevisionStatus;
  authoredBy: Types.ObjectId;
  authoredByRole: (typeof EXERCISE_AUTHOR_ROLES)[number];
  reviewedBy?: Types.ObjectId;
  reviewedAt?: Date;
  reviewNote?: string;
  rejectionNote?: string;
  sourceReferences: Array<{ title: string; url?: string }>;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IMediaAsset {
  kind: (typeof MEDIA_ASSET_KINDS)[number];
  purpose: (typeof MEDIA_ASSET_PURPOSES)[number];
  provider: (typeof MEDIA_ASSET_PROVIDERS)[number];
  providerAssetId?: string;
  objectKey?: string;
  playbackId?: string;
  publicUrl?: string;
  visibility: "public" | "signed";
  status: (typeof MEDIA_ASSET_STATUSES)[number];
  originalFileName: string;
  mimeType: string;
  sizeBytes?: number;
  checksum?: string;
  durationMs?: number;
  width?: number;
  height?: number;
  aspectRatio?: number;
  thumbnailUrl?: string;
  language?: string;
  uploadedBy: Types.ObjectId;
  readyAt?: Date;
  errorMessage?: string;
  replacedByAssetId?: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

const stringList = { type: [String], default: [] };

const completionGoalSchema = new Schema<ICompletionGoal>({
  type: { type: String, enum: EXERCISE_COMPLETION_TYPES, required: true },
  seconds: { type: Number, min: 1 },
  repetitions: { type: Number, min: 1 },
  counting: { type: String, enum: ["total", "per_side"] },
  meters: { type: Number, min: 0.01 },
}, { _id: false });

const instructionStepSchema = new Schema<IInstructionStep>({
  stepId: { type: String, required: true, trim: true },
  order: { type: Number, required: true, min: 1 },
  text: { type: String, required: true, trim: true },
  videoStartMs: { type: Number, min: 0 },
  videoEndMs: { type: Number, min: 0 },
}, { _id: false });

const modificationSchema = new Schema<IExerciseModification>({
  label: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  level: { type: String, enum: ["easier", "standard", "harder"], required: true },
  alternativeExerciseId: { type: Schema.Types.ObjectId, ref: "Exercise" },
}, { _id: false });

const relationshipSchema = new Schema<IExerciseRelationship>({
  exerciseId: { type: Schema.Types.ObjectId, ref: "Exercise", required: true },
  type: { type: String, enum: EXERCISE_RELATIONSHIP_TYPES, required: true },
}, { _id: false });

const safetySchema = new Schema<IExerciseSafety>({
  cautions: stringList,
  avoidWhen: stringList,
  stopSignals: stringList,
  supervision: { type: String, enum: EXERCISE_SUPERVISION_LEVELS, default: "not_required" },
}, { _id: false });

const mediaSchema = new Schema<IExerciseMedia>({
  posterImageAssetId: { type: Schema.Types.ObjectId, ref: "MediaAsset" },
  previewVideoAssetId: { type: Schema.Types.ObjectId, ref: "MediaAsset" },
  tutorialVideoAssetId: { type: Schema.Types.ObjectId, ref: "MediaAsset" },
  galleryAssetIds: [{ type: Schema.Types.ObjectId, ref: "MediaAsset" }],
  captionAssetIds: [{ type: Schema.Types.ObjectId, ref: "MediaAsset" }],
}, { _id: false });

const trackingSchema = new Schema<IExerciseTracking>({
  allowedCompletionTypes: [{ type: String, enum: EXERCISE_COMPLETION_TYPES, required: true }],
  defaultCompletion: completionGoalSchema,
  recordedMetrics: [{ type: String, enum: EXERCISE_RECORDED_METRICS, required: true }],
}, { _id: false });

const sourceReferenceSchema = new Schema({
  title: { type: String, required: true, trim: true },
  url: { type: String, trim: true },
}, { _id: false });

const exerciseSchema = new Schema<IExercise>({
  slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
  status: { type: String, enum: ["active", "archived"], default: "active", index: true },
  currentRevision: { type: Number, min: 0, default: 0 },
  currentRevisionId: { type: Schema.Types.ObjectId, ref: "ExerciseRevision" },
  latestApprovedRevision: { type: Number, min: 1 },
  latestApprovedRevisionId: { type: Schema.Types.ObjectId, ref: "ExerciseRevision" },
  createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true });

exerciseSchema.index({ status: 1, updatedAt: -1 });

const exerciseRevisionSchema = new Schema<IExerciseRevision>({
  exerciseId: { type: Schema.Types.ObjectId, ref: "Exercise", required: true, index: true },
  revision: { type: Number, required: true, min: 1 },
  name: { type: String, required: true, trim: true },
  alternateNames: stringList,
  sanskritName: { type: String, trim: true },
  shortDescription: { type: String, required: true, trim: true },
  exerciseKind: { type: String, enum: EXERCISE_KINDS, required: true },
  workoutFamilies: [{ type: String, enum: WORKOUT_FAMILIES, required: true }],
  techniqueLevel: { type: String, enum: EXERCISE_LEVELS, required: true },
  impactLevel: { type: String, enum: EXERCISE_IMPACT_LEVELS, required: true },
  laterality: { type: String, enum: EXERCISE_LATERALITIES, default: "none" },
  supportedEnvironments: [{ type: String, enum: EXERCISE_ENVIRONMENTS, required: true }],
  supportedVenues: [{ type: String, enum: EXERCISE_VENUES, required: true }],
  equipment: stringList,
  primaryMuscles: stringList,
  secondaryMuscles: stringList,
  targetAreas: stringList,
  movementPatterns: stringList,
  goals: stringList,
  tracking: { type: trackingSchema, required: true },
  instructionSteps: { type: [instructionStepSchema], default: [] },
  formCues: stringList,
  breathingCues: stringList,
  commonMistakes: stringList,
  modifications: { type: [modificationSchema], default: [] },
  relationships: { type: [relationshipSchema], default: [] },
  safety: { type: safetySchema, default: () => ({}) },
  media: { type: mediaSchema, default: () => ({}) },
  contentStatus: { type: String, enum: EXERCISE_REVISION_STATUSES, default: "draft", index: true },
  authoredBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  authoredByRole: { type: String, enum: EXERCISE_AUTHOR_ROLES, required: true },
  reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
  reviewedAt: { type: Date },
  reviewNote: { type: String, trim: true },
  rejectionNote: { type: String, trim: true },
  sourceReferences: { type: [sourceReferenceSchema], default: [] },
}, { timestamps: true });

const hasDuplicates = (values: string[]) => new Set(values).size !== values.length;

exerciseRevisionSchema.pre("validate", function (next) {
  const allowed = this.tracking?.allowedCompletionTypes || [];
  const metrics = this.tracking?.recordedMetrics || [];
  if (allowed.length === 0) return next(new Error("At least one completion type is required"));
  if (this.workoutFamilies.length === 0) return next(new Error("At least one workout family is required"));
  if (this.supportedEnvironments.length === 0) return next(new Error("At least one environment is required"));
  if (this.supportedVenues.length === 0) return next(new Error("At least one venue is required"));
  if (hasDuplicates(allowed) || hasDuplicates(metrics)) return next(new Error("Tracking values must be unique"));

  const goal = this.tracking?.defaultCompletion;
  if (goal) {
    if (!allowed.includes(goal.type)) return next(new Error("Default completion type must be allowed"));
    const valid =
      (goal.type === "duration" && Number.isInteger(goal.seconds) && goal.seconds! > 0) ||
      (goal.type === "repetitions" && Number.isInteger(goal.repetitions) && goal.repetitions! > 0 && Boolean(goal.counting)) ||
      (goal.type === "distance" && typeof goal.meters === "number" && goal.meters > 0) ||
      goal.type === "manual";
    if (!valid) return next(new Error("Default completion goal does not match its type"));
  }

  const stepIds = this.instructionSteps.map((step) => step.stepId);
  const stepOrders = this.instructionSteps.map((step) => String(step.order));
  if (hasDuplicates(stepIds) || hasDuplicates(stepOrders)) return next(new Error("Instruction step IDs and order values must be unique"));
  if (this.instructionSteps.some((step) => step.videoEndMs !== undefined && step.videoStartMs !== undefined && step.videoEndMs <= step.videoStartMs)) {
    return next(new Error("Instruction video end must be after its start"));
  }
  if (this.contentStatus === "approved" && (!this.reviewedBy || !this.reviewedAt)) {
    return next(new Error("Approved revisions require reviewer details"));
  }
  next();
});

exerciseRevisionSchema.index({ exerciseId: 1, revision: 1 }, { unique: true });
exerciseRevisionSchema.index({ contentStatus: 1, techniqueLevel: 1 });
exerciseRevisionSchema.index({ workoutFamilies: 1, techniqueLevel: 1 });
exerciseRevisionSchema.index({ supportedEnvironments: 1, techniqueLevel: 1 });
exerciseRevisionSchema.index({ name: "text", alternateNames: "text", sanskritName: "text" });

const mediaAssetSchema = new Schema<IMediaAsset>({
  kind: { type: String, enum: MEDIA_ASSET_KINDS, required: true },
  purpose: { type: String, enum: MEDIA_ASSET_PURPOSES, required: true },
  provider: { type: String, enum: MEDIA_ASSET_PROVIDERS, required: true },
  providerAssetId: { type: String, trim: true },
  objectKey: { type: String, trim: true },
  playbackId: { type: String, trim: true },
  publicUrl: { type: String, trim: true },
  visibility: { type: String, enum: ["public", "signed"], default: "public" },
  status: { type: String, enum: MEDIA_ASSET_STATUSES, default: "awaiting_upload", index: true },
  originalFileName: { type: String, required: true, trim: true },
  mimeType: { type: String, required: true, trim: true },
  sizeBytes: { type: Number, min: 0 },
  checksum: { type: String, trim: true },
  durationMs: { type: Number, min: 0 },
  width: { type: Number, min: 1 },
  height: { type: Number, min: 1 },
  aspectRatio: { type: Number, min: 0 },
  thumbnailUrl: { type: String, trim: true },
  language: { type: String, trim: true },
  uploadedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  readyAt: { type: Date },
  errorMessage: { type: String, trim: true },
  replacedByAssetId: { type: Schema.Types.ObjectId, ref: "MediaAsset" },
}, { timestamps: true });

mediaAssetSchema.index({ provider: 1, providerAssetId: 1 }, { unique: true, sparse: true });
mediaAssetSchema.index({ status: 1, createdAt: 1 });

export const Exercise: Model<IExercise> = mongoose.models.Exercise || mongoose.model<IExercise>("Exercise", exerciseSchema);
export const ExerciseRevision: Model<IExerciseRevision> = mongoose.models.ExerciseRevision || mongoose.model<IExerciseRevision>("ExerciseRevision", exerciseRevisionSchema);
export const MediaAsset: Model<IMediaAsset> = mongoose.models.MediaAsset || mongoose.model<IMediaAsset>("MediaAsset", mediaAssetSchema);
