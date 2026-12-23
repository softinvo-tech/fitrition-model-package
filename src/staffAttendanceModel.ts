import mongoose, { Model, Schema, Types } from "mongoose";

export const STAFF_DAY_STATUSES = ["present", "absent", "half_day", "late", "on_leave", "week_off", "holiday"] as const;
export const STAFF_ATTENDANCE_METHODS = ["manual", "self"] as const;
export const STAFF_APPROVAL_STATUSES = ["approved", "pending", "rejected"] as const;
export const STAFF_SESSION_STATES = ["none", "open", "closed", "auto_closed"] as const;

/**
 * One day of attendance for one staff member of a Fitness Center. A day has at most one record
 * (one check-in and one check-out). See fitrition-partner-app/lib/doc/attendance_flow.md section 9.
 * `staff` is the CenterStaff _id, not the person's partner account.
 */
export interface IStaffAttendance {
  partner: Types.ObjectId; // the center (its user _id)
  staff: Types.ObjectId;
  date: string; // YYYY-MM-DD in the center's time zone
  status: (typeof STAFF_DAY_STATUSES)[number];
  sessionState: (typeof STAFF_SESSION_STATES)[number]; // open while checked in and not yet out
  checkInAt?: Date | null;
  checkOutAt?: Date | null;
  durationMin?: number | null;
  method: (typeof STAFF_ATTENDANCE_METHODS)[number];
  approvalStatus: (typeof STAFF_APPROVAL_STATUSES)[number];
  markedBy: Types.ObjectId; // staff id, or the owner's id
  markedByKind: "owner" | "staff";
  decidedBy?: Types.ObjectId | null;
  decidedAt?: Date | null;
  note?: string | null;
  correctionReason?: string | null;
  needsReview: boolean; // auto-closed, or corrected
  autoClosedReason?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const staffAttendanceSchema = new Schema<IStaffAttendance>(
  {
    partner: { type: Schema.Types.ObjectId, ref: "User", required: true },
    staff: { type: Schema.Types.ObjectId, ref: "CenterStaff", required: true },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    status: { type: String, enum: STAFF_DAY_STATUSES, default: "present" },
    sessionState: { type: String, enum: STAFF_SESSION_STATES, default: "none" },
    checkInAt: { type: Date, default: null },
    checkOutAt: { type: Date, default: null },
    durationMin: { type: Number, default: null },
    method: { type: String, enum: STAFF_ATTENDANCE_METHODS, required: true },
    approvalStatus: { type: String, enum: STAFF_APPROVAL_STATUSES, default: "approved" },
    markedBy: { type: Schema.Types.ObjectId, required: true },
    markedByKind: { type: String, enum: ["owner", "staff"], required: true },
    decidedBy: { type: Schema.Types.ObjectId, default: null },
    decidedAt: { type: Date, default: null },
    note: { type: String, default: null, maxlength: 300 },
    correctionReason: { type: String, default: null, maxlength: 300 },
    needsReview: { type: Boolean, default: false },
    autoClosedReason: { type: String, default: null },
  },
  { timestamps: true }
);

staffAttendanceSchema.index({ partner: 1, staff: 1, date: 1 }, { unique: true });
staffAttendanceSchema.index({ partner: 1, date: 1 });
staffAttendanceSchema.index({ partner: 1, approvalStatus: 1 });
staffAttendanceSchema.index({ sessionState: 1 });

export const StaffAttendance: Model<IStaffAttendance> =
  mongoose.models.StaffAttendance || mongoose.model<IStaffAttendance>("StaffAttendance", staffAttendanceSchema);
