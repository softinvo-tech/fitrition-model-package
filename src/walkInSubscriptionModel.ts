import mongoose, { Schema, Model, Types } from "mongoose";

export type MembershipType = "duration" | "session" | "hybrid";
export const SUBSCRIPTION_STATUSES = ["scheduled", "active", "frozen", "expired", "completed", "cancelled"] as const;
export type WalkInSubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

/** A pause of the membership. While it runs the member cannot check in; the end date moves out by the frozen days. */
export interface IMembershipFreeze {
  from: Date;
  to: Date;
  days: number; // planned days
  reason?: string | null;
  recordedBy?: Types.ObjectId | null;
  endedEarlyAt?: Date | null;
  actualDays?: number | null; // set when it ends early
  applied: boolean; // the end date has already been moved out for this freeze
}

export interface IWalkInSubscription {
  walkInMember: Types.ObjectId;
  partner: Types.ObjectId;
  planName: string;
  planType: string | null;
  membershipType: MembershipType;
  totalSessions: number | null;
  sessionsUsed: number;
  startDate: Date;
  endDate: Date | null;
  amount: number; // the price the member pays (after any discount)
  amountPaid: number | null; // cache of the payment ledger (MembershipPayment)
  paymentMethod: string | null;
  status: WalkInSubscriptionStatus;
  notes: string | null;

  // ── Added for the memberships foundation (see fitrition-partner-app/lib/doc/memberships.md) ──
  // Link to the plan this was sold from, plus a copy of its rules at the time of sale so later
  // plan edits never change a membership that was already sold. All optional: older rows have none.
  planId?: Types.ObjectId | null;
  durationDays?: number | null;
  allowedTime?: "morning" | "evening" | "full_day" | null;
  freezeAllowed?: boolean;
  maxFreezeDays?: number;
  freezes?: IMembershipFreeze[];
  discountAmount?: number;
  discountReason?: string | null;
  amountDue?: number | null; // cache: amount - net payments
  renewedFromId?: Types.ObjectId | null;
  soldBy?: Types.ObjectId | null;
  cancelledAt?: Date | null;
  cancelReason?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const walkInSubscriptionSchema = new Schema<IWalkInSubscription>(
  {
    walkInMember: {
      type: Schema.Types.ObjectId,
      ref: "WalkInMember",
      required: true,
    },
    partner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    planName: { type: String, required: true, trim: true },
    planType: { type: String, default: null },
    membershipType: {
      type: String,
      enum: ["duration", "session", "hybrid"],
      default: "duration",
    },
    totalSessions: { type: Number, default: null },
    sessionsUsed: { type: Number, default: 0 },
    startDate: { type: Date, required: true },
    endDate: { type: Date, default: null },
    amount: { type: Number, required: true },
    amountPaid: { type: Number, default: null },
    paymentMethod: { type: String, default: null },
    status: {
      type: String,
      enum: SUBSCRIPTION_STATUSES,
      default: "active",
    },
    notes: { type: String, default: null },

    planId: { type: Schema.Types.ObjectId, ref: "Plan", default: null },
    durationDays: { type: Number, default: null },
    allowedTime: { type: String, enum: ["morning", "evening", "full_day", null], default: null },
    freezeAllowed: { type: Boolean, default: false },
    maxFreezeDays: { type: Number, default: 0 },
    freezes: {
      type: [
        new Schema(
          {
            from: { type: Date, required: true },
            to: { type: Date, required: true },
            days: { type: Number, required: true, min: 1 },
            reason: { type: String, default: null },
            recordedBy: { type: Schema.Types.ObjectId, default: null },
            endedEarlyAt: { type: Date, default: null },
            actualDays: { type: Number, default: null },
            applied: { type: Boolean, default: false },
          },
          { _id: true }
        ),
      ],
      default: [],
    },
    discountAmount: { type: Number, default: 0 },
    discountReason: { type: String, default: null },
    amountDue: { type: Number, default: null },
    renewedFromId: { type: Schema.Types.ObjectId, ref: "WalkInSubscription", default: null },
    soldBy: { type: Schema.Types.ObjectId, default: null },
    cancelledAt: { type: Date, default: null },
    cancelReason: { type: String, default: null },
  },
  { timestamps: true }
);

walkInSubscriptionSchema.index({ partner: 1, walkInMember: 1, startDate: -1 });
walkInSubscriptionSchema.index({ partner: 1, status: 1 });
walkInSubscriptionSchema.index({ planId: 1, status: 1 });

export const WalkInSubscription: Model<IWalkInSubscription> =
  mongoose.models.WalkInSubscription ||
  mongoose.model<IWalkInSubscription>(
    "WalkInSubscription",
    walkInSubscriptionSchema
  );
