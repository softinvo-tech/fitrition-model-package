import mongoose, { Schema, Model, Types } from "mongoose";

export interface IScheduleSlot {
  time: string;
  available: "Available" | "Not Available";
  appointment?: "Yes" | "No";
}

export interface ISchedule {
  userId?: Types.ObjectId;
  sun: IScheduleSlot[];
  mon: IScheduleSlot[];
  tue: IScheduleSlot[];
  wed: IScheduleSlot[];
  thu: IScheduleSlot[];
  fri: IScheduleSlot[];
  sat: IScheduleSlot[];
}

const scheduleSlotSchema = new Schema<IScheduleSlot>({
  time: { type: String, required: true },
  available: {
    type: String,
    enum: ["Available", "Not Available"],
    required: true,
  },
  appointment: { type: String, enum: ["Yes", "No"] },
});

const scheduleSchema = new Schema<ISchedule>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
  },
  sun: [scheduleSlotSchema],
  mon: [scheduleSlotSchema],
  tue: [scheduleSlotSchema],
  wed: [scheduleSlotSchema],
  thu: [scheduleSlotSchema],
  fri: [scheduleSlotSchema],
  sat: [scheduleSlotSchema],
});

export const Schedule: Model<ISchedule> =
  mongoose.models.Schedule ||
  mongoose.model<ISchedule>("Schedule", scheduleSchema);
