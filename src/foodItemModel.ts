import mongoose, { Model, Schema, Types } from "mongoose";
import { INutritionValues } from "./dietPlanModel";

export interface IFoodItem {
  name: string;
  unit: "g" | "ml" | "serving";
  basisQuantity: number;
  nutrition?: INutritionValues;
  dietaryTags: string[];
  allergens: string[];
  isActive: boolean;
  createdBy: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

const foodItemSchema = new Schema<IFoodItem>({
  name: { type: String, required: true, trim: true },
  unit: { type: String, enum: ["g", "ml", "serving"], required: true },
  basisQuantity: { type: Number, min: 0.01, required: true },
  nutrition: {
    calories: { type: Number, min: 0 }, proteins: { type: Number, min: 0 },
    carbs: { type: Number, min: 0 }, fats: { type: Number, min: 0 },
    fiber: { type: Number, min: 0 }, sodium: { type: Number, min: 0 },
  },
  dietaryTags: { type: [String], default: [] },
  allergens: { type: [String], default: [] },
  isActive: { type: Boolean, default: true },
  createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true });

foodItemSchema.index({ name: 1 });
export const FoodItem: Model<IFoodItem> = mongoose.models.FoodItem || mongoose.model<IFoodItem>("FoodItem", foodItemSchema);
