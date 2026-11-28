import { Prisma } from "../../../generated/prisma/client";
import { AuditAction, AuditEntityType } from "../../../generated/prisma/enums";
import { prisma } from "../../infrastructure/database/prisma";

export const auditService = {
  async logAction(data: {
    userId?: string;
    entityType: AuditEntityType;
    entityId: string;
    action: AuditAction;
    oldData?: Record<string, unknown>;
    newData?: Record<string, unknown>;
    ipAddress?: string;
  }): Promise<void> {
    await prisma.auditLog.create({
      data: {
        userId: data.userId,
        entityType: data.entityType,
        entityId: data.entityId,
        action: data.action,
        oldData: (data.oldData as Prisma.InputJsonValue) ?? Prisma.JsonNull,
        newData: (data.newData as Prisma.InputJsonValue) ?? Prisma.JsonNull,
        ipAddress: data.ipAddress,
      },
    });
  },

  async getAllAuditLogs(
    userId: string,
    page: number,
    limit: number,
    entityType?: AuditEntityType,
  ) {
    const skip = (page - 1) * limit;

    const where = {
      userId,
      ...(entityType && { entityType }),
    };

    const [data, total] = await prisma.$transaction([
      prisma.auditLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      }),
      prisma.auditLog.count({ where }),
    ]);

    return { data, total };
  },

  async getAuditLogsByEntityId(
    userId: string,
    entityId: string,
    page: number,
    limit: number,
  ) {
    const skip = (page - 1) * limit;

    // Toujours filtrer par propriétaire : on ne lit jamais l'historique d'autrui.
    const where = {
      userId,
      entityId,
    };

    const [data, total] = await prisma.$transaction([
      prisma.auditLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      }),
      prisma.auditLog.count({ where }),
    ]);

    return { data, total };
  },
};
