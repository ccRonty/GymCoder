import mongoose from "mongoose";

const invoiceItemSchema = new mongoose.Schema(
  {
    description: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 }
  },
  { _id: false }
);

const invoiceSchema = new mongoose.Schema(
  {
    member: { type: mongoose.Schema.Types.ObjectId, ref: "Member" },
    items: { type: [invoiceItemSchema], default: [] },
    totalAmount: { type: Number, required: true },
    status: { type: String, enum: ["draft", "issued", "paid", "overdue"], default: "issued" },
    issuedOn: { type: Date, default: Date.now },
    dueOn: { type: Date },
    paidOn: { type: Date },
    paymentMethod: { type: String, trim: true },
    notes: { type: String, trim: true }
  },
  { timestamps: true }
);

export const Invoice = mongoose.model("Invoice", invoiceSchema);
