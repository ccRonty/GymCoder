import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createIncome,
  deleteIncome,
  getIncome,
  listIncome,
  updateIncome
} from "../controllers/incomeController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { audit } from "../middleware/audit.js";

const router = Router();

router.use(requireAuth);

router.get("/", requireRole("super_admin", "admin", "manager"), asyncHandler(listIncome));
router.get("/:id", requireRole("super_admin", "admin", "manager"), asyncHandler(getIncome));
router.post(
  "/",
  requireRole("super_admin", "admin", "manager"),
  audit("create", "income"),
  asyncHandler(createIncome)
);
router.put(
  "/:id",
  requireRole("super_admin", "admin", "manager"),
  audit("update", "income"),
  asyncHandler(updateIncome)
);
router.delete(
  "/:id",
  requireRole("super_admin", "admin"),
  audit("delete", "income"),
  asyncHandler(deleteIncome)
);

export default router;
