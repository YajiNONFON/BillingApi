import { NextFunction, Request, Response } from "express";
import { CreateQuoteDto, UpdateQuoteDto } from "./quote.dto";
import { quoteService } from "./quote.service";
import { QuoteStatus } from "../../../../generated/prisma/enums";
import { pdfService } from "../../../infrastructure/pdf/pdf.service";

export const quoteController = {
  async createQuote(req: Request, res: Response, next: NextFunction) {
    try {
      const data = req.body as CreateQuoteDto;
      const userId = req.user!.userId;

      const quote = await quoteService.createQuote(userId, data);

      res.status(201).json(quote);
    } catch (error) {
      next(error);
    }
  },

  async getAllQuotes(req: Request, res: Response, next: NextFunction) {
    try {
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 10));
      const search = req.query.search as string | undefined;
      const userId = req.user!.userId;

      const statusFilter = req.query.status as QuoteStatus | undefined;

      const quotes = await quoteService.getAllQuotes(
        userId,
        page,
        limit,
        search,
        statusFilter,
      );

      res.status(200).json(quotes);
    } catch (error) {
      next(error);
    }
  },

  async getQuoteById(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const { id } = req.params as { id: string };

      const quote = await quoteService.getQuoteById(id, userId);
      res.status(200).json(quote);
    } catch (error) {
      next(error);
    }
  },

  async updateQuote(req: Request, res: Response, next: NextFunction) {
    try {
      const data = req.body as UpdateQuoteDto;
      const { id } = req.params as { id: string };
      const userId = req.user!.userId;

      const quote = await quoteService.updateQuote(id, userId, data);

      res.status(200).json(quote);
    } catch (error) {
      next(error);
    }
  },

  async updateQuoteStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params as { id: string };
      const userId = req.user!.userId;
      const { status } = req.body as { status: QuoteStatus };

      const quote = await quoteService.updateQuoteStatus(id, userId, status);
      res.status(200).json(quote);
    } catch (error) {
      next(error);
    }
  },

  async generatePdf(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params as { id: string };
      const userId = req.user!.userId;

      const quote = await quoteService.getQuoteById(id, userId);
      const buffer = await pdfService.generateQuotePdf(quote as any);

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="quote-${quote.quoteNumber}.pdf"`,
      );
      res.send(buffer);
    } catch (error) {
      next(error);
    }
  },

  async deleteQuote(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params as { id: string };
      const userId = req.user!.userId;

      await quoteService.deleteQuote(id, userId);
      res.status(200).json({ message: "Devis supprimé." });
    } catch (error) {
      next(error);
    }
  },
};
