import mongoose, { Schema, Model, Types } from "mongoose";

export interface IGroceryItem {
  name: string;
  quantity: string;
  purchased: boolean;
}

export interface IGroceryRecipe {
  recipeId: Types.ObjectId;
  recipeTitle?: string;
  recipeImage?: string;
  allPurchased: boolean;
  items: IGroceryItem[];
}

export interface IUserGroceryList {
  userId: Types.ObjectId;
  month: number;
  year: number;
  recipes: IGroceryRecipe[];
  createdAt?: Date;
  updatedAt?: Date;
}

const groceryItemSchema = new Schema<IGroceryItem>(
  {
    name: { type: String, required: true },
    quantity: { type: String, default: "" },
    purchased: { type: Boolean, default: false },
  },
  { _id: false }
);

const groceryRecipeSchema = new Schema<IGroceryRecipe>(
  {
    recipeId: {
      type: Schema.Types.ObjectId,
      ref: "Recipes",
      required: true,
    },
    recipeTitle: { type: String },
    recipeImage: { type: String },
    allPurchased: { type: Boolean, default: false },
    items: [groceryItemSchema],
  },
  { _id: false }
);

const userGroceryListSchema = new Schema<IUserGroceryList>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    month: { type: Number, required: true, min: 1, max: 12 },
    year: { type: Number, required: true },
    recipes: [groceryRecipeSchema],
  },
  { timestamps: true }
);

// One list per user per month
userGroceryListSchema.index({ userId: 1, year: 1, month: 1 }, { unique: true });

export const UserGroceryList: Model<IUserGroceryList> =
  mongoose.models.UserGroceryList ||
  mongoose.model<IUserGroceryList>("UserGroceryList", userGroceryListSchema);
