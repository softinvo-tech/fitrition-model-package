import mongoose, { Schema, Model, Types } from "mongoose";

export interface IToken {
  userId?: Types.ObjectId;
  token: string;
  created_at: Date;
  expired_at?: Date;
}

const tokenSchema = new Schema<IToken>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
  },
  token: {
    type: String,
    required: true,
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
  expired_at: {
    type: Date,
    expires: 0,
  },
});

export const Token: Model<IToken> =
  mongoose.models.Token || mongoose.model<IToken>("Token", tokenSchema);
