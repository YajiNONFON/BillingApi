import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { adminService } from "./admin.service";

const paging = (req: Request) => ({
  page: Math.max(1, parseInt(req.query.page as string) || 1),
  limit: Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20)),
});

const q = (req: Request): string | undefined => {
  const value = typeof req.query.q === "string" ? req.query.q.trim() : "";
  return value ? value.slice(0, 100) : undefined;
};

export const adminController = {
  async overview(_req: Request, res: Response, next: NextFunction) {
    try {
      res.status(200).json(await adminService.overview());
    } catch (error) {
      next(error);
    }
  },

  async users(req: Request, res: Response, next: NextFunction) {
    try {
      const { page, limit } = paging(req);
      res.status(200).json(await adminService.listUsers(page, limit, q(req)));
    } catch (error) {
      next(error);
    }
  },

  async logins(req: Request, res: Response, next: NextFunction) {
    try {
      const { page, limit } = paging(req);
      const status = ["success", "failed"].includes(req.query.status as string)
        ? (req.query.status as "success" | "failed")
        : "all";
      res
        .status(200)
        .json(await adminService.listLogins(page, limit, status, q(req)));
    } catch (error) {
      next(error);
    }
  },

  async setActive(req: Request, res: Response, next: NextFunction) {
    try {
      const { active } = z.object({ active: z.boolean() }).parse(req.body);
      await adminService.setUserActive(
        req.user!.userId,
        req.params.id as string,
        active,
      );
      res.status(200).json({ message: "Compte mis à jour." });
    } catch (error) {
      next(error);
    }
  },

  async setRole(req: Request, res: Response, next: NextFunction) {
    try {
      const { role } = z.object({ role: z.enum(["USER", "ADMIN"]) }).parse(req.body);
      await adminService.setUserRole(
        req.user!.userId,
        req.params.id as string,
        role,
      );
      res.status(200).json({ message: "Rôle mis à jour." });
    } catch (error) {
      next(error);
    }
  },
};
