import mongoose, { Model, Schema, Types } from "mongoose";

export const COUPON_STATUSES = ["draft", "active", "paused", "expired", "archived"] as const;
export const COUPON_DISCOUNT_TYPES = ["percentage", "fixed_amount", "free_shipping"] as const;
export const COUPON_SCOPES = ["store_products", "diet_plans", "memberships", "consultations"] as const;

export type CouponStatus = (typeof COUPON_STATUSES)[number];
export type CouponDiscountType = (typeof COUPON_DISCOUNT_TYPES)[number];
export type CouponScope = (typeof COUPON_SCOPES)[number];

export interface ICouponDiscount {
  type: CouponDiscountType;
  value: number;
  maxDiscountAmount: number | null;
}

export interface ICouponTargets {
  productIds: Types.ObjectId[];
  categories: string[];
  planIds: Types.ObjectId[];
  partnerIds: Types.ObjectId[];
  partnerGroups: string[];
}

export interface ICoupon {
  code: string;
  name: string;
  description?: string;
  status: CouponStatus;
  discount: ICouponDiscount;
  appliesTo: CouponScope[];
  targets: ICouponTargets;
  minOrderAmount: number;
  firstPurchaseOnly: boolean;
  allowedUserIds: Types.ObjectId[];
  maxRedemptions: number | null;
  redemptionCount: number;
  maxUsesPerUser: number | null;
  startsAt: Date | null;
  endsAt: Date | null;
  createdBy: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

const discountSchema = new Schema<ICouponDiscount>(
  {
    type: { type: String, enum: COUPON_DISCOUNT_TYPES, required: true },
    value: { type: Number, required: true, min: 0 },
    maxDiscountAmount: { type: Number, min: 0, default: null },
  },
  { _id: false }
);

const targetsSchema = new Schema<ICouponTargets>(
  {
    productIds: [{ type: Schema.Types.ObjectId, ref: "Product" }],
    categories: [{ type: String, trim: true }],
    planIds: [{ type: Schema.Types.ObjectId, ref: "Plan" }],
    partnerIds: [{ type: Schema.Types.ObjectId, ref: "User" }],
    partnerGroups: [{ type: String, trim: true }],
  },
  { _id: false }
);

const couponSchema = new Schema<ICoupon>(
  {
    code: { type: String, required: true, unique: true, trim: true, uppercase: true, maxlength: 40, index: true },
    name: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, trim: true, maxlength: 1000 },
    status: { type: String, enum: COUPON_STATUSES, default: "draft", index: true },
    discount: { type: discountSchema, required: true },
    appliesTo: { type: [String], enum: COUPON_SCOPES, required: true, default: [] },
    targets: { type: targetsSchema, default: () => ({}) },
    minOrderAmount: { type: Number, min: 0, default: 0 },
    firstPurchaseOnly: { type: Boolean, default: false },
    allowedUserIds: [{ type: Schema.Types.ObjectId, ref: "User" }],
    maxRedemptions: { type: Number, min: 1, default: null },
    redemptionCount: { type: Number, min: 0, default: 0 },
    maxUsesPerUser: { type: Number, min: 1, default: null },
    startsAt: { type: Date, default: null },
    endsAt: { type: Date, default: null },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true, optimisticConcurrency: true }
);

couponSchema.pre("validate", function () {
  this.code = this.code.trim().toUpperCase();

  if (this.appliesTo.length === 0) this.invalidate("appliesTo", "At least one coupon scope is required");
  if (this.startsAt && this.endsAt && this.endsAt <= this.startsAt) {
    this.invalidate("endsAt", "Coupon end time must be after its start time");
  }
  if (this.discount.type === "percentage" && (this.discount.value <= 0 || this.discount.value > 100)) {
    this.invalidate("discount.value", "Percentage discount must be greater than 0 and no more than 100");
  }
  if (this.discount.type === "fixed_amount" && this.discount.value <= 0) {
    this.invalidate("discount.value", "Fixed coupon discount must be greater than 0");
  }
  if (this.discount.type === "free_shipping") {
    this.discount.value = 0;
    this.discount.maxDiscountAmount = null;
  }
});

couponSchema.index({ status: 1, startsAt: 1, endsAt: 1 });
couponSchema.index({ appliesTo: 1, status: 1 });

export const Coupon: Model<ICoupon> =
  mongoose.models.Coupon || mongoose.model<ICoupon>("Coupon", couponSchema);
