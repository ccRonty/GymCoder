import { z } from "zod";
import { Member } from "../models/Member.js";
import { Plan } from "../models/Plan.js";
import { Subscription } from "../models/Subscription.js";
import { Income } from "../models/Income.js";
import { buildDateRange, buildPagination, buildRegex } from "../utils/query.js";

const memberSchema = z
  .object({
    user: z.string().optional(),
    fullName: z.string().min(2),
    email: z.string().email().optional().or(z.literal("")),
    phone: z.string().optional().or(z.literal("")),
    trainerId: z.string().optional(),
    membershipPlanId: z.string().optional(),
    membershipPlan: z.string().optional().or(z.literal("")),
    joinDate: z.string().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    status: z.enum(["active", "inactive"]).optional(),
    emergencyContact: z.string().optional().or(z.literal("")),
    address: z.string().optional().or(z.literal("")),
    heightCm: z.coerce.number().optional(),
    weightKg: z.coerce.number().optional(),
    goals: z.string().optional().or(z.literal(""))
  })
  .strict();

const renewSchema = z
  .object({
    membershipPlanId: z.string().min(1)
  })
  .strict();

const addMonths = (date, months) => {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
};

export const listMembers = async (req, res) => {
  const { page, limit, skip } = buildPagination(req.query);
  const search = buildRegex(req.query.q);
  const status = req.query.status;
  const dateRange = buildDateRange(req.query.from, req.query.to);
  const expiry = req.query.expiry;
  const days = Number(req.query.days || 7);
  const trainerId = req.query.trainerId;

  const filter = {};
  if (status) filter.status = status;
  if (trainerId) filter.trainerId = trainerId;
  if (dateRange) filter.createdAt = dateRange;
  if (search) {
    filter.$or = [
      { fullName: search },
      { email: search },
      { phone: search },
      { membershipPlan: search }
    ];
  }

  if (expiry === "expired") {
    filter.endDate = { $lt: new Date() };
  }
  if (expiry === "expiring") {
    const now = new Date();
    const soon = new Date();
    soon.setDate(soon.getDate() + days);
    filter.endDate = { $gte: now, $lte: soon };
  }

  const [items, total] = await Promise.all([
    Member.find(filter)
      .populate("trainerId", "fullName")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Member.countDocuments(filter)
  ]);

  return res.json({ items, total, page, limit });
};

export const getMember = async (req, res) => {
  const item = await Member.findById(req.params.id).populate("trainerId", "fullName");
  if (!item) return res.status(404).json({ message: "Member not found" });
  return res.json(item);
};

export const createMember = async (req, res) => {
  const payload = memberSchema.parse(req.body);

  let plan = null;
  if (payload.membershipPlanId) {
    plan = await Plan.findById(payload.membershipPlanId);
    if (!plan) return res.status(400).json({ message: "Invalid membership plan" });

    const joinDate = payload.joinDate ? new Date(payload.joinDate) : new Date();
    const startDate = joinDate;
    const endDate = addMonths(startDate, plan.durationMonths);

    payload.joinDate = joinDate.toISOString();
    payload.membershipPlan = plan.name;
    payload.startDate = startDate.toISOString();
    payload.endDate = endDate.toISOString();
  }

  const item = await Member.create(payload);
  res.locals.entityId = item._id.toString();

  if (plan) {
    await Subscription.create({
      member: item._id,
      planName: plan.name,
      price: plan.price,
      startDate: item.startDate,
      endDate: item.endDate,
      status: "active",
      autoRenew: false
    });

    await Income.create({
      amount: plan.price,
      source: `Membership: ${plan.name}`,
      receivedOn: new Date(),
      notes: `Member ${item.fullName} paid for ${plan.durationMonths} months`
    });
  }

  return res.status(201).json(item);
};

export const renewMember = async (req, res) => {
  const payload = renewSchema.parse(req.body);
  const member = await Member.findById(req.params.id);
  if (!member) return res.status(404).json({ message: "Member not found" });

  const plan = await Plan.findById(payload.membershipPlanId);
  if (!plan) return res.status(400).json({ message: "Invalid membership plan" });

  const today = new Date();
  const currentEnd = member.endDate ? new Date(member.endDate) : null;
  const startDate = currentEnd && currentEnd > today ? currentEnd : today;
  const endDate = addMonths(startDate, plan.durationMonths);

  member.membershipPlanId = plan._id;
  member.membershipPlan = plan.name;
  member.startDate = startDate;
  member.endDate = endDate;
  if (!member.joinDate) member.joinDate = startDate;
  await member.save();

  await Subscription.create({
    member: member._id,
    planName: plan.name,
    price: plan.price,
    startDate,
    endDate,
    status: "active",
    autoRenew: false
  });

  await Income.create({
    amount: plan.price,
    source: `Membership Renewal: ${plan.name}`,
    receivedOn: new Date(),
    notes: `Member ${member.fullName} renewed for ${plan.durationMonths} months`
  });

  res.locals.entityId = member._id.toString();
  return res.json(member);
};

export const updateMember = async (req, res) => {
  const payload = memberSchema.partial().parse(req.body);
  const item = await Member.findByIdAndUpdate(req.params.id, payload, { new: true });
  if (!item) return res.status(404).json({ message: "Member not found" });
  res.locals.entityId = item._id.toString();
  return res.json(item);
};

export const deleteMember = async (req, res) => {
  const item = await Member.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ message: "Member not found" });
  res.locals.entityId = item._id.toString();
  return res.json({ message: "Member deleted" });
};
