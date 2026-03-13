import mongoose from "mongoose";

const memberSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    trainerId: { type: mongoose.Schema.Types.ObjectId, ref: "Trainer" },
    membershipPlanId: { type: mongoose.Schema.Types.ObjectId, ref: "Plan" },
    membershipPlan: { type: String, trim: true },
    joinDate: { type: Date },
    startDate: { type: Date },
    endDate: { type: Date },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
    emergencyContact: { type: String, trim: true },
    address: { type: String, trim: true },
    heightCm: { type: Number },
    weightKg: { type: Number },
    goals: { type: String, trim: true }
  },
  { timestamps: true }
);

export const Member = mongoose.model("Member", memberSchema);
