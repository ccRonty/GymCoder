import { z } from "zod";
import { Income } from "../models/Income.js";
import { buildDateRange, buildPagination, buildRegex } from "../utils/query.js";

const incomeSchema = z
  .object({
    amount: z.coerce.number().min(0.01),
    source: z.string().min(2),
    receivedOn: z.string().optional(),
    notes: z.string().optional().or(z.literal(""))
  })
  .strict();

export const listIncome = async (req, res) => {
  const { page, limit, skip } = buildPagination(req.query);
  const search = buildRegex(req.query.q);
  const dateRange = buildDateRange(req.query.from, req.query.to);

  const filter = {};
  if (dateRange) filter.receivedOn = dateRange;
  if (search) {
    filter.$or = [{ source: search }, { notes: search }];
  }

  const [items, total] = await Promise.all([
    Income.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Income.countDocuments(filter)
  ]);

  return res.json({ items, total, page, limit });
};

export const getIncome = async (req, res) => {
  const item = await Income.findById(req.params.id);
  if (!item) return res.status(404).json({ message: "Income record not found" });
  return res.json(item);
};

export const createIncome = async (req, res) => {
  const payload = incomeSchema.parse(req.body);
  const item = await Income.create(payload);
  res.locals.entityId = item._id.toString();
  return res.status(201).json(item);
};

export const updateIncome = async (req, res) => {
  const payload = incomeSchema.partial().parse(req.body);
  const item = await Income.findByIdAndUpdate(req.params.id, payload, { new: true });
  if (!item) return res.status(404).json({ message: "Income record not found" });
  res.locals.entityId = item._id.toString();
  return res.json(item);
};

export const deleteIncome = async (req, res) => {
  const item = await Income.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ message: "Income record not found" });
  res.locals.entityId = item._id.toString();
  return res.json({ message: "Income record deleted" });
};
