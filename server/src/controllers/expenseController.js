import { z } from "zod";
import { Expense } from "../models/Expense.js";
import { buildDateRange, buildPagination, buildRegex } from "../utils/query.js";

const expenseSchema = z
  .object({
    amount: z.coerce.number().min(0.01),
    category: z.string().min(2),
    paidOn: z.string().optional(),
    vendor: z.string().optional().or(z.literal("")),
    notes: z.string().optional().or(z.literal(""))
  })
  .strict();

export const listExpenses = async (req, res) => {
  const { page, limit, skip } = buildPagination(req.query);
  const search = buildRegex(req.query.q);
  const dateRange = buildDateRange(req.query.from, req.query.to);

  const filter = {};
  if (dateRange) filter.paidOn = dateRange;
  if (search) {
    filter.$or = [{ category: search }, { vendor: search }, { notes: search }];
  }

  const [items, total] = await Promise.all([
    Expense.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Expense.countDocuments(filter)
  ]);

  return res.json({ items, total, page, limit });
};

export const getExpense = async (req, res) => {
  const item = await Expense.findById(req.params.id);
  if (!item) return res.status(404).json({ message: "Expense record not found" });
  return res.json(item);
};

export const createExpense = async (req, res) => {
  const payload = expenseSchema.parse(req.body);
  const item = await Expense.create(payload);
  res.locals.entityId = item._id.toString();
  return res.status(201).json(item);
};

export const updateExpense = async (req, res) => {
  const payload = expenseSchema.partial().parse(req.body);
  const item = await Expense.findByIdAndUpdate(req.params.id, payload, { new: true });
  if (!item) return res.status(404).json({ message: "Expense record not found" });
  res.locals.entityId = item._id.toString();
  return res.json(item);
};

export const deleteExpense = async (req, res) => {
  const item = await Expense.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ message: "Expense record not found" });
  res.locals.entityId = item._id.toString();
  return res.json({ message: "Expense record deleted" });
};
