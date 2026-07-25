import mongoose, { Schema, Model, Types } from "mongoose";

export type MedicineSlot = "Morning" | "Afternoon" | "Evening" | "Night";
export type MedicineStatus = "pending" | "taken" | "missed" | "skipped";

export interface IMedicineTracker {
  user: Types.ObjectId;
  name: string;
  dose: string;
  dateString: string; // YYYY-MM-DD format
  slot: MedicineSlot;
  status: MedicineStatus;
  instructions: string | null;
  frequency: string | null;
  alarmTime: string | null; // HH:MM format for initial alarm time
  nextRingTime: Date | null; // Date object containing the next exact time to ring
  ringCount: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const medicineTrackerSchema = new Schema<IMedicineTracker>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    dose: {
      type: String,
      required: true,
    },
    dateString: {
      type: String, // YYYY-MM-DD format
      required: true,
    },
    slot: {
      type: String,
      required: true,
      enum: ["Morning", "Afternoon", "Evening", "Night"],
    },
    status: {
      type: String,
      required: true,
      enum: ["pending", "taken", "missed", "skipped"],
      default: "pending",
    },
    instructions: {
      type: String,
      default: null,
    },
    frequency: {
      type: String,
      default: null,
    },
    alarmTime: {
      type: String, // HH:MM format for initial alarm time
      default: null,
    },
    nextRingTime: {
      type: Date, // Date object containing the next exact time to ring
      default: null,
    },
    ringCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

export const MedicineTracker: Model<IMedicineTracker> =
  mongoose.models.MedicineTracker ||
  mongoose.model<IMedicineTracker>("MedicineTracker", medicineTrackerSchema);
