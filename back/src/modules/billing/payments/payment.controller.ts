import { NextFunction, Request, Response } from "express";
import { PaymentMethod } from "../../../../generated/prisma/enums";
import { CreatePaymentDto } from "./payment.dto";
import { paymentService } from "./payment.service";

export const paymentController = {
  async createPayment(req: Request, res: Response, next: NextFunction) {
    try {
      const data = req.body as CreatePaymentDto;
      const userId = req.user!.userId;

      const payment = await paymentService.createPayment(userId, data);

      res.status(201).json(payment);
    } catch (error) {
      next(error);
    }
  },

  async getAllPayments(req: Request, res: Response, next: NextFunction) {
    try {
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 10));
      const search = req.query.search as string | undefined;
      const { invoiceId } = req.params as { invoiceId: string };

      const methodFilter = req.query.method as PaymentMethod | undefined;

      const payments = await paymentService.getAllPayment(
        invoiceId,
        page,
        limit,
        search,
        methodFilter,
      );

      res.status(200).json(payments);
    } catch (error) {
      next(error);
    }
  },

  async getPaymentById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id, invoiceId } = req.params as { id: string; invoiceId: string };

      const payment = await paymentService.getPaymentById(id, invoiceId);
      res.status(200).json(payment);
    } catch (error) {
      next(error);
    }
  },

  async deletePayment(req: Request, res: Response, next: NextFunction) {
    try {
      const { id, invoiceId } = req.params as { id: string; invoiceId: string };

      await paymentService.deletePayment(id, invoiceId, req.user!.userId);
      res.status(200).json({ message: "Paiement supprimé." });
    } catch (error) {
      next(error);
    }
  },
};
