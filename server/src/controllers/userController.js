import { z } from "zod";
import { User } from "../models/User.js";
import { buildPagination, buildRegex } from "../utils/query.js";

const createUserSchema = z
  .object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(6),
    role: z.enum(["super_admin", "admin", "manager", "trainer", "member"]),
    phone: z.string().optional().or(z.literal("")),
    status: z.enum(["active", "inactive"]).optional()
  })
  .strict();

const updateUserSchema = z
  .object({
    name: z.string().min(2).optional(),
    email: z.string().email().optional(),
    password: z.string().min(6).optional(),
    role: z.enum(["super_admin", "admin", "manager", "trainer", "member"]).optional(),
    phone: z.string().optional().or(z.literal("")),
    status: z.enum(["active", "inactive"]).optional()
  })
  .strict();

export const listUsers = async (req, res) => {
  const { page, limit, skip } = buildPagination(req.query);
  const search = buildRegex(req.query.q);
  const role = req.query.role;
  const status = req.query.status;

  const filter = {};
  if (role) filter.role = role;
  if (status) filter.status = status;
  if (search) {
    filter.$or = [{ name: search }, { email: search }, { phone: search }];
  }

  const [items, total] = await Promise.all([
    User.find(filter).select("-password").sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter)
  ]);

  return res.json({ items, total, page, limit });
};

export const createUser = async (req, res) => {
  const payload = createUserSchema.parse(req.body);
  const existing = await User.findOne({ email: payload.email });
  if (existing) return res.status(409).json({ message: "Email already in use" });

  const user = await User.create(payload);
  res.locals.entityId = user._id.toString();
  return res.status(201).json({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    status: user.status
  });
};

export const updateUser = async (req, res) => {
  const payload = updateUserSchema.parse(req.body);
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });

  if (payload.email && payload.email !== user.email) {
    const existing = await User.findOne({ email: payload.email });
    if (existing) return res.status(409).json({ message: "Email already in use" });
  }

  Object.assign(user, payload);
  await user.save();
  res.locals.entityId = user._id.toString();

  return res.json({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    status: user.status
  });
};

export const deleteUser = async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });
  res.locals.entityId = user._id.toString();
  return res.json({ message: "User deleted" });
};
