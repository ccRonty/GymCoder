import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createSalary,
  deleteSalary,
  getSalary,
  listSalaries,
  updateSalary
} from "../controllers/salaryController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { audit } from "../middleware/audit.js";

const router = Router();

router.use(requireAuth);

router.get("/", requireRole("super_admin", "admin", "manager"), asyncHandler(listSalaries));
router.get("/:id", requireRole("super_admin", "admin", "manager"), asyncHandler(getSalary));
router.post(
  "/",
  requireRole("super_admin", "admin"),
  audit("create", "salary"),
  asyncHandler(createSalary)
);
router.put(
  "/:id",
  requireRole("super_admin", "admin"),
  audit("update", "salary"),
  asyncHandler(updateSalary)
);
router.delete(
  "/:id",
  requireRole("super_admin", "admin", "manager"),
  audit("delete", "salary"),
  asyncHandler(deleteSalary)
);

export default router;
