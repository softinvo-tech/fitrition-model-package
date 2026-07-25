import mongoose, { Schema, Model, Types } from "mongoose";

export interface ISavedRecipe {
  userId: Types.ObjectId;
  recipeId: Types.ObjectId;
  savedAt: Date;
}

const savedRecipeSchema = new Schema<ISavedRecipe>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  recipeId: {
    type: Schema.Types.ObjectId,
    ref: "Recipes",
    required: true,
  },
  savedAt: { type: Date, default: Date.now },
});

savedRecipeSchema.index({ userId: 1, recipeId: 1 }, { unique: true });

export const SavedRecipe: Model<ISavedRecipe> =
  mongoose.models.SavedRecipe ||
  mongoose.model<ISavedRecipe>("SavedRecipe", savedRecipeSchema);
