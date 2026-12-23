// @fitrition/models — shared Mongoose schemas and gRPC contracts for all
// Fitrition services.
//
// Every model is registered with a `mongoose.models.X || mongoose.model(...)`
// guard, so importing this package multiple times (or alongside hot reload)
// never throws OverwriteModelError. Models attach to the consumer's default
// mongoose connection — each service calls mongoose.connect() itself.

import path from "path";
export { default as mongoose } from "mongoose";

// Absolute path to the shared gRPC auth contract (proto/auth.proto ships with
// this package). Works from both dist/ (installed) and src/ (development).
export const AUTH_PROTO_PATH = path.join(__dirname, "..", "proto", "auth.proto");

export * from "./addressModel";
export * from "./appointmentModel";
export * from "./availabilityModel";
export * from "./cartModel";
export * from "./authSessionModel";
export * from "./memberAttendanceModel";
export * from "./staffAttendanceModel";
export * from "./membershipPaymentModel";
export * from "./partnerAffiliationModel";
export * from "./capabilities";
export * from "./centerSettingsModel";
export * from "./centerStaffModel";
export * from "./couponModel";
export * from "./dailyTrackerModel";
export * from "./dailyNutritionLogModel";
export * from "./dietPlanAssignmentModel";
export * from "./dietPlanModel";
export * from "./designationFeeModel";
export * from "./exerciseModel";
export * from "./feedbackModel";
export * from "./foodItemModel";
export * from "./goalModel";
export * from "./medicineTrackerModel";
export * from "./nutritionistModel";
export * from "./nutri_kycModel";
export * from "./otpModel";
export * from "./orderModel";
export * from "./planModel";
export * from "./productModel";
export * from "./recipeRatingModel";
export * from "./recipesModel";
export * from "./reviewModel";
export * from "./savedRecipeModel";
export * from "./scheduleModel";
export * from "./staffDeviceModel";
export * from "./surveyModel";
export * from "./tokenModel";
export * from "./userGroceryListModel";
export * from "./userModel";
export * from "./walkInMemberModel";
export * from "./walkInSubscriptionModel";
export * from "./workoutPlanModel";
export * from "./workoutEnrollmentModel";
export * from "./courseRules";
export * from "./courseModel";
export * from "./courseMediaModel";
