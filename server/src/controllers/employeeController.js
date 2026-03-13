import { z } from "zod";
import { Employee } from "../models/Employee.js";
import { buildDateRange, buildPagination, buildRegex } from "../utils/query.js";

const employeeSchema = z
  .object({
    fullName: z.string().min(2),
    email: z.string().email().optional().or(z.literal("")),
    phone: z.string().optional().or(z.literal("")),
    roleTitle: z.string().optional().or(z.literal("")),
    salaryBase: z.coerce.number().optional(),
    status: z.enum(["active", "inactive"]).optional(),
    joinedAt: z.string().optional()
  })
  .strict();

export const listEmployees = async (req, res) => {
  const { page, limit, skip } = buildPagination(req.query);
  const search = buildRegex(req.query.q);
  const status = req.query.status;
  const dateRange = buildDateRange(req.query.from, req.query.to);

  const filter = {};
  if (status) filter.status = status;
  if (dateRange) filter.createdAt = dateRange;
  if (search) {
    filter.$or = [
      { fullName: search },
      { email: search },
      { phone: search },
      { roleTitle: search }
    ];
  }

  const [items, total] = await Promise.all([
    Employee.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Employee.countDocuments(filter)
  ]);

  return res.json({ items, total, page, limit });
};

export const getEmployee = async (req, res) => {
  const item = await Employee.findById(req.params.id);
  if (!item) return res.status(404).json({ message: "Employee not found" });
  return res.json(item);
};

export const createEmployee = async (req, res) => {
  const payload = employeeSchema.parse(req.body);
  const item = await Employee.create(payload);
  res.locals.entityId = item._id.toString();
  return res.status(201).json(item);
};

export const updateEmployee = async (req, res) => {
  const payload = employeeSchema.partial().parse(req.body);
  const item = await Employee.findByIdAndUpdate(req.params.id, payload, { new: true });
  if (!item) return res.status(404).json({ message: "Employee not found" });
  res.locals.entityId = item._id.toString();
  return res.json(item);
};

export const deleteEmployee = async (req, res) => {
  const item = await Employee.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ message: "Employee not found" });
  res.locals.entityId = item._id.toString();
  return res.json({ message: "Employee deleted" });
};
