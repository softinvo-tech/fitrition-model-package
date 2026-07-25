import mongoose, { Schema, Model, Types } from "mongoose";

export type FeedbackType =
  | "bug_report"
  | "feature_request"
  | "general_feedback"
  | "feedback";

export type FeedbackStatus = "Pending" | "Reviewed" | "Resolved" | "Rejected";

export interface IFeedbackImage {
  url: string;
}

export interface IFeedback {
  user: Types.ObjectId;
  feedbackType: FeedbackType;
  message: string;
  rating: number;
  product: "Doctor" | "User";
  images: IFeedbackImage[];
  status: FeedbackStatus;
  feedbackMessage?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const FeedbackSchema = new Schema<IFeedback>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    feedbackType: {
      type: String,
      enum: ["bug_report", "feature_request", "general_feedback", "feedback"],
      required: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: 1,
    },
    product: {
      type: String,
      enum: ["Doctor", "User"],
      default: "User",
      required: true,
    },
    images: [
      {
        url: {
          type: String,
          required: true,
        },
      },
    ],
    status: {
      type: String,
      enum: ["Pending", "Reviewed", "Resolved", "Rejected"],
      default: "Pending",
    },
    feedbackMessage: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
  },
  { timestamps: true }
);

export const Feedback: Model<IFeedback> =
  mongoose.models.Feedback ||
  mongoose.model<IFeedback>("Feedback", FeedbackSchema);
