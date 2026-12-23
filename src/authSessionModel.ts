import mongoose, { Model, Schema, Types } from "mongoose";

export type SessionIdentityKind = "staff"; // user and partner sessions keep using the existing Token collection

/** A signed-in staff session. Stores only a hash of the refresh token. */
export interface IAuthSession {
  identityKind: SessionIdentityKind;
  accountId: Types.ObjectId; // CenterStaff id
  fitnessCenterId: Types.ObjectId;
  deviceId?: string | null;
  refreshTokenHash: string;
  ip?: string;
  userAgent?: string;
  lastUsedAt: Date;
  expiresAt: Date;
  revokedAt?: Date | null;
  revokedReason?: string | null;
  createdAt?: Date;
}

const authSessionSchema = new Schema<IAuthSession>(
  {
    identityKind: { type: String, enum: ["staff"], required: true },
    accountId: { type: Schema.Types.ObjectId, required: true, index: true },
    fitnessCenterId: { type: Schema.Types.ObjectId, required: true, index: true },
    deviceId: { type: String, default: null },
    refreshTokenHash: { type: String, required: true, index: true },
    ip: { type: String },
    userAgent: { type: String, maxlength: 300 },
    lastUsedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true, expires: 0 }, // removed by MongoDB once expired
    revokedAt: { type: Date, default: null },
    revokedReason: { type: String, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const AuthSession: Model<IAuthSession> =
  mongoose.models.AuthSession || mongoose.model<IAuthSession>("AuthSession", authSessionSchema);

export const AUTH_EVENT_TYPES = [
  "login_ok", "login_failed", "locked", "logout", "password_changed", "password_reset",
  "account_disabled", "account_enabled", "session_revoked", "refresh_reuse",
  "device_pending", "device_approved", "device_rejected", "device_revoked", "invite_accepted",
] as const;

/** Audit trail of staff authentication events. Never stores passwords. */
export interface IAuthEvent {
  type: (typeof AUTH_EVENT_TYPES)[number];
  identityKind: "staff" | "partner";
  accountId?: Types.ObjectId | null;
  fitnessCenterId?: Types.ObjectId | null;
  attemptedCenterUsername?: string;
  attemptedStaffUsername?: string;
  deviceId?: string | null;
  ip?: string;
  userAgent?: string;
  at: Date;
}

const authEventSchema = new Schema<IAuthEvent>({
  type: { type: String, enum: AUTH_EVENT_TYPES, required: true },
  identityKind: { type: String, enum: ["staff", "partner"], required: true },
  accountId: { type: Schema.Types.ObjectId, default: null, index: true },
  fitnessCenterId: { type: Schema.Types.ObjectId, default: null, index: true },
  attemptedCenterUsername: { type: String, maxlength: 60 },
  attemptedStaffUsername: { type: String, maxlength: 60 },
  deviceId: { type: String, default: null },
  ip: { type: String },
  userAgent: { type: String, maxlength: 300 },
  at: { type: Date, default: Date.now, index: true },
});

export const AuthEvent: Model<IAuthEvent> =
  mongoose.models.AuthEvent || mongoose.model<IAuthEvent>("AuthEvent", authEventSchema);
