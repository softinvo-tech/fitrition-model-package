import mongoose, { Model, Schema, Types } from "mongoose";

export const SURVEY_QUESTION_TYPES = ["single_choice", "multiple_choice", "number", "text"] as const;
export const SURVEY_QUESTION_STATUSES = ["draft", "active", "archived"] as const;
export const SURVEY_RESPONSE_STATUSES = ["completed", "abandoned"] as const;

export type SurveyQuestionType = (typeof SURVEY_QUESTION_TYPES)[number];
export type SurveyQuestionStatus = (typeof SURVEY_QUESTION_STATUSES)[number];

/** Choosing this option adds `weight` points to a diet plan, or to every plan carrying `tag`. */
export interface ISurveyOptionScore {
  dietPlanId?: Types.ObjectId;
  dietaryTag?: string;
  weight: number;
}

export interface ISurveyOption {
  // Stable id so answers keep pointing at the right option after label edits.
  optionId: string;
  label: string;
  description?: string;
  order: number;
  scores: ISurveyOptionScore[];
}

export interface ISurveyNumberConfig {
  unit?: string;
  min?: number;
  max?: number;
}

export interface ISurveyQuestion {
  text: string;
  helpText?: string;
  type: SurveyQuestionType;
  required: boolean;
  order: number;
  status: SurveyQuestionStatus;
  options: ISurveyOption[];
  numberConfig?: ISurveyNumberConfig;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

const scoreSchema = new Schema<ISurveyOptionScore>(
  {
    dietPlanId: { type: Schema.Types.ObjectId, ref: "DietPlan" },
    dietaryTag: { type: String, trim: true, lowercase: true, maxlength: 60 },
    weight: { type: Number, required: true, min: -100, max: 100 },
  },
  { _id: false }
);

const optionSchema = new Schema<ISurveyOption>(
  {
    optionId: { type: String, required: true, trim: true, maxlength: 60 },
    label: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, trim: true, maxlength: 300 },
    order: { type: Number, default: 0 },
    scores: { type: [scoreSchema], default: [] },
  },
  { _id: false }
);

const numberConfigSchema = new Schema<ISurveyNumberConfig>(
  {
    unit: { type: String, trim: true, maxlength: 20 },
    min: { type: Number },
    max: { type: Number },
  },
  { _id: false }
);

const surveyQuestionSchema = new Schema<ISurveyQuestion>(
  {
    text: { type: String, required: true, trim: true, maxlength: 300 },
    helpText: { type: String, trim: true, maxlength: 500 },
    type: { type: String, enum: SURVEY_QUESTION_TYPES, required: true },
    required: { type: Boolean, default: true },
    order: { type: Number, default: 0, index: true },
    status: { type: String, enum: SURVEY_QUESTION_STATUSES, default: "draft", index: true },
    options: { type: [optionSchema], default: [] },
    numberConfig: { type: numberConfigSchema },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

surveyQuestionSchema.pre("validate", function () {
  const isChoice = this.type === "single_choice" || this.type === "multiple_choice";
  if (isChoice) {
    if (this.options.length < 2) this.invalidate("options", "Choice questions need at least two options");
    const ids = new Set(this.options.map((o) => o.optionId));
    if (ids.size !== this.options.length) this.invalidate("options", "Option ids must be unique");
  } else {
    this.options = [] as unknown as typeof this.options;
  }
  if (this.type !== "number") this.numberConfig = undefined;
  if (
    this.numberConfig?.min !== undefined &&
    this.numberConfig?.max !== undefined &&
    this.numberConfig.max < this.numberConfig.min
  ) {
    this.invalidate("numberConfig.max", "Maximum must be greater than or equal to minimum");
  }
});

surveyQuestionSchema.index({ status: 1, order: 1 });

export const SurveyQuestion: Model<ISurveyQuestion> =
  mongoose.models.SurveyQuestion || mongoose.model<ISurveyQuestion>("SurveyQuestion", surveyQuestionSchema);

// ── Responses ────────────────────────────────────────────────────────────────

export interface ISurveyAnswer {
  questionId: Types.ObjectId;
  // Snapshots keep the response readable after the question is edited/archived.
  questionText: string;
  type: SurveyQuestionType;
  selectedOptionIds: string[];
  selectedLabels: string[];
  numberValue?: number;
  textValue?: string;
}

export interface ISurveyRecommendation {
  dietPlanId: Types.ObjectId;
  name: string;
  score: number;
  // 0-100 relative to the best-scoring plan.
  matchPercent: number;
  // Labels of the chosen answers that pushed this plan up.
  reasons: string[];
}

export interface ISurveyResponse {
  userId: Types.ObjectId;
  answers: ISurveyAnswer[];
  recommendations: ISurveyRecommendation[];
  status: (typeof SURVEY_RESPONSE_STATUSES)[number];
  completedAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const answerSchema = new Schema<ISurveyAnswer>(
  {
    questionId: { type: Schema.Types.ObjectId, ref: "SurveyQuestion", required: true },
    questionText: { type: String, required: true },
    type: { type: String, enum: SURVEY_QUESTION_TYPES, required: true },
    selectedOptionIds: { type: [String], default: [] },
    selectedLabels: { type: [String], default: [] },
    numberValue: { type: Number },
    textValue: { type: String, maxlength: 1000 },
  },
  { _id: false }
);

const recommendationSchema = new Schema<ISurveyRecommendation>(
  {
    dietPlanId: { type: Schema.Types.ObjectId, ref: "DietPlan", required: true },
    name: { type: String, required: true },
    score: { type: Number, required: true },
    matchPercent: { type: Number, required: true, min: 0, max: 100 },
    reasons: { type: [String], default: [] },
  },
  { _id: false }
);

const surveyResponseSchema = new Schema<ISurveyResponse>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    answers: { type: [answerSchema], default: [] },
    recommendations: { type: [recommendationSchema], default: [] },
    status: { type: String, enum: SURVEY_RESPONSE_STATUSES, default: "completed", index: true },
    completedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

surveyResponseSchema.index({ userId: 1, completedAt: -1 });

export const SurveyResponse: Model<ISurveyResponse> =
  mongoose.models.SurveyResponse || mongoose.model<ISurveyResponse>("SurveyResponse", surveyResponseSchema);
