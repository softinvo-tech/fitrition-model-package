import mongoose, { Model, Schema, Types } from "mongoose";
import { EXERCISE_COMPLETION_TYPES, ICompletionGoal, WORKOUT_FAMILIES } from "./exerciseModel";

export const WORKOUT_PLAN_MODALITIES = [
  "strength_training",
  "bodyweight_training",
  "yoga_flow",
  "cardio",
  "mixed",
] as const;
export const WORKOUT_BLOCK_PHASES = ["warmup", "active", "recovery", "cooldown"] as const;
export const WORKOUT_PLAN_VERSION_STATUSES = ["draft", "published"] as const;

export interface IWorkoutPerformanceTarget {
  loadKg?: number;
  repRange?: { minimum: number; maximum: number };
  tempo?: string;
  targetRpe?: { minimum: number; maximum: number };
}

export interface IWorkoutPlannedSet {
  setNumber: number;
  completionGoal: ICompletionGoal;
  performanceTarget?: IWorkoutPerformanceTarget;
  restAfterSeconds: number;
}

export interface IWorkoutStep {
  stepId: string;
  exerciseId: Types.ObjectId;
  exerciseRevision: number;
  order: number;
  sets: IWorkoutPlannedSet[];
  instructionsOverride?: string;
  autoAdvance: boolean;
}

export interface IWorkoutBlock {
  blockId: string;
  name: string;
  phase: (typeof WORKOUT_BLOCK_PHASES)[number];
  rounds: number;
  steps: IWorkoutStep[];
}

export interface IWorkoutPlanMedia {
  bannerAssetId?: Types.ObjectId;
  sliderAssetIds: Types.ObjectId[];
}

