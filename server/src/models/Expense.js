import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true },
    category: { type: String, required: true, trim: true },
    paidOn: { type: Date, default: Date.now },
    vendor: { type: String, trim: true },
    notes: { type: String, trim: true }
  },
  { timestamps: true }
);

export const Expense = mongoose.model("Expense", expenseSchema);
