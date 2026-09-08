import mongoose, { Schema, Model, Types } from "mongoose";

export type AppointmentStatus =
  | "Pending"
  | "Confirmed"
  | "Completed"
  | "Cancelled";

export type AppointmentMode = "online" | "in_person";

export type CancelledBy = "user" | "partner" | "admin";

export interface IAppointmentRescheduleEntry {
  date: string; // previous "DD/MM/YYYY"
  time: string; // previous "02:00 pm"
  dayOfWeek: string; // previous "Mon"
  changedAt: Date;
}

export interface IAppointment {
  partner: Types.ObjectId;
  user: Types.ObjectId;
  userName: string;
  userAge: string;
  userGender: string;
  userPhone: string;
  consultationReason: string;
  date: string; // "DD/MM/YYYY"
  time: string; // "02:00 pm"
  dayOfWeek: string; // "Mon"
  partnerName: string;
  partnerDesignation: string;
  partnerAvatar: string | null;
  consultationFee: number;
  status: AppointmentStatus;
  mode: AppointmentMode;
  meetingLink: string | null;
  cancelledBy: CancelledBy | null;
  cancellationReason: string | null;
  rescheduleHistory: IAppointmentRescheduleEntry[];
  createdAt?: Date;
  updatedAt?: Date;
}

const appointmentSchema = new Schema<IAppointment>(
  {
    // ── Participants ────────────────────────────────────────────────────────
    partner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // ── User info snapshot (captured at booking time) ───────────────────────
    userName: { type: String, default: "" },
    userAge: { type: String, default: "" },
    userGender: { type: String, default: "" },
    userPhone: { type: String, default: "" },
    consultationReason: { type: String, default: "" },

    // ── Schedule (matches callSchedule slot format) ─────────────────────────
    date: { type: String, required: true }, // "DD/MM/YYYY"
    time: { type: String, required: true }, // "02:00 pm"
    dayOfWeek: { type: String, required: true }, // "Mon"

    // ── Partner info snapshot (captured at booking time) ────────────────────
    partnerName: { type: String, default: "" },
    partnerDesignation: { type: String, default: "" },
    partnerAvatar: { type: String, default: null },

    // ── Fee snapshot (locked at time of booking) ────────────────────────────
    consultationFee: { type: Number, default: 0 },

    // ── Status ──────────────────────────────────────────────────────────────
    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Completed", "Cancelled"],
      default: "Pending",
    },

    // ── Mode ────────────────────────────────────────────────────────────────
    mode: {
      type: String,
      enum: ["online", "in_person"],
      required: true,
    },
    // Set once the appointment is confirmed for an online consultation; null otherwise.
    meetingLink: { type: String, default: null },

    // ── Cancellation ──────────────────────────────────────────────────────────
    cancelledBy: {
      type: String,
      enum: ["user", "partner", "admin"],
      default: null,
    },
    cancellationReason: { type: String, default: null },

    // ── Reschedule audit trail ───────────────────────────────────────────────
    // Each entry is the date/time/dayOfWeek this appointment held *before* a
    // reschedule overwrote them. The current values always live in the
    // top-level date/time/dayOfWeek fields.
    rescheduleHistory: {
      type: [
        {
          date: { type: String, required: true },
          time: { type: String, required: true },
          dayOfWeek: { type: String, required: true },
          changedAt: { type: Date, required: true, default: Date.now },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

// Compound index to prevent double-booking a partner slot
appointmentSchema.index(
  { partner: 1, date: 1, time: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ["Pending", "Confirmed"] } },
  }
);

export const Appointment: Model<IAppointment> =
  mongoose.models.Appointment ||
  mongoose.model<IAppointment>("Appointment", appointmentSchema);
