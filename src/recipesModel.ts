import mongoose, { Schema, Model, Types } from "mongoose";

export type RecipeDifficulty = "easy" | "medium" | "hard";
export type RecipeType = "breakfast" | "lunch" | "dinner" | "snack";
export type RecipeStatus = "draft" | "pending" | "approved" | "rejected";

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
  image: string;
  description?: string;

  // ── Nutrition ─────────────────────────────────────────────
  calories: number;
  fats: number;
  proteins: number;
  carbs: number;
  fiber: number;
  sodium: number;

  // ── Metadata ──────────────────────────────────────────────
  prepTime: string;
  cookTime?: string;
  difficulty: RecipeDifficulty;
  serves: string;
  type: RecipeType;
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
    image: { type: String, required: true },
    description: { type: String },

    // ── Nutrition ─────────────────────────────────────────────
    calories: { type: Number, required: true },
    fats: { type: Number, required: true },
    proteins: { type: Number, required: true },
    carbs: { type: Number, required: true },
    fiber: { type: Number, default: 0 },
    sodium: { type: Number, default: 0 },

    // ── Metadata ──────────────────────────────────────────────
    prepTime: { type: String, required: true },
    cookTime: { type: String },
    difficulty: { type: String, enum: difficultyEnum, required: true },
    serves: { type: String, required: true },
    type: { type: String, enum: typeEnum, required: true },
    cuisineType: { type: String },
    dietTags: [{ type: String }],

    // ── Content ───────────────────────────────────────────────
    ingredients: [
      {
        name: { type: String, required: true },
        quantity: { type: String, required: true },
      },
    ],
    methods: { type: [String], required: true },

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
recipeSchema.index({ nutritionistId: 1, status: 1 });
recipeSchema.index({ title: "text" });

export const Recipes: Model<IRecipe> =
  mongoose.models.Recipes || mongoose.model<IRecipe>("Recipes", recipeSchema);
