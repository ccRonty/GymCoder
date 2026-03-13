import mongoose from "mongoose";

const planSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    price: { type: Number, required: true },
    durationMonths: { type: Number, required: true },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
    description: { type: String, trim: true }
  },
  { timestamps: true }
);

export const Plan = mongoose.model("Plan", planSchema);
