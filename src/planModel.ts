import mongoose, { Schema, Model, Types } from "mongoose";

export type PartnerGroup =
  | "fitness_center"
  | "fitness_professional"
  | "health_wellness";

export type PlanCategory =
  | "gym"
  | "yoga"
  | "dance"
  | "martial_arts"
  | "swimming"
  | "crossfit"
  | "pilates"
  | "zumba"
  | "cycling"
  | "other";

export type PlanType = "duration" | "session" | "hybrid";
export type AllowedTime = "morning" | "evening" | "full_day";
export type SessionMode = "in_person" | "online" | "both";
export type DiscountMode = "percentage" | "flat";

export interface IPlanDiscount {
  mode: DiscountMode;
  value: number;
}

export interface IPlan {
  partner_id: Types.ObjectId;
  partner_group: PartnerGroup | null;
  name: string;
  description: string;
  category: PlanCategory | null;
  type: PlanType | null;
  duration_days: number | null;
  allowed_time: AllowedTime;
  max_members: number | null;
  freeze_allowed: boolean;
  max_freeze_days: number;
  total_sessions: number | null;
  session_mode: SessionMode | null;
  session_duration_mins: number | null;
  validity_days: number | null;
  includes_follow_up: boolean;
  price: number;
  original_price: number | null;
  discount: IPlanDiscount;
  final_price?: number;
  features: string[];
  branch_ids: Types.ObjectId[];
  offer_start_date: Date | null;
  offer_end_date: Date | null;
  is_active: boolean;
  is_deleted: boolean;
  total_subscriptions: number;
  created_by: "partner" | "admin";
  createdAt?: Date;
  updatedAt?: Date;
}

const planSchema = new Schema<IPlan>(
  {
    partner_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Identifies which group created this plan so validation/display logic is correct.
    // 'fitness_center' | 'fitness_professional' | 'health_wellness'
    // Null on legacy plans → treated as 'fitness_center'.
    partner_group: {
      type: String,
      enum: ["fitness_center", "fitness_professional", "health_wellness"],
      default: null,
    },

    // ── Basic Info ────────────────────────────────────────────────────────────
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },

    // ── Fitness Center fields ─────────────────────────────────────────────────
    // Category of the center (only for fitness_center plans)
    category: {
      type: String,
      enum: [
        "gym",
        "yoga",
        "dance",
        "martial_arts",
        "swimming",
        "crossfit",
        "pilates",
        "zumba",
        "cycling",
        "other",
      ],
      default: null,
    },

    // duration / session / hybrid (fitness_center only)
    type: {
      type: String,
      enum: ["duration", "session", "hybrid"],
      default: null,
    },

    duration_days: { type: Number, default: null },
    allowed_time: {
      type: String,
      enum: ["morning", "evening", "full_day"],
      default: "full_day",
    },
    max_members: { type: Number, default: null },
    freeze_allowed: { type: Boolean, default: false },
    max_freeze_days: { type: Number, default: 0 },

    // ── Shared session count ──────────────────────────────────────────────────
    // Fitness center: sessions in hybrid/session plan
    // Professionals:  sessions in the package
    // Wellness:       consultations in the package
    total_sessions: { type: Number, default: null },

    // ── Professional & Wellness fields ────────────────────────────────────────
    // 'in_person' | 'online' | 'both'
    session_mode: {
      type: String,
      enum: ["in_person", "online", "both"],
      default: null,
    },

    // Minutes per session — fitness professionals
    session_duration_mins: { type: Number, default: null },

    // How many days from purchase the package stays valid
    validity_days: { type: Number, default: null },

    // Whether scheduled follow-up consultations are included — wellness
    includes_follow_up: { type: Boolean, default: false },

    // ── Pricing ───────────────────────────────────────────────────────────────
    price: { type: Number, required: true, min: 0 },
    original_price: { type: Number, default: null },
    discount: {
      mode: {
        type: String,
        enum: ["percentage", "flat"],
        default: "percentage",
      },
      value: { type: Number, default: 0, min: 0 },
    },
    // Computed by pre-save hook
    final_price: { type: Number },

    // ── Common ────────────────────────────────────────────────────────────────
    features: [{ type: String, trim: true }],
    branch_ids: [{ type: Schema.Types.ObjectId, ref: "Branch" }],

    offer_start_date: { type: Date, default: null },
    offer_end_date: { type: Date, default: null },

    is_active: { type: Boolean, default: true },
    is_deleted: { type: Boolean, default: false },
    total_subscriptions: { type: Number, default: 0 },
    created_by: { type: String, enum: ["partner", "admin"], default: "partner" },
  },
  { timestamps: true }
);

// Auto-compute final_price before every save
planSchema.pre("save", function (next) {
  const discount = this.discount || { mode: "percentage", value: 0 };
  const value = discount.value ?? 0;
  const mode = discount.mode ?? "percentage";
  this.final_price =
    value > 0
      ? mode === "percentage"
        ? this.price - (this.price * value) / 100
        : Math.max(0, this.price - value)
      : this.price;
  next();
});

planSchema.index({ partner_id: 1, is_active: 1, is_deleted: 1 });
planSchema.index({ partner_group: 1, is_active: 1 });

export const Plan: Model<IPlan> =
  mongoose.models.Plan || mongoose.model<IPlan>("Plan", planSchema);
