import { NextFunction, Request, Response } from "express";
import { CreateInvoiceDto, UpdateInvoiceDto } from "./invoice.dto";
import { invoiceService } from "./invoice.service";
import { InvoiceStatus } from "../../../../generated/prisma/enums";
import { pdfService } from "../../../infrastructure/pdf/pdf.service";

export const invoiceController = {
  async createInvoice(req: Request, res: Response, next: NextFunction) {
    try {
      const data = req.body as CreateInvoiceDto;
      const userId = req.user!.userId;

      const invoice = await invoiceService.createInvoice(userId, data);

      res.status(201).json(invoice);
    } catch (error) {
      next(error);
    }
  },

  async getAllInvoice(req: Request, res: Response, next: NextFunction) {
    try {
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 10));
      const search = req.query.search as string | undefined;
      const userId = req.user!.userId;

      const statusFilter = req.query.status as InvoiceStatus | undefined;

      const invoices = await invoiceService.getAllInvoice(
        userId,
        page,
        limit,
        search,
        statusFilter,
      );

      res.status(200).json(invoices);
    } catch (error) {
      next(error);
    }
  },

  async getInvoiceById(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const { id } = req.params as { id: string };

      const invoice = await invoiceService.getInvoiceById(id, userId);
      res.status(200).json(invoice);
    } catch (error) {
      next(error);
    }
  },

  async updateInvoice(req: Request, res: Response, next: NextFunction) {
    try {
      const data = req.body as UpdateInvoiceDto;
      const { id } = req.params as { id: string };
      const userId = req.user!.userId;

      const invoice = await invoiceService.updateInvoice(id, userId, data);

      res.status(200).json(invoice);
    } catch (error) {
      next(error);
    }
  },

  async updateInvoiceStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params as { id: string };
      const userId = req.user!.userId;
      const { status } = req.body as { status: InvoiceStatus };

      const invoice = await invoiceService.updateInvoiceStatus(
        id,
        userId,
        status,
      );
      res.status(200).json(invoice);
    } catch (error) {
      next(error);
    }
  },

  async generatePdf(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params as { id: string };
      const userId = req.user!.userId;

      const invoice = await invoiceService.getInvoiceById(id, userId);
      const buffer = await pdfService.generateInvoicePdf(invoice as any);

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="invoice-${invoice.invoiceNumber}.pdf"`,
      );
      res.send(buffer);
    } catch (error) {
      next(error);
    }
  },

  async deleteInvoice(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params as { id: string };
      const userId = req.user!.userId;

      await invoiceService.deleteInvoice(id, userId);
      res.status(200).json({ message: "Facture supprimée." });
    } catch (error) {
      next(error);
    }
  },
};
