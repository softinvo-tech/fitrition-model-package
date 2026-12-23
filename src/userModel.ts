import mongoose, { Schema, Model, Types } from "mongoose";

export type Gender = "Male" | "Female" | "Other";
export type AccountType = "User" | "Partner" | "Admin" | "SuperAdmin";
export type AdminApprovalStatus = "Pending" | "Verified" | "Rejected";

export interface ICallSchedule {
  Sun: string[];
  Mon: string[];
  Tue: string[];
  Wed: string[];
  Thu: string[];
  Fri: string[];
  Sat: string[];
  [day: string]: string[];
}

export interface IUser {
  email: string;
  password: string;
  phone: string;
  name?: string;
  dateOfBirth?: string;
  joinedOn: Date;
  gender?: Gender;
  profilePic: string | null;
  accountType: AccountType;
  nutri?: Types.ObjectId;
  availability?: Types.ObjectId;
  kyc?: Types.ObjectId;
  goal?: Types.ObjectId;
  address?: Types.ObjectId;
  bmi?: string;
  tbw?: string;
  fcm?: string;
  adminApprovalStatus?: AdminApprovalStatus;
  rejectionReason: string | null;

  // ── Partner profile fields ────────────────────────────────────────────────
  partnerType?: string;
  designation?: string;
  experience?: string;
  certification?: string;
  about?: string;
  acceptsOnline: boolean;
  consultationFee: number;
  callSchedule: ICallSchedule;
  weeklyHours: unknown;

  // ── Fitness Center / Establishment profile ────────────────────────────────
  centerProfile: unknown;
  // Handle staff type at login to find this center (Fitness Centers only).
  // Lowercase, unique across centers. See fitrition-partner-app/lib/doc/center_staff.md.
  username?: string;
  usernameHistory?: { username: string; changedAt: Date }[];

  createdAt?: Date;
  updatedAt?: Date;
}

const userSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
      unique: true,
    },
    name: {
      type: String,
    },
    dateOfBirth: {
      type: String,
    },
    joinedOn: {
      type: Date,
      default: Date.now,
    },
    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
    },
    profilePic: {
      type: String,
      default: null,
    },
    accountType: {
      type: String,
      enum: ["User", "Partner", "Admin", "SuperAdmin"],
      default: "User",
    },
    nutri: {
      type: Schema.Types.ObjectId,
      ref: "Nutritionist",
    },
    availability: {
      type: Schema.Types.ObjectId,
      ref: "Availability",
    },
    kyc: {
      type: Schema.Types.ObjectId,
      ref: "KYC",
    },
    goal: {
      type: Schema.Types.ObjectId,
      ref: "Goal",
    },
    address: {
      type: Schema.Types.ObjectId,
      ref: "Address",
    },
    bmi: {
      type: String,
    },
    tbw: {
      type: String,
    },
    fcm: {
      type: String,
    },
    adminApprovalStatus: {
      type: String,
      enum: ["Pending", "Verified", "Rejected"],
      default: "Pending",
    },
    rejectionReason: {
      type: String,
      default: null,
    },

    // ── Partner profile fields ────────────────────────────────────────────────
    partnerType: { type: String },
    designation: { type: String },
    experience: { type: String },
    certification: { type: String },
    about: { type: String },
    acceptsOnline: { type: Boolean, default: false },
    consultationFee: { type: Number, default: 0 },
    callSchedule: {
      type: Schema.Types.Mixed,
      default: () => ({
        Sun: [],
        Mon: [],
        Tue: [],
        Wed: [],
        Thu: [],
        Fri: [],
        Sat: [],
      }),
    },
    weeklyHours: {
      type: Schema.Types.Mixed,
      default: null,
    },

    // ── Fitness Center / Establishment profile ────────────────────────────────
    centerProfile: {
      type: Schema.Types.Mixed,
      default: null,
    },

    // Center username used by the staff login. Sparse so only centers that set one
    // are indexed; previous values are kept so a released name is not reused at once.
    username: { type: String, trim: true, lowercase: true, unique: true, sparse: true },
    usernameHistory: {
      type: [new Schema({ username: String, changedAt: Date }, { _id: false })],
      default: undefined,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.pre("save", function (next) {
  if (this.accountType === "Admin" || this.accountType === "SuperAdmin") {
    this.adminApprovalStatus = "Pending";
  } else if (!this.adminApprovalStatus) {
    this.adminApprovalStatus = undefined;
  }
  next();
});

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", userSchema);
