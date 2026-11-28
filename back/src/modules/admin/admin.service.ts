import { Prisma } from "../../../generated/prisma/client";
import { prisma } from "../../infrastructure/database/prisma";
import {
  BadRequestException,
  NotFoundException,
} from "../../shared/errors/http-errors";

const DAY = 24 * 60 * 60 * 1000;

const pageArgs = (page: number, limit: number) => ({
  skip: (page - 1) * limit,
  take: limit,
});

export const adminService = {
  async overview() {
    const now = Date.now();
    const since7d = new Date(now - 7 * DAY);
    const since24h = new Date(now - DAY);
    const since14d = new Date(now - 14 * DAY);

    const [
      totalUsers,
      newUsers7d,
      activeUsers7d,
      logins24h,
      failedLogins24h,
      clients,
      quotes,
      contracts,
      invoices,
      series,
    ] = await Promise.all([
      prisma.user.count({ where: { deletedAt: null } }),
      prisma.user.count({ where: { createdAt: { gte: since7d } } }),
      prisma.user.count({
        where: { deletedAt: null, lastLoginAt: { gte: since7d } },
      }),
      prisma.loginEvent.count({
        where: { success: true, createdAt: { gte: since24h } },
      }),
      prisma.loginEvent.count({
        where: { success: false, createdAt: { gte: since24h } },
      }),
      prisma.client.count({ where: { deletedAt: null } }),
      prisma.quote.count({ where: { deletedAt: null } }),
      prisma.contract.count({ where: { deletedAt: null } }),
      prisma.invoice.count({ where: { deletedAt: null } }),
      prisma.$queryRaw<{ day: Date; success: bigint; failed: bigint }[]>(
        Prisma.sql`
          SELECT date_trunc('day', created_at) AS day,
                 COUNT(*) FILTER (WHERE success) AS success,
                 COUNT(*) FILTER (WHERE NOT success) AS failed
          FROM login_events
          WHERE created_at >= ${since14d}
          GROUP BY 1
          ORDER BY 1`,
      ),
    ]);

    return {
      users: { total: totalUsers, new7d: newUsers7d, active7d: activeUsers7d },
      logins: { last24h: logins24h, failedLast24h: failedLogins24h },
      content: { clients, quotes, contracts, invoices },
      // Les BigInt ne se sérialisent pas en JSON : on convertit.
      loginsByDay: series.map((row) => ({
        day: row.day.toISOString().slice(0, 10),
        success: Number(row.success),
        failed: Number(row.failed),
      })),
    };
  },

  async listUsers(page: number, limit: number, q?: string) {
    const where: Prisma.UserWhereInput = q
      ? {
          OR: [
            { email: { contains: q, mode: "insensitive" } },
            { firstName: { contains: q, mode: "insensitive" } },
            { lastName: { contains: q, mode: "insensitive" } },
            { companyName: { contains: q, mode: "insensitive" } },
          ],
        }
      : {};

    const [data, total] = await prisma.$transaction([
      prisma.user.findMany({
        where,
        ...pageArgs(page, limit),
        orderBy: [{ lastLoginAt: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          companyName: true,
          country: true,
          role: true,
          lastLoginAt: true,
          loginCount: true,
          createdAt: true,
          deletedAt: true,
          _count: { select: { clients: true, invoices: true, quotes: true } },
        },
      }),
      prisma.user.count({ where }),
    ]);

    return { data, total };
  },

  async listLogins(
    page: number,
    limit: number,
    status: "all" | "success" | "failed",
    q?: string,
  ) {
    const where: Prisma.LoginEventWhereInput = {
      ...(status === "success" && { success: true }),
      ...(status === "failed" && { success: false }),
      ...(q && { email: { contains: q, mode: "insensitive" } }),
    };

    const [data, total] = await prisma.$transaction([
      prisma.loginEvent.findMany({
        where,
        ...pageArgs(page, limit),
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { firstName: true, lastName: true, companyName: true } },
        },
      }),
      prisma.loginEvent.count({ where }),
    ]);

    return { data, total };
  },

  async setUserActive(adminId: string, userId: string, active: boolean) {
    if (adminId === userId) {
      throw new BadRequestException(
        "Vous ne pouvez pas désactiver votre propre compte.",
      );
    }
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException("Utilisateur introuvable.");

    await prisma.user.update({
      where: { id: userId },
      data: { deletedAt: active ? null : new Date() },
    });
    if (!active) {
      // Coupe immédiatement les sessions ouvertes.
      await prisma.refreshToken.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
  },

  async setUserRole(adminId: string, userId: string, role: "USER" | "ADMIN") {
    if (adminId === userId) {
      throw new BadRequestException("Vous ne pouvez pas modifier votre propre rôle.");
    }
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException("Utilisateur introuvable.");
    await prisma.user.update({ where: { id: userId }, data: { role } });
  },
};
