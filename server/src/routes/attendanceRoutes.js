import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createAttendance,
  deleteAttendance,
  getAttendance,
  listAttendance,
  updateAttendance
} from "../controllers/attendanceController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { audit } from "../middleware/audit.js";

const router = Router();

router.use(requireAuth);

router.get("/", requireRole("super_admin", "admin", "manager", "trainer"), asyncHandler(listAttendance));
router.get("/:id", requireRole("super_admin", "admin", "manager", "trainer"), asyncHandler(getAttendance));
router.post(
  "/",
  requireRole("super_admin", "admin", "manager", "trainer"),
  audit("create", "attendance"),
  asyncHandler(createAttendance)
);
router.put(
  "/:id",
  requireRole("super_admin", "admin", "manager", "trainer"),
  audit("update", "attendance"),
  asyncHandler(updateAttendance)
);
router.delete(
  "/:id",
  requireRole("super_admin", "admin", "manager"),
  audit("delete", "attendance"),
  asyncHandler(deleteAttendance)
);

export default router;
