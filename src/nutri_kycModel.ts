import mongoose, { Schema, Model, Types } from "mongoose";

export type KycStatus = "Pending" | "Verified" | "Rejected";

export interface IKycCertificate {
  name?: string;
  image?: string;
  status: KycStatus;
}

export interface IKycAadhar {
  aadharNumber?: string;
  frontImage?: string;
  backImage?: string;
  status: KycStatus;
}

export interface IKycPan {
  panNumber?: string;
  frontImage?: string;
  status: KycStatus;
}

export interface IKYC {
  user: Types.ObjectId;
  aadhar?: IKycAadhar;
  pan?: IKycPan;
  certificates: IKycCertificate[];
  status: KycStatus;
  rejectionReason?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const certificateSchema = new Schema<IKycCertificate>({
  name: { type: String },
  image: { type: String },
  status: {
    type: String,
    enum: ["Pending", "Verified", "Rejected"],
    default: "Pending",
  },
});

const aadharSchema = new Schema<IKycAadhar>({
  aadharNumber: { type: String },
  frontImage: { type: String },
  backImage: { type: String },
  status: {
    type: String,
    enum: ["Pending", "Verified", "Rejected"],
    default: "Pending",
  },
});

const panSchema = new Schema<IKycPan>({
  panNumber: { type: String },
  frontImage: { type: String },
  status: {
    type: String,
    enum: ["Pending", "Verified", "Rejected"],
    default: "Pending",
  },
});

const kycSchema = new Schema<IKYC>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    aadhar: { type: aadharSchema },
    pan: { type: panSchema },
    certificates: [certificateSchema],
    status: {
      type: String,
      enum: ["Pending", "Verified", "Rejected"],
      default: "Pending",
    },
    rejectionReason: { type: String },
  },
  { timestamps: true }
);

export const KYC: Model<IKYC> =
  mongoose.models.KYC || mongoose.model<IKYC>("KYC", kycSchema);
