import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createPlan, deletePlan, getPlan, listPlans, updatePlan } from "../controllers/planController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { audit } from "../middleware/audit.js";

const router = Router();

router.use(requireAuth);

router.get("/", requireRole("super_admin", "admin", "manager"), asyncHandler(listPlans));
router.get("/:id", requireRole("super_admin", "admin", "manager"), asyncHandler(getPlan));
router.post(
  "/",
  requireRole("super_admin", "admin"),
  audit("create", "plan"),
  asyncHandler(createPlan)
);
router.put(
  "/:id",
  requireRole("super_admin", "admin"),
  audit("update", "plan"),
  asyncHandler(updatePlan)
);
router.delete(
  "/:id",
  requireRole("super_admin", "admin", "manager"),
  audit("delete", "plan"),
  asyncHandler(deletePlan)
);

export default router;
