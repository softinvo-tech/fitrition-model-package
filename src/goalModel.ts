import mongoose, { Schema, Model } from "mongoose";

export interface IGoalMetric {
  current: number;
  goal: number;
  unit: string;
}

export interface IGoal {
  weight: IGoalMetric;
  height: IGoalMetric;
  calories: IGoalMetric;
  protein: IGoalMetric;
  fats: IGoalMetric;
  carbs: IGoalMetric;
  water: IGoalMetric;
  steps: IGoalMetric;
  sleep: IGoalMetric;
}

const goalSchema = new Schema<IGoal>({
  weight: {
    current: { type: Number, default: 0 },
    goal: { type: Number, default: 0 },
    unit: { type: String, default: "kg" },
  },
  height: {
    current: { type: Number, default: 0 },
    goal: { type: Number, default: 0 },
    unit: { type: String, default: "cm" },
  },
  calories: {
    current: { type: Number, default: 0 },
    goal: { type: Number, default: 0 },
    unit: { type: String, default: "kcal" },
  },
  protein: {
    current: { type: Number, default: 0 },
    goal: { type: Number, default: 0 },
    unit: { type: String, default: "g" },
  },
  fats: {
    current: { type: Number, default: 0 },
    goal: { type: Number, default: 0 },
    unit: { type: String, default: "g" },
  },
  carbs: {
    current: { type: Number, default: 0 },
    goal: { type: Number, default: 0 },
    unit: { type: String, default: "g" },
  },
  water: {
    current: { type: Number, default: 0 },
    goal: { type: Number, default: 0 },
    unit: { type: String, default: "ml" },
  },
  steps: {
    current: { type: Number, default: 0 },
    goal: { type: Number, default: 0 },
    unit: { type: String, default: "steps" },
  },
  sleep: {
    current: { type: Number, default: 0 },
    goal: { type: Number, default: 0 },
    unit: { type: String, default: "hours" },
  },
});

export const Goal: Model<IGoal> =
  mongoose.models.Goal || mongoose.model<IGoal>("Goal", goalSchema);
