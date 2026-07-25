import mongoose, { Schema, Model, Types } from "mongoose";

export type MembershipType = "duration" | "session" | "hybrid";
export type WalkInSubscriptionStatus = "active" | "expired" | "cancelled";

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
  amount: number;
  amountPaid: number | null;
  paymentMethod: string | null;
  status: WalkInSubscriptionStatus;
  notes: string | null;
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
      enum: ["active", "expired", "cancelled"],
      default: "active",
    },
    notes: { type: String, default: null },
  },
  { timestamps: true }
);

export const WalkInSubscription: Model<IWalkInSubscription> =
  mongoose.models.WalkInSubscription ||
  mongoose.model<IWalkInSubscription>(
    "WalkInSubscription",
    walkInSubscriptionSchema
  );
