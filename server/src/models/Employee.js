import mongoose from "mongoose";

const employeeSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    roleTitle: { type: String, trim: true },
    salaryBase: { type: Number, default: 0 },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
    joinedAt: { type: Date }
  },
  { timestamps: true }
);

export const Employee = mongoose.model("Employee", employeeSchema);
