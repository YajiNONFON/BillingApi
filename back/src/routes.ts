// src/routes.ts

import { Router } from "express";
import authRouter from "./modules/auth/auth.routes";
import clientRouter from "./modules/clients/client.routes";
import quoteRouter from "./modules/sales/quotes/quote.routes";
import contractRouter from "./modules/sales/contracts/contract.routes";
import invoiceRouter from "./modules/billing/invoices/invoice.routes";
import receiptRouter from "./modules/billing/receipts/receipt.routes";
import auditLogRouter from "./modules/audit/audit.routes";
import adminRouter from "./modules/admin/admin.routes";
import statsRouter from "./modules/stats/stats.routes";
import healthRoutes from "./infrastructure/cron/ping.route";

const router = Router();

// ============================================
// AUTH
// ============================================

router.use("/auth", authRouter);
router.use("/clients", clientRouter);
router.use("/quotes", quoteRouter);
router.use("/contracts", contractRouter);
router.use("/invoices", invoiceRouter);
router.use("/receipts", receiptRouter);
router.use("/audit-logs", auditLogRouter);
router.use("/admin", adminRouter);
router.use("/stats", statsRouter);
router.use("/health", healthRoutes);
export default router;
