import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createEmployee,
  deleteEmployee,
  getEmployee,
  listEmployees,
  updateEmployee
} from "../controllers/employeeController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { audit } from "../middleware/audit.js";

const router = Router();

router.use(requireAuth);

router.get("/", requireRole("super_admin", "admin", "manager"), asyncHandler(listEmployees));
router.get("/:id", requireRole("super_admin", "admin", "manager"), asyncHandler(getEmployee));
router.post(
  "/",
  requireRole("super_admin", "admin"),
  audit("create", "employee"),
  asyncHandler(createEmployee)
);
router.put(
  "/:id",
  requireRole("super_admin", "admin"),
  audit("update", "employee"),
  asyncHandler(updateEmployee)
);
router.delete(
  "/:id",
  requireRole("super_admin", "admin"),
  audit("delete", "employee"),
  asyncHandler(deleteEmployee)
);

export default router;
