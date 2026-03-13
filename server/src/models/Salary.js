import mongoose from "mongoose";

const salarySchema = new mongoose.Schema(
  {
    personType: { type: String, enum: ["Trainer", "Employee"], required: true },
    person: { type: mongoose.Schema.Types.ObjectId, refPath: "personType", required: true },
    amount: { type: Number, required: true },
    month: { type: String, required: true },
    paidOn: { type: Date },
    status: { type: String, enum: ["pending", "paid"], default: "pending" },
    notes: { type: String, trim: true }
  },
  { timestamps: true }
);

export const Salary = mongoose.model("Salary", salarySchema);
