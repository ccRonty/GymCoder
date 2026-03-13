import { z } from "zod";
import { Plan } from "../models/Plan.js";
import { buildPagination, buildRegex } from "../utils/query.js";

const planSchema = z
  .object({
    name: z.string().min(2),
    price: z.coerce.number().min(0.01),
    durationMonths: z.coerce.number().min(1),
    status: z.enum(["active", "inactive"]).optional(),
    description: z.string().optional().or(z.literal(""))
  })
  .strict();

export const listPlans = async (req, res) => {
  const { page, limit, skip } = buildPagination(req.query);
  const search = buildRegex(req.query.q);
  const status = req.query.status;

  const filter = {};
  if (status) filter.status = status;
  if (search) filter.name = search;

  const [items, total] = await Promise.all([
    Plan.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Plan.countDocuments(filter)
  ]);

  return res.json({ items, total, page, limit });
};

export const getPlan = async (req, res) => {
  const item = await Plan.findById(req.params.id);
  if (!item) return res.status(404).json({ message: "Plan not found" });
  return res.json(item);
};

export const createPlan = async (req, res) => {
  const payload = planSchema.parse(req.body);
  const existing = await Plan.findOne({ name: payload.name });
  if (existing) return res.status(409).json({ message: "Plan name already exists" });
  const item = await Plan.create(payload);
  res.locals.entityId = item._id.toString();
  return res.status(201).json(item);
};

export const updatePlan = async (req, res) => {
  const payload = planSchema.partial().parse(req.body);
  if (payload.name) {
    const existing = await Plan.findOne({ name: payload.name, _id: { $ne: req.params.id } });
    if (existing) return res.status(409).json({ message: "Plan name already exists" });
  }
  const item = await Plan.findByIdAndUpdate(req.params.id, payload, { new: true });
  if (!item) return res.status(404).json({ message: "Plan not found" });
  res.locals.entityId = item._id.toString();
  return res.json(item);
};

export const deletePlan = async (req, res) => {
  const item = await Plan.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ message: "Plan not found" });
  res.locals.entityId = item._id.toString();
  return res.json({ message: "Plan deleted" });
};
