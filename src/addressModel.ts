import mongoose, { Schema, Model, Types } from "mongoose";

export type AddressType = "Primary" | "Secondary" | "Work";

export interface IAddress {
  user: Types.ObjectId;
  addressType: AddressType;
  apartment?: string;
  area?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  latitude?: number;
  longitude?: number;
}

const addressSchema = new Schema<IAddress>({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  addressType: {
    type: String,
    enum: ["Primary", "Secondary", "Work"],
    default: "Primary",
    required: true,
  },
  apartment: {
    type: String,
  },
  area: {
    type: String,
  },
  city: {
    type: String,
    required: true,
  },
  state: {
    type: String,
    required: true,
  },
  pincode: {
    type: String,
    required: true,
  },
  country: {
    type: String,
    default: "India",
    required: true,
  },
  latitude: { type: Number },
  longitude: { type: Number },
});

export const Address: Model<IAddress> =
  mongoose.models.Address || mongoose.model<IAddress>("Address", addressSchema);
