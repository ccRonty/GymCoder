import { z } from "zod";
import { Trainer } from "../models/Trainer.js";
import { buildDateRange, buildPagination, buildRegex } from "../utils/query.js";

const trainerSchema = z
  .object({
    fullName: z.string().min(2),
    email: z.string().email().optional().or(z.literal("")),
    phone: z.string().optional().or(z.literal("")),
    specialty: z.string().optional().or(z.literal("")),
    experienceYears: z.coerce.number().optional(),
    salaryBase: z.coerce.number().optional(),
    status: z.enum(["active", "inactive"]).optional(),
    joinedAt: z.string().optional()
  })
  .strict();

export const listTrainers = async (req, res) => {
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
      { specialty: search }
    ];
  }

  const [items, total] = await Promise.all([
    Trainer.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Trainer.countDocuments(filter)
  ]);

  return res.json({ items, total, page, limit });
};

export const getTrainer = async (req, res) => {
  const item = await Trainer.findById(req.params.id);
  if (!item) return res.status(404).json({ message: "Trainer not found" });
  return res.json(item);
};

export const createTrainer = async (req, res) => {
  const payload = trainerSchema.parse(req.body);
  const item = await Trainer.create(payload);
  res.locals.entityId = item._id.toString();
  return res.status(201).json(item);
};

export const updateTrainer = async (req, res) => {
  const payload = trainerSchema.partial().parse(req.body);
  const item = await Trainer.findByIdAndUpdate(req.params.id, payload, { new: true });
  if (!item) return res.status(404).json({ message: "Trainer not found" });
  res.locals.entityId = item._id.toString();
  return res.json(item);
};

export const deleteTrainer = async (req, res) => {
  const item = await Trainer.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ message: "Trainer not found" });
  res.locals.entityId = item._id.toString();
  return res.json({ message: "Trainer deleted" });
};
