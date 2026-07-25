import mongoose, { Schema, Model } from "mongoose";

export interface IDesignationFee {
  designation: string;
  fee: number;
  discount: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const designationFeeSchema = new Schema<IDesignationFee>(
  {
    designation: { type: String, required: true },
    fee: { type: Number, required: true },
    discount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// NOTE: the model name keeps the original "DesinationFee" spelling so the
// underlying MongoDB collection ("desinationfees") stays compatible with
// existing data written by fitrition-server.
export const DesignationFee: Model<IDesignationFee> =
  mongoose.models.DesinationFee ||
  mongoose.model<IDesignationFee>("DesinationFee", designationFeeSchema);
