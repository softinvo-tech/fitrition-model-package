import mongoose, { Model, Schema, Types } from "mongoose";
import { INutritionValues } from "./dietPlanModel";

export interface INutritionLogEntry {
  slotId?: string;
  optionLabel?: string;
  source: "scheduled" | "extra";
  foodSource: "recipe" | "food_item";
  itemId: Types.ObjectId;
  itemName: string;
  quantity: number;
  unit: string;
  nutrition?: INutritionValues;
  loggedAt: Date;
  timeLocal?: string;
}

export interface IDailyNutritionLog {
  userId: Types.ObjectId;
  assignmentId: Types.ObjectId;
  dateString: string;
  entries: INutritionLogEntry[];
  skippedSlots: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

const entrySchema = new Schema<INutritionLogEntry>({
  slotId: String,
  optionLabel: String,
  source: { type: String, enum: ["scheduled", "extra"], required: true },
  foodSource: { type: String, enum: ["recipe", "food_item"], required: true },
  itemId: { type: Schema.Types.ObjectId, required: true },
  itemName: { type: String, required: true },
  quantity: { type: Number, required: true, min: 0.01 },
  unit: { type: String, required: true },
  nutrition: {
    calories: Number, proteins: Number, carbs: Number,
    fats: Number, fiber: Number, sodium: Number,
  },
  loggedAt: { type: Date, default: Date.now },
  timeLocal: { type: String, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
});

const dailyNutritionLogSchema = new Schema<IDailyNutritionLog>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  assignmentId: { type: Schema.Types.ObjectId, ref: "DietPlanAssignment", required: true },
  dateString: { type: String, required: true },
  entries: { type: [entrySchema], default: [] },
  skippedSlots: { type: [String], default: [] },
}, { timestamps: true, optimisticConcurrency: true });

dailyNutritionLogSchema.index({ userId: 1, dateString: 1 }, { unique: true });
export const DailyNutritionLog: Model<IDailyNutritionLog> = mongoose.models.DailyNutritionLog || mongoose.model<IDailyNutritionLog>("DailyNutritionLog", dailyNutritionLogSchema);
