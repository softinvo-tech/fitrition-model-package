import mongoose, { Schema, Model, Types } from "mongoose";

export type RecipeDifficulty = "easy" | "medium" | "hard";
export type RecipeType = "breakfast" | "lunch" | "dinner" | "snack";
export type RecipeStatus = "draft" | "pending" | "approved" | "rejected";
export type RecipeCategory = "prepared_meal" | "simple_food" | "drink";

export interface IRecipeIngredient {
  name: string;
  quantity: string;
}

export interface IRecipe {
  // ── Authorship ────────────────────────────────────────────
  nutritionistId: Types.ObjectId;
  nutritionistName?: string;
  nutritionistPhoto?: string;
  // Snapshot copied at approval time — never changes after that
  nutritionistIsVerified: boolean;

  // ── Core fields ───────────────────────────────────────────
  title: string;
  category: RecipeCategory;
  image?: string;
  description?: string;

  // ── Nutrition ─────────────────────────────────────────────
  calories: number;
  fats: number;
  proteins: number;
  carbs: number;
  fiber: number;
  sodium: number;

  // ── Metadata ──────────────────────────────────────────────
  prepTime?: string;
  cookTime?: string;
  difficulty?: RecipeDifficulty;
  serves?: string;
  /** Explicit basis for nutrition values; legacy recipes have this unset until reviewed. */
  nutritionBasis?: "per_serving" | "per_recipe" | "per_quantity";
  servingsYield?: number;
  basisQuantity?: number;
  basisUnit?: "g" | "ml" | "serving";
  type?: RecipeType;
  cuisineType?: string;
  dietTags: string[];

  // ── Content ───────────────────────────────────────────────
  ingredients: IRecipeIngredient[];
  methods: string[];

  // ── Moderation ────────────────────────────────────────────
  status: RecipeStatus;
  submittedAt?: Date;
  reviewedAt?: Date;
  reviewedBy?: Types.ObjectId;
  rejectionNote?: string;

  // ── Engagement ────────────────────────────────────────────
  rating: number;
  ratingCount: number;
  saveCount: number;

  createdAt?: Date;
  updatedAt?: Date;
}

const difficultyEnum = ["easy", "medium", "hard"];
const typeEnum = ["breakfast", "lunch", "dinner", "snack"];
const statusEnum = ["draft", "pending", "approved", "rejected"];
const categoryEnum: RecipeCategory[] = ["prepared_meal", "simple_food", "drink"];

const recipeSchema = new Schema<IRecipe>(
  {
    // ── Authorship ────────────────────────────────────────────
    nutritionistId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    nutritionistName: { type: String },
    nutritionistPhoto: { type: String },
    // Snapshot copied at approval time — never changes after that
    nutritionistIsVerified: { type: Boolean, default: false },

    // ── Core fields (existing) ────────────────────────────────
    title: { type: String, required: true, trim: true },
    category: { type: String, enum: categoryEnum, default: "prepared_meal", required: true },
    image: { type: String, required: function (this: IRecipe) { return this.category === "prepared_meal"; } },
    description: { type: String },

    // ── Nutrition ─────────────────────────────────────────────
    calories: { type: Number, required: true },
    fats: { type: Number, required: true },
    proteins: { type: Number, required: true },
    carbs: { type: Number, required: true },
    fiber: { type: Number, default: 0 },
    sodium: { type: Number, default: 0 },

    // ── Metadata ──────────────────────────────────────────────
    prepTime: { type: String, required: function (this: IRecipe) { return this.category === "prepared_meal"; } },
    cookTime: { type: String },
    difficulty: { type: String, enum: difficultyEnum, required: function (this: IRecipe) { return this.category === "prepared_meal"; } },
    serves: { type: String, required: function (this: IRecipe) { return this.category === "prepared_meal"; } },
    nutritionBasis: { type: String, enum: ["per_serving", "per_recipe", "per_quantity"], required: function (this: IRecipe) { return this.category !== "prepared_meal"; } },
    servingsYield: { type: Number, min: 1, required: function (this: IRecipe) { return this.nutritionBasis === "per_recipe"; } },
    basisQuantity: { type: Number, min: 0.01, required: function (this: IRecipe) { return this.nutritionBasis === "per_quantity"; } },
    basisUnit: { type: String, enum: ["g", "ml", "serving"], required: function (this: IRecipe) { return this.nutritionBasis === "per_quantity"; } },
    type: { type: String, enum: typeEnum, required: function (this: IRecipe) { return this.category === "prepared_meal"; } },
    cuisineType: { type: String },
    dietTags: [{ type: String }],

    // ── Content ───────────────────────────────────────────────
    ingredients: [
      {
        name: { type: String, required: true },
        quantity: { type: String, required: true },
      },
    ],
    methods: { type: [String], required: function (this: IRecipe) { return this.category === "prepared_meal"; } },

    // ── Moderation ────────────────────────────────────────────
    status: { type: String, enum: statusEnum, default: "draft" },
    submittedAt: { type: Date },
    reviewedAt: { type: Date },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
    rejectionNote: { type: String },

    // ── Engagement ────────────────────────────────────────────
    rating: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    saveCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

recipeSchema.index({ status: 1 });
recipeSchema.index({ category: 1, status: 1 });
recipeSchema.index({ nutritionistId: 1, status: 1 });
recipeSchema.index({ title: "text" });

export const Recipes: Model<IRecipe> =
  mongoose.models.Recipes || mongoose.model<IRecipe>("Recipes", recipeSchema);
