import mongoose, { Model, Schema, Types } from "mongoose";

export const DIET_PERIODS = ["morning", "afternoon", "evening", "night"] as const;
export const DIET_PLAN_STATUSES = ["draft", "published", "archived"] as const;
export const DIET_FOOD_SOURCES = ["recipe", "food_item"] as const;
export const DIET_WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export interface INutritionValues {
  calories: number;
  proteins: number;
  carbs: number;
  fats: number;
  fiber: number;
  sodium: number;
}

export interface IDietFood {
  source: (typeof DIET_FOOD_SOURCES)[number];
  itemId: Types.ObjectId;
  quantity: number;
  note?: string;
  snapshot?: { name: string; unit: string; nutrition?: INutritionValues };
}

export interface IDietOption {
  label: string;
  items: IDietFood[];
}

export interface IDietSlot {
  slotId: string;
  timeLocal: string;
  period: (typeof DIET_PERIODS)[number];
  label: string;
  optional: boolean;
  instructions?: string;
  items: IDietFood[];
  alternatives: IDietOption[];
}

export interface IDietDay {
  // ISO weekday: Monday = 1, Sunday = 7.
  day: number;
  slots: IDietSlot[];
}

export interface IDietPlanPrice {
  durationMonths: 1 | 3 | 6 | 12;
  priceInr: number;
}

export interface IDietPlan {
  name: string;
  description?: string;
  image?: string;
  includedFeatures: string[];
  pricingOptions: IDietPlanPrice[];
  durationDays: number;
  dietaryTags: string[];
  status: (typeof DIET_PLAN_STATUSES)[number];
  version: number;
  templateId?: Types.ObjectId;
  days: IDietDay[];
  createdBy: Types.ObjectId;
  publishedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const foodSchema = new Schema<IDietFood>({
  source: { type: String, enum: DIET_FOOD_SOURCES, required: true },
  itemId: { type: Schema.Types.ObjectId, required: true },
  quantity: { type: Number, required: true, min: 0.01 },
  note: { type: String, trim: true },
  snapshot: {
    name: String,
    unit: String,
    nutrition: {
      calories: Number, proteins: Number, carbs: Number,
      fats: Number, fiber: Number, sodium: Number,
    },
  },
}, { _id: false });

const optionSchema = new Schema<IDietOption>({
  label: { type: String, required: true, trim: true },
  items: { type: [foodSchema], required: true },
}, { _id: false });

const slotSchema = new Schema<IDietSlot>({
  slotId: { type: String, required: true },
  timeLocal: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
  period: { type: String, enum: DIET_PERIODS, required: true },
  label: { type: String, required: true, trim: true },
  optional: { type: Boolean, default: false },
  instructions: { type: String, trim: true },
  items: { type: [foodSchema], required: true },
  alternatives: { type: [optionSchema], default: [] },
}, { _id: false });

const daySchema = new Schema<IDietDay>({
  day: { type: Number, required: true, min: 1, max: 7 },
  slots: { type: [slotSchema], required: true },
}, { _id: false });

const priceSchema = new Schema<IDietPlanPrice>({
  durationMonths: { type: Number, enum: [1, 3, 6, 12], required: true },
  priceInr: { type: Number, required: true, min: 0 },
}, { _id: false });

const dietPlanSchema = new Schema<IDietPlan>({
  name: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  image: { type: String, trim: true },
  includedFeatures: { type: [String], default: [] },
  pricingOptions: { type: [priceSchema], default: [] },
  durationDays: { type: Number, required: true, min: 7, max: 7, default: 7 },
  dietaryTags: { type: [String], default: [] },
  status: { type: String, enum: DIET_PLAN_STATUSES, default: "draft" },
  version: { type: Number, default: 1, min: 1 },
  templateId: { type: Schema.Types.ObjectId, ref: "DietPlan" },
  days: { type: [daySchema], required: true },
  createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  publishedAt: Date,
}, { timestamps: true });

dietPlanSchema.index({ status: 1, createdAt: -1 });
dietPlanSchema.index({ templateId: 1, version: 1 });

export const DietPlan: Model<IDietPlan> = mongoose.models.DietPlan || mongoose.model<IDietPlan>("DietPlan", dietPlanSchema);
