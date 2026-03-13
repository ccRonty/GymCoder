import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createInvoice,
  deleteInvoice,
  getInvoice,
  listInvoices,
  updateInvoice
} from "../controllers/invoiceController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { audit } from "../middleware/audit.js";

const router = Router();

router.use(requireAuth);

router.get("/", requireRole("super_admin", "admin", "manager"), asyncHandler(listInvoices));
router.get("/:id", requireRole("super_admin", "admin", "manager"), asyncHandler(getInvoice));
router.post(
  "/",
  requireRole("super_admin", "admin", "manager"),
  audit("create", "invoice"),
  asyncHandler(createInvoice)
);
router.put(
  "/:id",
  requireRole("super_admin", "admin", "manager"),
  audit("update", "invoice"),
  asyncHandler(updateInvoice)
);
router.delete(
  "/:id",
  requireRole("super_admin", "admin"),
  audit("delete", "invoice"),
  asyncHandler(deleteInvoice)
);

export default router;
