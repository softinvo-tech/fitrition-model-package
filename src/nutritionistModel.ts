import mongoose, { Schema, Model, Types } from "mongoose";

export interface INutritionist {
  designation?: Types.ObjectId;
  degree: string[];
  description?: string;
  practice?: Date;
  schedule?: Types.ObjectId;
  treated: Types.ObjectId[];
  feedback: Types.ObjectId[];
}

const nutritionistSchema = new Schema<INutritionist>({
  designation: {
    type: Schema.Types.ObjectId,
    ref: "Designation",
  },
  degree: {
    type: [String],
  },
  description: {
    type: String,
  },
  practice: {
    type: Date,
  },
  schedule: {
    type: Schema.Types.ObjectId,
    ref: "Schedule",
  },
  treated: [
    {
      type: Schema.Types.ObjectId,
      ref: "Appointment",
    },
  ],
  feedback: [
    {
      type: Schema.Types.ObjectId,
      ref: "Feedback",
    },
  ],
});

export const Nutritionist: Model<INutritionist> =
  mongoose.models.Nutritionist ||
  mongoose.model<INutritionist>("Nutritionist", nutritionistSchema);
