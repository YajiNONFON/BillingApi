import { NextFunction, Request, Response } from "express";
import { receiptService } from "./receipt.service";
import { pdfService } from "../../../infrastructure/pdf/pdf.service";

export const receiptController = {
  async getAllReceipts(req: Request, res: Response, next: NextFunction) {
    try {
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 10));
      const search = req.query.search as string | undefined;
      const userId = req.user!.userId;

      const receipts = await receiptService.getAllReceipts(
        userId,
        page,
        limit,
        search,
      );

      res.status(200).json(receipts);
    } catch (error) {
      next(error);
    }
  },

  async getReceiptById(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const { id } = req.params as { id: string };

      const receipt = await receiptService.getReceiptById(id, userId);
      res.status(200).json(receipt);
    } catch (error) {
      next(error);
    }
  },

  async generatePdf(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params as { id: string };
      const userId = req.user!.userId;

      const receipt = await receiptService.getReceiptById(id, userId);
      const buffer = await pdfService.generateReceiptPdf(receipt as any);

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="receipt-${receipt.receiptNumber}.pdf"`,
      );
      res.send(buffer);
    } catch (error) {
      next(error);
    }
  },
};
