import mongoose, { Model, Schema, Types } from "mongoose";

export const PAYMENT_TYPES = ["payment", "refund", "adjustment"] as const;
export type PaymentType = (typeof PAYMENT_TYPES)[number];

/**
 * One row in a membership's payment ledger. Rows are never edited or deleted: a mistake is
 * undone with a counter entry (an `adjustment` with a negative amount that points at the
 * original through `reversesId`). The membership's `amountPaid` / `amountDue` are caches
 * of this ledger. See fitrition-partner-app/lib/doc/memberships.md section 9.
 */
export interface IMembershipPayment {
  partner: Types.ObjectId; // the center (its user _id)
  subscription: Types.ObjectId;
  walkInMember: Types.ObjectId;
  type: PaymentType;
  // payment: positive; refund: positive (it reduces what was paid); adjustment: signed
  amount: number;
  method?: string | null; // cash | upi | card | bank | other
  paidAt: Date;
  receiptNumber: string; // sequential per center, for example R-000123
  recordedBy: Types.ObjectId;
  recordedByKind: "owner" | "staff";
  note?: string | null;
  reversesId?: Types.ObjectId | null;
  reversedById?: Types.ObjectId | null; // set on the original once it has been reversed
  createdAt?: Date;
}

const membershipPaymentSchema = new Schema<IMembershipPayment>(
  {
    partner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    subscription: { type: Schema.Types.ObjectId, ref: "WalkInSubscription", required: true, index: true },
    walkInMember: { type: Schema.Types.ObjectId, ref: "WalkInMember", required: true, index: true },
    type: { type: String, enum: PAYMENT_TYPES, required: true },
    amount: { type: Number, required: true },
    method: { type: String, default: null, maxlength: 20 },
    paidAt: { type: Date, default: Date.now },
    receiptNumber: { type: String, required: true },
    recordedBy: { type: Schema.Types.ObjectId, required: true },
    recordedByKind: { type: String, enum: ["owner", "staff"], default: "owner" },
    note: { type: String, default: null, maxlength: 300 },
    reversesId: { type: Schema.Types.ObjectId, default: null },
    reversedById: { type: Schema.Types.ObjectId, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

membershipPaymentSchema.index({ partner: 1, receiptNumber: 1 }, { unique: true });

export const MembershipPayment: Model<IMembershipPayment> =
  mongoose.models.MembershipPayment ||
  mongoose.model<IMembershipPayment>("MembershipPayment", membershipPaymentSchema);

/** Per-center counters (receipt numbers). `seq` only ever goes up. */
export interface ICenterCounter {
  partner: Types.ObjectId;
  key: string;
  seq: number;
}

const centerCounterSchema = new Schema<ICenterCounter>({
  partner: { type: Schema.Types.ObjectId, required: true },
  key: { type: String, required: true },
  seq: { type: Number, default: 0 },
});
centerCounterSchema.index({ partner: 1, key: 1 }, { unique: true });

export const CenterCounter: Model<ICenterCounter> =
  mongoose.models.CenterCounter || mongoose.model<ICenterCounter>("CenterCounter", centerCounterSchema);
