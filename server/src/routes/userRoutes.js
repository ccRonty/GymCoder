import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createUser, deleteUser, listUsers, updateUser } from "../controllers/userController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { audit } from "../middleware/audit.js";

const router = Router();

router.use(requireAuth);

router.get("/", requireRole("super_admin", "admin"), asyncHandler(listUsers));
router.post(
  "/",
  requireRole("super_admin", "admin"),
  audit("create", "user"),
  asyncHandler(createUser)
);
router.put(
  "/:id",
  requireRole("super_admin", "admin"),
  audit("update", "user"),
  asyncHandler(updateUser)
);
router.delete(
  "/:id",
  requireRole("super_admin"),
  audit("delete", "user"),
  asyncHandler(deleteUser)
);

export default router;
