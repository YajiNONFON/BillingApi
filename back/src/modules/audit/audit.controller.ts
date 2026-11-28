import { NextFunction, Request, Response } from "express";
import { AuditEntityType } from "../../../generated/prisma/enums";
import { auditService } from "../../shared/audit/audit.service";

export const auditLogsController = {
  async getAllAuditLogs(req: Request, res: Response, next: NextFunction) {
    try {
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 10));
      const userId = req.user!.userId;

      const entityType = req.query.entityType as AuditEntityType | undefined;
      const auditLogs = await auditService.getAllAuditLogs(
        userId,
        page,
        limit,
        entityType,
      );

      res.status(200).json(auditLogs);
    } catch (error) {
      next(error);
    }
  },

  async getAuditLogsByEntityId(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 10));
      const { entityId } = req.params as { entityId: string };

      const auditLog = await auditService.getAuditLogsByEntityId(
        req.user!.userId,
        entityId,
        page,
        limit,
      );
      res.status(200).json(auditLog);
    } catch (error) {
      next(error);
    }
  },
};
