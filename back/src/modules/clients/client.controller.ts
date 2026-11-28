import { NextFunction, Request, Response } from "express";
import { CreateClientDto, UpdateClientDto } from "./client.dto";
import { NotFoundException } from "../../shared/errors/http-errors";
import { clientService } from "./client.service";

export const clientController = {
  async createClient(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const data = req.body as CreateClientDto;
      const userId = req.user!.userId;

      const client = await clientService.createClient(userId, data);

      res.status(201).json(client);
    } catch (error) {
      next(error);
    }
  },

  async getAllclients(req: Request, res: Response, next: NextFunction) {
    try {
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 10));
      const search = req.query.search as string | undefined;
      const userId = req.user!.userId;

      if (!userId) {
        throw new NotFoundException("Utilisateur introuvable.");
      }

      const clients = await clientService.getAllClients(
        userId,
        page,
        limit,
        search,
      );

      res.status(201).json(clients);
    } catch (error) {
      next(error);
    }
  },

  async getclientById(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const { id } = req.params as { id: string };

      const client = await clientService.getClientById(id, userId);

      res.status(201).json(client);
    } catch (error) {
      next(error);
    }
  },

  async updateClient(req: Request, res: Response, next: NextFunction) {
    try {
      const data = req.body as UpdateClientDto;
      const userId = req.user!.userId;
      const { id } = req.params as { id: string };

      const client = await clientService.updateClient(id, userId, data);

      res.status(201).json(client);
    } catch (error) {
      next(error);
    }
  },

  async deleteClient(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const { id } = req.params as { id: string };

      const client = await clientService.deleteClient(id, userId);

      res.status(200).json({ message: "Client deleted successfully" });
    } catch (error) {
      next(error);
    }
  },
};
