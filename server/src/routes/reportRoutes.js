import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { summaryReport, summaryReportCsv } from "../controllers/reportController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth);

router.get("/summary", requireRole("super_admin", "admin", "manager"), asyncHandler(summaryReport));
router.get("/summary.csv", requireRole("super_admin", "admin", "manager"), asyncHandler(summaryReportCsv));

export default router;
