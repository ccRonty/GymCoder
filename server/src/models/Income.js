import mongoose from "mongoose";

const incomeSchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true },
    source: { type: String, required: true, trim: true },
    receivedOn: { type: Date, default: Date.now },
    notes: { type: String, trim: true }
  },
  { timestamps: true }
);

export const Income = mongoose.model("Income", incomeSchema);
