import mongoose from "mongoose";

const trainerSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    specialty: { type: String, trim: true },
    experienceYears: { type: Number, default: 0 },
    salaryBase: { type: Number, default: 0 },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
    joinedAt: { type: Date }
  },
  { timestamps: true }
);

export const Trainer = mongoose.model("Trainer", trainerSchema);
