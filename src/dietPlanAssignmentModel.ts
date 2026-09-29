import mongoose, { Model, Schema, Types } from "mongoose";

export interface IDietPlanAssignment {
  userId: Types.ObjectId;
  dietPlanId: Types.ObjectId;
  startDate: string;
  endDate: string;
  timeZone: string;
  status: "active" | "completed" | "cancelled";
  durationMonths?: 1 | 3 | 6 | 12;
  priceInr?: number;
  activationSource?: "free" | "payment";
  createdAt?: Date;
  updatedAt?: Date;
}

const assignmentSchema = new Schema<IDietPlanAssignment>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  dietPlanId: { type: Schema.Types.ObjectId, ref: "DietPlan", required: true },
  startDate: { type: String, required: true },
  endDate: { type: String, required: true },
  timeZone: { type: String, required: true },
  status: { type: String, enum: ["active", "completed", "cancelled"], default: "active" },
  durationMonths: { type: Number, enum: [1, 3, 6, 12] },
  priceInr: { type: Number, min: 0 },
  activationSource: { type: String, enum: ["free", "payment"] },
}, { timestamps: true });

assignmentSchema.index({ userId: 1, status: 1, startDate: 1, endDate: 1 });
// One active assignment per user also closes the concurrent-create race.
assignmentSchema.index({ userId: 1 }, { unique: true, partialFilterExpression: { status: "active" } });
assignmentSchema.index({ dietPlanId: 1, createdAt: -1 });
export const DietPlanAssignment: Model<IDietPlanAssignment> = mongoose.models.DietPlanAssignment || mongoose.model<IDietPlanAssignment>("DietPlanAssignment", assignmentSchema);
