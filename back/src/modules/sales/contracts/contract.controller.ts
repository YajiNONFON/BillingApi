import { NextFunction, Request, Response } from "express";
import { ContractStatus } from "../../../../generated/prisma/enums";
import { CreateContractDto, UpdateContractDto } from "./contract.dto";
import { contractService } from "./contract.service";
import { pdfService } from "../../../infrastructure/pdf/pdf.service";

export const contractController = {
  async createContract(req: Request, res: Response, next: NextFunction) {
    try {
      const data = req.body as CreateContractDto;
      const userId = req.user!.userId;

      const contract = await contractService.createContract(userId, data);

      res.status(201).json(contract);
    } catch (error) {
      next(error);
    }
  },

  async getAllContracts(req: Request, res: Response, next: NextFunction) {
    try {
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 10));
      const search = req.query.search as string | undefined;
      const userId = req.user!.userId;
      const status = req.query.status as ContractStatus | undefined;

      const contract = await contractService.getAllContracts(
        userId,
        page,
        limit,
        search,
        status,
      );

      res.status(200).json(contract);
    } catch (error) {
      next(error);
    }
  },

  async getContractById(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const { id } = req.params as { id: string };

      const contract = await contractService.getContractById(id, userId);
      res.status(200).json(contract);
    } catch (error) {
      next(error);
    }
  },

  async updateContract(req: Request, res: Response, next: NextFunction) {
    try {
      const data = req.body as UpdateContractDto;
      const { id } = req.params as { id: string };
      const userId = req.user!.userId;

      const contract = await contractService.updateContract(id, userId, data);

      res.status(200).json(contract);
    } catch (error) {
      next(error);
    }
  },

  async updateContractStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params as { id: string };
      const userId = req.user!.userId;
      const { status } = req.body as { status: ContractStatus };

      const contract = await contractService.updateContractStatus(
        id,
        userId,
        status,
      );
      res.status(200).json(contract);
    } catch (error) {
      next(error);
    }
  },

  async generatePdf(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params as { id: string };
      const userId = req.user!.userId;

      const contract = await contractService.getContractById(id, userId);
      const buffer = await pdfService.generateContractPdf(contract as any);

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="contract-${contract.contractNumber}.pdf"`,
      );
      res.send(buffer);
    } catch (error) {
      next(error);
    }
  },

  async deleteContract(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params as { id: string };
      const userId = req.user!.userId;

      await contractService.deleteContract(id, userId);
      res.status(200).json({ message: "Contrat supprimé." });
    } catch (error) {
      next(error);
    }
  },
};