export interface IWorkoutPlan {
  slug: string;
  status: "active" | "archived";
  currentVersion: number;
  currentVersionId?: Types.ObjectId;
  latestPublishedVersion?: number;
  latestPublishedVersionId?: Types.ObjectId;
  createdBy: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IWorkoutPlanVersion {
  planId: Types.ObjectId;
  version: number;
  name: string;
  description: string;
  family: (typeof WORKOUT_FAMILIES)[number];
  modality: (typeof WORKOUT_PLAN_MODALITIES)[number];
  environment: "indoor" | "outdoor";
  venues: string[];
  level: "beginner" | "intermediate" | "advanced";
  media?: IWorkoutPlanMedia;
  blocks: IWorkoutBlock[];
  estimatedDurationSeconds: number;
  requiredEquipment: string[];
  targetAreas: string[];
  exerciseCount: number;
  status: (typeof WORKOUT_PLAN_VERSION_STATUSES)[number];
  createdBy: Types.ObjectId;
  publishedBy?: Types.ObjectId;
  publishedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const completionGoalSchema = new Schema<ICompletionGoal>(
  {
    type: { type: String, enum: EXERCISE_COMPLETION_TYPES, required: true },
    seconds: { type: Number, min: 1 },
    repetitions: { type: Number, min: 1 },
    counting: { type: String, enum: ["total", "per_side"] },
    meters: { type: Number, min: 0.01 },
  },
  { _id: false }
);

const performanceTargetSchema = new Schema<IWorkoutPerformanceTarget>(
  {
    loadKg: { type: Number, min: 0 },
    repRange: {
      minimum: { type: Number, min: 1 },
      maximum: { type: Number, min: 1 },
    },
    tempo: { type: String, trim: true, maxlength: 80 },
    targetRpe: {
      minimum: { type: Number, min: 1, max: 10 },
      maximum: { type: Number, min: 1, max: 10 },
    },
  },
  { _id: false }
);

const plannedSetSchema = new Schema<IWorkoutPlannedSet>(
  {
    setNumber: { type: Number, required: true, min: 1 },
    completionGoal: { type: completionGoalSchema, required: true },
    performanceTarget: performanceTargetSchema,
    restAfterSeconds: { type: Number, required: true, min: 0, default: 0 },
  },
  { _id: false }
);

const workoutStepSchema = new Schema<IWorkoutStep>(
  {
    stepId: { type: String, required: true, trim: true },
    exerciseId: { type: Schema.Types.ObjectId, ref: "Exercise", required: true },
    exerciseRevision: { type: Number, required: true, min: 1 },
    order: { type: Number, required: true, min: 1 },
    sets: { type: [plannedSetSchema], required: true, default: [] },
    instructionsOverride: { type: String, trim: true, maxlength: 2000 },
    autoAdvance: { type: Boolean, default: false },
  },
  { _id: false }
);

const workoutBlockSchema = new Schema<IWorkoutBlock>(
  {
    blockId: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    phase: { type: String, enum: WORKOUT_BLOCK_PHASES, required: true },
    rounds: { type: Number, required: true, min: 1, default: 1 },
    steps: { type: [workoutStepSchema], required: true, default: [] },
  },
  { _id: false }
);

const workoutPlanMediaSchema = new Schema<IWorkoutPlanMedia>(
  {
    bannerAssetId: { type: Schema.Types.ObjectId, ref: "MediaAsset" },
    sliderAssetIds: [{ type: Schema.Types.ObjectId, ref: "MediaAsset" }],
  },
  { _id: false }
);

const workoutPlanSchema = new Schema<IWorkoutPlan>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    status: { type: String, enum: ["active", "archived"], default: "active", index: true },
    currentVersion: { type: Number, min: 0, default: 0 },
    currentVersionId: { type: Schema.Types.ObjectId, ref: "WorkoutPlanVersion" },
    latestPublishedVersion: { type: Number, min: 1 },
    latestPublishedVersionId: { type: Schema.Types.ObjectId, ref: "WorkoutPlanVersion" },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

const workoutPlanVersionSchema = new Schema<IWorkoutPlanVersion>(
  {
    planId: { type: Schema.Types.ObjectId, ref: "WorkoutPlan", required: true, index: true },
    version: { type: Number, required: true, min: 1 },
    name: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, required: true, trim: true, maxlength: 3000 },
    family: { type: String, enum: WORKOUT_FAMILIES, required: true },
    modality: { type: String, enum: WORKOUT_PLAN_MODALITIES, required: true },
    environment: { type: String, enum: ["indoor", "outdoor"], required: true },
    venues: { type: [String], required: true, default: [] },
    level: { type: String, enum: ["beginner", "intermediate", "advanced"], required: true },
    media: {
      type: workoutPlanMediaSchema,
      default: () => ({ sliderAssetIds: [] }),
    },
    blocks: { type: [workoutBlockSchema], required: true, default: [] },
    estimatedDurationSeconds: { type: Number, min: 0, default: 0 },
    requiredEquipment: { type: [String], default: [] },
    targetAreas: { type: [String], default: [] },
    exerciseCount: { type: Number, min: 0, default: 0 },
    status: { type: String, enum: WORKOUT_PLAN_VERSION_STATUSES, default: "draft", index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    publishedBy: { type: Schema.Types.ObjectId, ref: "User" },
    publishedAt: Date,
  },
  { timestamps: true }
);

const duplicates = (values: Array<string | number>) => new Set(values).size !== values.length;

workoutPlanVersionSchema.pre("validate", function (next) {
  const blockIds = this.blocks.map((block) => block.blockId);
  if (duplicates(blockIds)) return next(new Error("Workout block IDs must be unique"));

  const stepIds = this.blocks.flatMap((block) => block.steps.map((step) => step.stepId));
  if (duplicates(stepIds)) return next(new Error("Workout step IDs must be unique"));

  for (const block of this.blocks) {
    if (block.steps.length === 0) return next(new Error("Workout blocks require at least one step"));
    if (duplicates(block.steps.map((step) => step.order))) {
      return next(new Error("Step order must be unique inside each block"));
    }
    for (const step of block.steps) {
      if (step.sets.length === 0) return next(new Error("Workout steps require at least one set"));
      if (duplicates(step.sets.map((set) => set.setNumber))) {
        return next(new Error("Set numbers must be unique inside each workout step"));
      }
      for (const set of step.sets) {
        const goal = set.completionGoal;
        const valid =
          (goal.type === "duration" && Number.isInteger(goal.seconds) && goal.seconds! > 0) ||
          (goal.type === "repetitions" && Number.isInteger(goal.repetitions) && goal.repetitions! > 0 && Boolean(goal.counting)) ||
          (goal.type === "distance" && typeof goal.meters === "number" && goal.meters > 0) ||
          goal.type === "manual";
        if (!valid) return next(new Error("Workout completion goal does not match its type"));
      }
    }
  }
  if (this.status === "published" && (!this.publishedBy || !this.publishedAt)) {
    return next(new Error("Published workout plans require publisher details"));
  }
  next();
});

workoutPlanSchema.index({ status: 1, updatedAt: -1 });
workoutPlanVersionSchema.index({ planId: 1, version: 1 }, { unique: true });
workoutPlanVersionSchema.index({ status: 1, family: 1, environment: 1, level: 1 });

export const WorkoutPlan: Model<IWorkoutPlan> =
  mongoose.models.WorkoutPlan || mongoose.model<IWorkoutPlan>("WorkoutPlan", workoutPlanSchema);
export const WorkoutPlanVersion: Model<IWorkoutPlanVersion> =
  mongoose.models.WorkoutPlanVersion ||
  mongoose.model<IWorkoutPlanVersion>("WorkoutPlanVersion", workoutPlanVersionSchema);
