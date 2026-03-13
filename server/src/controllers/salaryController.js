import { z } from "zod";
import { Salary } from "../models/Salary.js";
import { buildDateRange, buildPagination, buildRegex } from "../utils/query.js";

const salarySchema = z
  .object({
    personType: z.enum(["Trainer", "Employee"]),
    person: z.string().min(1),
    amount: z.coerce.number().min(0.01),
    month: z.string().min(1),
    paidOn: z.string().optional(),
    status: z.enum(["pending", "paid"]).optional(),
    notes: z.string().optional().or(z.literal(""))
  })
  .strict();

export const listSalaries = async (req, res) => {
  const { page, limit, skip } = buildPagination(req.query);
  const search = buildRegex(req.query.q);
  const status = req.query.status;
  const personType = req.query.personType;
  const dateRange = buildDateRange(req.query.from, req.query.to);

  const filter = {};
  if (status) filter.status = status;
  if (personType) filter.personType = personType;
  if (dateRange) filter.createdAt = dateRange;
  if (search) filter.month = search;

  const [items, total] = await Promise.all([
    Salary.find(filter)
      .populate("person", "fullName")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Salary.countDocuments(filter)
  ]);

  return res.json({ items, total, page, limit });
};

export const getSalary = async (req, res) => {
  const item = await Salary.findById(req.params.id).populate("person", "fullName");
  if (!item) return res.status(404).json({ message: "Salary record not found" });
  return res.json(item);
};

export const createSalary = async (req, res) => {
  const payload = salarySchema.parse(req.body);
  const item = await Salary.create(payload);
  res.locals.entityId = item._id.toString();
  return res.status(201).json(item);
};

export const updateSalary = async (req, res) => {
  const payload = salarySchema.partial().parse(req.body);
  const item = await Salary.findByIdAndUpdate(req.params.id, payload, { new: true });
  if (!item) return res.status(404).json({ message: "Salary record not found" });
  res.locals.entityId = item._id.toString();
  return res.json(item);
};

export const deleteSalary = async (req, res) => {
  const item = await Salary.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ message: "Salary record not found" });
  res.locals.entityId = item._id.toString();
  return res.json({ message: "Salary record deleted" });
};
