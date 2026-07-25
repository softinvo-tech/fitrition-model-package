import mongoose, { Schema, Model, Types } from "mongoose";

export interface IRecipeRating {
  userId: Types.ObjectId;
  recipeId: Types.ObjectId;
  rating: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const recipeRatingSchema = new Schema<IRecipeRating>(
  {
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
    rating: { type: Number, min: 1, max: 5, required: true },
  },
  { timestamps: true }
);

recipeRatingSchema.index({ userId: 1, recipeId: 1 }, { unique: true });

export const RecipeRating: Model<IRecipeRating> =
  mongoose.models.RecipeRating ||
  mongoose.model<IRecipeRating>("RecipeRating", recipeRatingSchema);
