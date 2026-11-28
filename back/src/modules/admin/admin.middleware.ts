import { Request, Response, NextFunction } from "express";
import { prisma } from "../../infrastructure/database/prisma";
import { ForbiddenException } from "../../shared/errors/http-errors";

/**
 * Réservé aux administrateurs. Le rôle est relu en base à chaque requête
 * (et non lu dans le JWT) : retirer le rôle prend effet immédiatement.
 */
export const requireAdmin = async (
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: { role: true, deletedAt: true },
    });

    if (!user || user.deletedAt || user.role !== "ADMIN") {
      throw new ForbiddenException("Accès réservé aux administrateurs.");
    }
    next();
  } catch (error) {
    next(error);
  }
};
