import mongoose, { Schema, Model } from "mongoose";

export interface IPhoneOtp {
  phone: string;
  otp: string;
  createdAt: Date;
}

const phoneOtpSchema = new Schema<IPhoneOtp>({
  phone: {
    type: String,
    required: true,
  },
  otp: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 1800,
  },
});

export const PhoneOtp: Model<IPhoneOtp> =
  mongoose.models.PhoneOtp ||
  mongoose.model<IPhoneOtp>("PhoneOtp", phoneOtpSchema);
