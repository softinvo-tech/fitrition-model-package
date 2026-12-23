import mongoose, { Model, Schema, Types } from "mongoose";
import { STAFF_ROLES, StaffPermission, StaffRole } from "./capabilities";

export const STAFF_LOGIN_STATUSES = ["active", "inactive", "disabled"] as const;
export const STAFF_STATUSES = ["active", "on_leave", "left"] as const;

export type StaffLoginStatus = (typeof STAFF_LOGIN_STATUSES)[number];

/**
 * A person a Fitness Center employs, owned by the center and kept apart from
 * partner / user accounts. Also holds the staff login credentials.
 * `fitnessCenterId` is the `_id` of the center's User document.
 * See fitrition-partner-app/lib/doc/center_staff.md and identity_and_auth.md.
 */
export interface ICenterStaff {
  fitnessCenterId: Types.ObjectId;
  // login
  username: string;
  passwordHash: string;
  mustChangePassword: boolean;
  loginStatus: StaffLoginStatus;
  failedAttempts: number;
  lockedUntil?: Date | null;
  lastLoginAt?: Date | null;
  // access
  role: StaffRole;
  grants: StaffPermission[]; // owner-allowed extras for managers
  // directory
  name: string;
  jobTitle?: string;
  phone?: string;
  photo?: string;
  joiningDate?: Date;
  status: (typeof STAFF_STATUSES)[number];
  linkedProId?: Types.ObjectId | null; // set only when the person is a linked Fitness Pro
  emergencyContact?: unknown;
  documents?: unknown[];
  notes?: string;
  createdBy: Types.ObjectId; // User (owner) or CenterStaff (manager) id
  createdByKind: "owner" | "staff";
  createdAt?: Date;
  updatedAt?: Date;
}

const centerStaffSchema = new Schema<ICenterStaff>(
  {
    fitnessCenterId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    username: { type: String, required: true, trim: true, lowercase: true, minlength: 3, maxlength: 40 },
    // Never loaded unless asked for (`.select("+passwordHash")`).
    passwordHash: { type: String, required: true, select: false },
    mustChangePassword: { type: Boolean, default: true },
    loginStatus: { type: String, enum: STAFF_LOGIN_STATUSES, default: "active" },
    failedAttempts: { type: Number, default: 0 },
    lockedUntil: { type: Date, default: null },
    lastLoginAt: { type: Date, default: null },
    role: { type: String, enum: STAFF_ROLES, required: true },
    grants: { type: [String], default: [] },
    name: { type: String, required: true, trim: true },
    jobTitle: { type: String, trim: true },
    phone: { type: String, trim: true },
    photo: { type: String },
    joiningDate: { type: Date },
    status: { type: String, enum: STAFF_STATUSES, default: "active" },
    linkedProId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    emergencyContact: { type: Schema.Types.Mixed },
    documents: { type: [Schema.Types.Mixed], default: [] },
    notes: { type: String },
    createdBy: { type: Schema.Types.ObjectId, required: true },
    createdByKind: { type: String, enum: ["owner", "staff"], required: true },
  },
  { timestamps: true }
);

// A staff username only has to be unique inside one center.
centerStaffSchema.index({ fitnessCenterId: 1, username: 1 }, { unique: true });
centerStaffSchema.index({ fitnessCenterId: 1, status: 1 });

export const CenterStaff: Model<ICenterStaff> =
  mongoose.models.CenterStaff || mongoose.model<ICenterStaff>("CenterStaff", centerStaffSchema);
