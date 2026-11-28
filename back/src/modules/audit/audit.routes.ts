import { Router } from "express";
import { authenticate } from "../../shared/middlewares/auth.middleware";
import { auditLogsController } from "./audit.controller";

const router = Router();

router.get("/", authenticate, auditLogsController.getAllAuditLogs);
router.get(
  "/:entityId",
  authenticate,
  auditLogsController.getAuditLogsByEntityId,
);

export default router;
