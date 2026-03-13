import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createTrainer,
  deleteTrainer,
  getTrainer,
  listTrainers,
  updateTrainer
} from "../controllers/trainerController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { audit } from "../middleware/audit.js";

const router = Router();

router.use(requireAuth);

router.get("/", requireRole("super_admin", "admin", "manager"), asyncHandler(listTrainers));
router.get("/:id", requireRole("super_admin", "admin", "manager"), asyncHandler(getTrainer));
router.post(
  "/",
  requireRole("super_admin", "admin"),
  audit("create", "trainer"),
  asyncHandler(createTrainer)
);
router.put(
  "/:id",
  requireRole("super_admin", "admin"),
  audit("update", "trainer"),
  asyncHandler(updateTrainer)
);
router.delete(
  "/:id",
  requireRole("super_admin", "admin", "manager"),
  audit("delete", "trainer"),
  asyncHandler(deleteTrainer)
);

export default router;
