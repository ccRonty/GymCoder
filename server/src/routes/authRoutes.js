import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  authConfig,
  login,
  logout,
  me,
  refresh,
  register,
  requestPasswordReset,
  resetPassword
} from "../controllers/authController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.post("/register", asyncHandler(register));
router.post("/login", asyncHandler(login));
router.get("/config", asyncHandler(authConfig));
router.post("/refresh", asyncHandler(refresh));
router.post("/logout", asyncHandler(logout));
router.post("/password-reset", asyncHandler(requestPasswordReset));
router.post("/reset", asyncHandler(resetPassword));
router.get("/me", requireAuth, asyncHandler(me));

export default router;
