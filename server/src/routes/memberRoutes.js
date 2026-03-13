import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createMember,
  deleteMember,
  getMember,
  listMembers,
  renewMember,
  updateMember
} from "../controllers/memberController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { audit } from "../middleware/audit.js";

const router = Router();

router.use(requireAuth);

router.get("/", requireRole("super_admin", "admin", "manager", "trainer"), asyncHandler(listMembers));
router.get("/:id", requireRole("super_admin", "admin", "manager", "trainer"), asyncHandler(getMember));
router.post("/:id/renew", requireRole("super_admin", "admin", "manager"), asyncHandler(renewMember));
router.post(
  "/",
  requireRole("super_admin", "admin", "manager"),
  audit("create", "member"),
  asyncHandler(createMember)
);
router.put(
  "/:id",
  requireRole("super_admin", "admin", "manager"),
  audit("update", "member"),
  asyncHandler(updateMember)
);
router.delete(
  "/:id",
  requireRole("super_admin", "admin", "manager"),
  audit("delete", "member"),
  asyncHandler(deleteMember)
);

export default router;
