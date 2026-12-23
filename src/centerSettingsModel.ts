import mongoose, { Model, Schema, Types } from "mongoose";

/**
 * Center-level rules that several features share (one document per center), so each feature
 * does not invent its own place for them. See fitrition-partner-app/lib/doc/memberships.md.
 */
export interface ICenterSettings {
  partner: Types.ObjectId; // the center (its user _id)
  timezone: string; // IANA name; days and opening hours are read in this zone
  graceDays: number; // days after expiry a member may still check in, with a warning (0 = none)
  closingTime?: string | null; // "HH:MM" local; open visits are auto-closed after it
  autoCloseAfterHours: number; // a visit still open this long after check-in is auto-closed
  requireStaffApproval: boolean; // staff self check-ins wait for a manager or the owner to confirm them
  createdAt?: Date;
  updatedAt?: Date;
}

const centerSettingsSchema = new Schema<ICenterSettings>(
  {
    partner: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    timezone: { type: String, default: "Asia/Kolkata" },
    graceDays: { type: Number, default: 0, min: 0, max: 30 },
    closingTime: { type: String, default: null, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    autoCloseAfterHours: { type: Number, default: 4, min: 1, max: 24 },
    requireStaffApproval: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const CenterSettings: Model<ICenterSettings> =
  mongoose.models.CenterSettings || mongoose.model<ICenterSettings>("CenterSettings", centerSettingsSchema);
