import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createExpense,
  deleteExpense,
  getExpense,
  listExpenses,
  updateExpense
} from "../controllers/expenseController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { audit } from "../middleware/audit.js";

const router = Router();

router.use(requireAuth);

router.get("/", requireRole("super_admin", "admin", "manager"), asyncHandler(listExpenses));
router.get("/:id", requireRole("super_admin", "admin", "manager"), asyncHandler(getExpense));
router.post(
  "/",
  requireRole("super_admin", "admin", "manager"),
  audit("create", "expense"),
  asyncHandler(createExpense)
);
router.put(
  "/:id",
  requireRole("super_admin", "admin", "manager"),
  audit("update", "expense"),
  asyncHandler(updateExpense)
);
router.delete(
  "/:id",
  requireRole("super_admin", "admin"),
  audit("delete", "expense"),
  asyncHandler(deleteExpense)
);

export default router;
