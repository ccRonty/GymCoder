import { z } from "zod";
import { Subscription } from "../models/Subscription.js";
import { buildDateRange, buildPagination, buildRegex } from "../utils/query.js";

const subscriptionSchema = z
  .object({
    member: z.string().min(1),
    planName: z.string().min(1),
    price: z.coerce.number().min(0.01),
    startDate: z.string().min(1),
    endDate: z.string().min(1),
    status: z.enum(["active", "expired", "cancelled"]).optional(),
    autoRenew: z.boolean().optional(),
    notes: z.string().optional().or(z.literal(""))
  })
  .strict();

export const listSubscriptions = async (req, res) => {
  const { page, limit, skip } = buildPagination(req.query);
  const search = buildRegex(req.query.q);
  const status = req.query.status;
  const member = req.query.member;
  const dateRange = buildDateRange(req.query.from, req.query.to);

  const filter = {};
  if (status) filter.status = status;
  if (member) filter.member = member;
  if (dateRange) filter.startDate = dateRange;
  if (search) filter.planName = search;

  const [items, total] = await Promise.all([
    Subscription.find(filter)
      .populate("member", "fullName")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Subscription.countDocuments(filter)
  ]);

  return res.json({ items, total, page, limit });
};

export const getSubscription = async (req, res) => {
  const item = await Subscription.findById(req.params.id).populate("member", "fullName");
  if (!item) return res.status(404).json({ message: "Subscription not found" });
  return res.json(item);
};

export const createSubscription = async (req, res) => {
  const payload = subscriptionSchema.parse(req.body);
  const item = await Subscription.create(payload);
  res.locals.entityId = item._id.toString();
  return res.status(201).json(item);
};

export const updateSubscription = async (req, res) => {
  const payload = subscriptionSchema.partial().parse(req.body);
  const item = await Subscription.findByIdAndUpdate(req.params.id, payload, { new: true });
  if (!item) return res.status(404).json({ message: "Subscription not found" });
  res.locals.entityId = item._id.toString();
  return res.json(item);
};

export const deleteSubscription = async (req, res) => {
  const item = await Subscription.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ message: "Subscription not found" });
  res.locals.entityId = item._id.toString();
  return res.json({ message: "Subscription deleted" });
};
