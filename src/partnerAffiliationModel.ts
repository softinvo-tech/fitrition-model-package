import mongoose, { Model, Schema, Types } from "mongoose";

export const AFFILIATION_STATUSES = ["invited", "active", "ended"] as const;
export const AFFILIATION_END_REASONS = ["declined", "expired", "cancelled", "left", "removed"] as const;

/**
 * Link between a Fitness Center and a Fitness Pro who works there.
 * See fitrition-partner-app/lib/doc/center_pro_ownership.md.
 * The center creates it with an invite (and the matching inactive staff login);
 * it becomes `active` when the Pro accepts. Ended rows are kept as the Pro's work history.
 */
export interface IPartnerAffiliation {
  centerId: Types.ObjectId; // the center's User _id (= fitnessCenterId)
  proId: Types.ObjectId; // the Pro's User _id
  staffId: Types.ObjectId; // the center's CenterStaff record for this person
  role: string; // staff access role (front_desk | trainer | manager)
  jobTitle?: string;
  centerNameSnapshot: string; // keeps history readable if the center renames or closes
  status: (typeof AFFILIATION_STATUSES)[number];
  invitedAt: Date;
  expiresAt?: Date | null; // invite expiry (7 days)
  startedAt?: Date | null;
  endedAt?: Date | null;
  endedReason?: (typeof AFFILIATION_END_REASONS)[number] | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const partnerAffiliationSchema = new Schema<IPartnerAffiliation>(
  {
    centerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    proId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    staffId: { type: Schema.Types.ObjectId, ref: "CenterStaff", required: true },
    role: { type: String, required: true },
    jobTitle: { type: String },
    centerNameSnapshot: { type: String, required: true },
    status: { type: String, enum: AFFILIATION_STATUSES, default: "invited" },
    invitedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, default: null },
    startedAt: { type: Date, default: null },
    endedAt: { type: Date, default: null },
    endedReason: { type: String, enum: [...AFFILIATION_END_REASONS, null], default: null },
  },
  { timestamps: true }
);

partnerAffiliationSchema.index({ centerId: 1, status: 1 });
partnerAffiliationSchema.index({ proId: 1, status: 1 });
// One open (invited or active) link per center and Pro.
partnerAffiliationSchema.index(
  { centerId: 1, proId: 1 },
  { unique: true, partialFilterExpression: { status: { $in: ["invited", "active"] } } }
);

export const PartnerAffiliation: Model<IPartnerAffiliation> =
  mongoose.models.PartnerAffiliation ||
  mongoose.model<IPartnerAffiliation>("PartnerAffiliation", partnerAffiliationSchema);
