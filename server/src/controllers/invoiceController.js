import { z } from "zod";
import { Invoice } from "../models/Invoice.js";
import { buildDateRange, buildPagination } from "../utils/query.js";

const invoiceItemSchema = z.object({
  description: z.string().min(1),
  quantity: z.coerce.number().min(1),
  unitPrice: z.coerce.number().min(0)
});

const invoiceSchema = z
  .object({
    member: z.string().optional(),
    items: z.array(invoiceItemSchema).min(1),
    totalAmount: z.coerce.number().min(0),
    status: z.enum(["draft", "issued", "paid", "overdue"]).optional(),
    issuedOn: z.string().optional(),
    dueOn: z.string().optional(),
    paidOn: z.string().optional(),
    paymentMethod: z.string().optional().or(z.literal("")),
    notes: z.string().optional().or(z.literal(""))
  })
  .strict();

export const listInvoices = async (req, res) => {
  const { page, limit, skip } = buildPagination(req.query);
  const status = req.query.status;
  const member = req.query.member;
  const dateRange = buildDateRange(req.query.from, req.query.to);

  const filter = {};
  if (status) filter.status = status;
  if (member) filter.member = member;
  if (dateRange) filter.issuedOn = dateRange;

  const [items, total] = await Promise.all([
    Invoice.find(filter)
      .populate("member", "fullName")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Invoice.countDocuments(filter)
  ]);

  return res.json({ items, total, page, limit });
};

export const getInvoice = async (req, res) => {
  const item = await Invoice.findById(req.params.id).populate("member", "fullName");
  if (!item) return res.status(404).json({ message: "Invoice not found" });
  return res.json(item);
};

export const createInvoice = async (req, res) => {
  const payload = invoiceSchema.parse(req.body);
  const item = await Invoice.create(payload);
  res.locals.entityId = item._id.toString();
  return res.status(201).json(item);
};

export const updateInvoice = async (req, res) => {
  const payload = invoiceSchema.partial().parse(req.body);
  const item = await Invoice.findByIdAndUpdate(req.params.id, payload, { new: true });
  if (!item) return res.status(404).json({ message: "Invoice not found" });
  res.locals.entityId = item._id.toString();
  return res.json(item);
};

export const deleteInvoice = async (req, res) => {
  const item = await Invoice.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ message: "Invoice not found" });
  res.locals.entityId = item._id.toString();
  return res.json({ message: "Invoice deleted" });
};
