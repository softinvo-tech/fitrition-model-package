import mongoose, { Model, Schema, Types } from "mongoose";

export const STAFF_DEVICE_STATUSES = ["pending", "approved", "rejected", "revoked"] as const;

/** A phone a staff member signs in from. Non-manager roles need an owner or manager to approve it. */
export interface IStaffDevice {
  fitnessCenterId: Types.ObjectId;
  staffId: Types.ObjectId;
  deviceId: string; // random id the app keeps in secure storage
  deviceName?: string;
  platform?: string;
  status: (typeof STAFF_DEVICE_STATUSES)[number];
  firstSeenAt: Date;
  expiresAt?: Date | null; // only for pending requests (7 days)
  approvedAt?: Date | null;
  decidedById?: Types.ObjectId | null;
  decidedByKind?: "owner" | "staff" | null;
  lastUsedAt?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const staffDeviceSchema = new Schema<IStaffDevice>(
  {
    fitnessCenterId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    staffId: { type: Schema.Types.ObjectId, ref: "CenterStaff", required: true },
    deviceId: { type: String, required: true, maxlength: 100 },
    deviceName: { type: String, maxlength: 120 },
    platform: { type: String, maxlength: 40 },
    status: { type: String, enum: STAFF_DEVICE_STATUSES, default: "pending" },
    firstSeenAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, default: null },
    approvedAt: { type: Date, default: null },
    decidedById: { type: Schema.Types.ObjectId, default: null },
    decidedByKind: { type: String, enum: ["owner", "staff", null], default: null },
    lastUsedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

staffDeviceSchema.index({ staffId: 1, deviceId: 1 }, { unique: true });

export const StaffDevice: Model<IStaffDevice> =
  mongoose.models.StaffDevice || mongoose.model<IStaffDevice>("StaffDevice", staffDeviceSchema);
