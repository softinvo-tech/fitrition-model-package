import mongoose, { Schema, Model, Types } from "mongoose";

export type AppointmentStatus =
  | "Pending"
  | "Confirmed"
  | "Completed"
  | "Cancelled";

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
