import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createSubscription,
  deleteSubscription,
  getSubscription,
  listSubscriptions,
  updateSubscription
} from "../controllers/subscriptionController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { audit } from "../middleware/audit.js";

const router = Router();

router.use(requireAuth);

router.get("/", requireRole("super_admin", "admin", "manager"), asyncHandler(listSubscriptions));
router.get("/:id", requireRole("super_admin", "admin", "manager"), asyncHandler(getSubscription));
router.post(
  "/",
  requireRole("super_admin", "admin", "manager"),
  audit("create", "subscription"),
  asyncHandler(createSubscription)
);
router.put(
  "/:id",
  requireRole("super_admin", "admin", "manager"),
  audit("update", "subscription"),
  asyncHandler(updateSubscription)
);
router.delete(
  "/:id",
  requireRole("super_admin", "admin", "manager"),
  audit("delete", "subscription"),
  asyncHandler(deleteSubscription)
);

export default router;
