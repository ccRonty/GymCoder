import { z } from "zod";
import { Attendance } from "../models/Attendance.js";
import { buildDateRange, buildPagination } from "../utils/query.js";

const attendanceSchema = z
  .object({
    member: z.string().min(1),
    date: z.string().min(1),
    checkInTime: z.string().optional(),
    checkOutTime: z.string().optional(),
    status: z.enum(["present", "absent"]).optional(),
    notes: z.string().optional().or(z.literal(""))
  })
  .strict();

export const listAttendance = async (req, res) => {
  const { page, limit, skip } = buildPagination(req.query);
  const dateRange = buildDateRange(req.query.from, req.query.to);
  const status = req.query.status;
  const member = req.query.member;

  const filter = {};
  if (dateRange) filter.date = dateRange;
  if (status) filter.status = status;
  if (member) filter.member = member;

  const [items, total] = await Promise.all([
    Attendance.find(filter)
      .populate("member", "fullName")
      .sort({ date: -1 })
      .skip(skip)
      .limit(limit),
    Attendance.countDocuments(filter)
  ]);

  return res.json({ items, total, page, limit });
};

export const getAttendance = async (req, res) => {
  const item = await Attendance.findById(req.params.id).populate("member", "fullName");
  if (!item) return res.status(404).json({ message: "Attendance record not found" });
  return res.json(item);
};

export const createAttendance = async (req, res) => {
  const payload = attendanceSchema.parse(req.body);
  const item = await Attendance.create(payload);
  res.locals.entityId = item._id.toString();
  return res.status(201).json(item);
};

export const updateAttendance = async (req, res) => {
  const payload = attendanceSchema.partial().parse(req.body);
  const item = await Attendance.findByIdAndUpdate(req.params.id, payload, { new: true });
  if (!item) return res.status(404).json({ message: "Attendance record not found" });
  res.locals.entityId = item._id.toString();
  return res.json(item);
};

export const deleteAttendance = async (req, res) => {
  const item = await Attendance.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ message: "Attendance record not found" });
  res.locals.entityId = item._id.toString();
  return res.json({ message: "Attendance record deleted" });
};
