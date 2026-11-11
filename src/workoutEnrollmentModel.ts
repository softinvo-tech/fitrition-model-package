import mongoose, { Model, Schema, Types } from "mongoose";

export type WorkoutEnrollmentStatus =
  | "active"
  | "completed"
  | "expired"
  | "cancelled";
export type DailyWorkoutLogStatus = "in_progress" | "completed" | "skipped";

export interface IWorkoutPlanEnrollment {
  userId: Types.ObjectId;
  workoutPlanId: Types.ObjectId;
  workoutPlanVersionId: Types.ObjectId;
  planName: string;
  coverUrl?: string | null;
  estimatedDurationSeconds?: number;
  exerciseCount?: number;
  durationDays: 7 | 14 | 30;
  startDate: string;
  endDate: string;
  timeZone: string;
  status: WorkoutEnrollmentStatus;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IDailyWorkoutLog {
  userId: Types.ObjectId;
  enrollmentId: Types.ObjectId;
  dateString: string;
  status: DailyWorkoutLogStatus;
  startedAt?: Date | null;
  completedAt?: Date | null;
  durationSeconds: number;
  completedUnits: number;
  totalUnits: number;
  repetitions?: number;
  notes?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const workoutEnrollmentSchema = new Schema<IWorkoutPlanEnrollment>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    workoutPlanId: {
      type: Schema.Types.ObjectId,
      ref: "WorkoutPlan",
      required: true,
    },
    workoutPlanVersionId: {
      type: Schema.Types.ObjectId,
      ref: "WorkoutPlanVersion",
      required: true,
    },
    planName: { type: String, required: true, trim: true },
    coverUrl: { type: String, default: null },
    estimatedDurationSeconds: { type: Number, min: 0 },
    exerciseCount: { type: Number, min: 1 },
    durationDays: { type: Number, enum: [7, 14, 30], required: true },
    startDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    endDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    timeZone: { type: String, required: true, default: "Asia/Kolkata" },
    status: {
      type: String,
      enum: ["active", "completed", "expired", "cancelled"],
      default: "active",
    },
  },
  { timestamps: true }
);

workoutEnrollmentSchema.index({ userId: 1, status: 1, updatedAt: -1 });
workoutEnrollmentSchema.index(
  { userId: 1, workoutPlanId: 1 },
  { unique: true, partialFilterExpression: { status: "active" } }
);

const dailyWorkoutLogSchema = new Schema<IDailyWorkoutLog>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    enrollmentId: {
      type: Schema.Types.ObjectId,
      ref: "WorkoutPlanEnrollment",
      required: true,
    },
    dateString: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    status: {
      type: String,
      enum: ["in_progress", "completed", "skipped"],
      required: true,
    },
    startedAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    durationSeconds: { type: Number, min: 0, default: 0 },
    completedUnits: { type: Number, min: 0, default: 0 },
    totalUnits: { type: Number, min: 0, default: 0 },
    repetitions: { type: Number, min: 0 },
    notes: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: true, optimisticConcurrency: true }
);

dailyWorkoutLogSchema.index(
  { enrollmentId: 1, dateString: 1 },
  { unique: true }
);
dailyWorkoutLogSchema.index({ userId: 1, dateString: -1 });

export const WorkoutPlanEnrollment: Model<IWorkoutPlanEnrollment> =
  mongoose.models.WorkoutPlanEnrollment ||
  mongoose.model<IWorkoutPlanEnrollment>(
    "WorkoutPlanEnrollment",
    workoutEnrollmentSchema
  );

export const DailyWorkoutLog: Model<IDailyWorkoutLog> =
  mongoose.models.DailyWorkoutLog ||
  mongoose.model<IDailyWorkoutLog>("DailyWorkoutLog", dailyWorkoutLogSchema);
