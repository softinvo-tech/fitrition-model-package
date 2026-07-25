import mongoose, { Schema, Model, Types } from "mongoose";

export interface ITrackerMetric {
  goal: number;
  achieved: number;
}

export interface IDailyTracker {
  user: Types.ObjectId;
  dateString: string; // YYYY-MM-DD
  water: ITrackerMetric;
  steps: ITrackerMetric;
  sleep: ITrackerMetric;
  createdAt?: Date;
  updatedAt?: Date;
}

const dailyTrackerSchema = new Schema<IDailyTracker>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    dateString: {
      type: String, // YYYY-MM-DD
      required: true,
    },
    water: {
      goal: { type: Number, default: 0 },
      achieved: { type: Number, default: 0 },
    },
    steps: {
      goal: { type: Number, default: 0 },
      achieved: { type: Number, default: 0 },
    },
    sleep: {
      goal: { type: Number, default: 0 },
      achieved: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,
  }
);

// Ensure a user can only have one tracker entry per day
dailyTrackerSchema.index({ user: 1, dateString: 1 }, { unique: true });

export const DailyTracker: Model<IDailyTracker> =
  mongoose.models.DailyTracker ||
  mongoose.model<IDailyTracker>("DailyTracker", dailyTrackerSchema);
