import mongoose, { Schema, Model, Types } from "mongoose";

export type VisitSessionType =
  | "Initial Assessment"
  | "Diet Consultation"
  | "Progress Check"
  | "Follow-up"
  | "Other";

export interface IWalkInVisit {
  date: Date;
  sessionType: VisitSessionType;
  notes: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IWalkInEmergencyContact {
  name: string | null;
  phone: string | null;
}

export interface IWalkInMember {
  doctor: Types.ObjectId;
  name: string;
  phone: string;
  goal: string;
  isActive: boolean;
  isDeleted: boolean;
  deletedAt: Date | null;
  visits: IWalkInVisit[];
  joinedDate: Date;

  // Personal
  email: string | null;
  dob: Date | null;
  gender: string | null;

  // Body measurements
  height: number | null;
  weight: number | null;

  // Health & Medical
  bloodGroup: string | null;
  medicalConditions: string | null;
  injuries: string | null;
  onMedications: boolean;
  doctorClearance: boolean;

  // Lifestyle
  activityLevel: string | null;
  occupationType: string | null;
  dietPreference: string | null;
  sleepHours: number | null;

  // Emergency contact
  emergencyContact: IWalkInEmergencyContact;

  // Weekly diet plan (morning/afternoon/evening/night slots)
  dietPlan: unknown;

  createdAt?: Date;
  updatedAt?: Date;
}

const visitSchema = new Schema<IWalkInVisit>(
  {
    date: { type: Date, required: true, default: Date.now },
    sessionType: {
      type: String,
      required: true,
      enum: [
        "Initial Assessment",
        "Diet Consultation",
        "Progress Check",
        "Follow-up",
        "Other",
      ],
    },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

const walkInMemberSchema = new Schema<IWalkInMember>(
  {
    doctor: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    goal: { type: String, required: true },
    isActive: { type: Boolean, default: true },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
    visits: [visitSchema],
    joinedDate: { type: Date, default: Date.now },

    // Personal
    email: { type: String, trim: true, default: null },
    dob: { type: Date, default: null },
    gender: { type: String, default: null },

    // Body measurements
    height: { type: Number, default: null },
    weight: { type: Number, default: null },

    // Health & Medical
    bloodGroup: { type: String, default: null },
    medicalConditions: { type: String, default: null },
    injuries: { type: String, default: null },
    onMedications: { type: Boolean, default: false },
    doctorClearance: { type: Boolean, default: false },

    // Lifestyle
    activityLevel: { type: String, default: null },
    occupationType: { type: String, default: null },
    dietPreference: { type: String, default: null },
    sleepHours: { type: Number, default: null },

    // Emergency contact
    emergencyContact: {
      name: { type: String, default: null },
      phone: { type: String, default: null },
    },

    // Weekly diet plan (morning/afternoon/evening/night slots)
    dietPlan: {
      type: Schema.Types.Mixed,
      default: null,
    },
  },
  { timestamps: true }
);

export const WalkInMember: Model<IWalkInMember> =
  mongoose.models.WalkInMember ||
  mongoose.model<IWalkInMember>("WalkInMember", walkInMemberSchema);
