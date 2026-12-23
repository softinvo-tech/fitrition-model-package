import mongoose, { Model, Schema, Types } from "mongoose";

export const VISIT_STATUSES = ["open", "closed", "auto_closed", "voided"] as const;
export const VISIT_METHODS = ["manual", "center_account", "nfc_card", "nfc_phone"] as const;

/**
 * One visit of a member to a Fitness Center: a check-in and (once the member leaves) a
 * check-out. Both are required for a visit to be complete. See
 * fitrition-partner-app/lib/doc/attendance_flow.md.
 */
export interface IMemberAttendance {
  partner: Types.ObjectId; // the center (its user _id)
  walkInMember: Types.ObjectId;
  subscription: Types.ObjectId | null; // the membership the visit used
  date: string; // YYYY-MM-DD, the day the visit started, in the center's time zone
  checkInAt: Date;
  checkOutAt?: Date | null;
  durationMin?: number | null;
  status: (typeof VISIT_STATUSES)[number];
  method: (typeof VISIT_METHODS)[number];
  checkedInBy: Types.ObjectId; // owner or staff id
  checkedInByKind: "owner" | "staff";
  checkedOutBy?: Types.ObjectId | null;
  checkedOutByKind?: "owner" | "staff" | null;
  note?: string | null;
  warnings?: string[]; // for example "Expires in 3 days", "Payment due"
  override?: { reason: string; by: Types.ObjectId; byKind: "owner" | "staff" } | null; // a denied check-in the desk allowed anyway
  sessionDeducted: boolean; // one session was used at check-in (session and hybrid memberships)
  needsReview: boolean; // auto-closed or corrected: staff should look at it
  autoClosedReason?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const memberAttendanceSchema = new Schema<IMemberAttendance>(
  {
    partner: { type: Schema.Types.ObjectId, ref: "User", required: true },
    walkInMember: { type: Schema.Types.ObjectId, ref: "WalkInMember", required: true },
    subscription: { type: Schema.Types.ObjectId, ref: "WalkInSubscription", default: null },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    checkInAt: { type: Date, required: true },
    checkOutAt: { type: Date, default: null },
    durationMin: { type: Number, default: null },
    status: { type: String, enum: VISIT_STATUSES, default: "open" },
    method: { type: String, enum: VISIT_METHODS, required: true },
    checkedInBy: { type: Schema.Types.ObjectId, required: true },
    checkedInByKind: { type: String, enum: ["owner", "staff"], required: true },
    checkedOutBy: { type: Schema.Types.ObjectId, default: null },
    checkedOutByKind: { type: String, enum: ["owner", "staff", null], default: null },
    note: { type: String, default: null, maxlength: 300 },
    warnings: { type: [String], default: [] },
    override: {
      type: new Schema({ reason: String, by: Schema.Types.ObjectId, byKind: String }, { _id: false }),
      default: null,
    },
    sessionDeducted: { type: Boolean, default: false },
    needsReview: { type: Boolean, default: false },
    autoClosedReason: { type: String, default: null },
  },
  { timestamps: true }
);

memberAttendanceSchema.index({ partner: 1, date: 1, checkInAt: -1 });
memberAttendanceSchema.index({ partner: 1, walkInMember: 1, checkInAt: -1 });
memberAttendanceSchema.index({ partner: 1, status: 1 });
// A member can only have one open visit at a time.
memberAttendanceSchema.index(
  { partner: 1, walkInMember: 1 },
  { unique: true, partialFilterExpression: { status: "open" } }
);

export const MemberAttendance: Model<IMemberAttendance> =
  mongoose.models.MemberAttendance || mongoose.model<IMemberAttendance>("MemberAttendance", memberAttendanceSchema);

/** Who changed what on a visit. Written for overrides, corrections, voids and automatic closing. */
export interface IAttendanceAudit {
  partner: Types.ObjectId;
  visit: Types.ObjectId; // the visit, or the staff attendance record for staff_* actions
  action: "override" | "correct" | "void" | "auto_close" | "staff_mark" | "staff_decide" | "staff_auto_close";
  by?: Types.ObjectId | null; // null for the system
  byKind: "owner" | "staff" | "system";
  reason?: string | null;
  before?: unknown;
  after?: unknown;
  at: Date;
}

const attendanceAuditSchema = new Schema<IAttendanceAudit>({
  partner: { type: Schema.Types.ObjectId, required: true, index: true },
  visit: { type: Schema.Types.ObjectId, required: true, index: true },
  action: { type: String, enum: ["override", "correct", "void", "auto_close", "staff_mark", "staff_decide", "staff_auto_close"], required: true },
  by: { type: Schema.Types.ObjectId, default: null },
  byKind: { type: String, enum: ["owner", "staff", "system"], required: true },
  reason: { type: String, default: null, maxlength: 300 },
  before: { type: Schema.Types.Mixed },
  after: { type: Schema.Types.Mixed },
  at: { type: Date, default: Date.now },
});

export const AttendanceAudit: Model<IAttendanceAudit> =
  mongoose.models.AttendanceAudit || mongoose.model<IAttendanceAudit>("AttendanceAudit", attendanceAuditSchema);
