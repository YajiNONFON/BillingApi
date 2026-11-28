import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";
import { QuoteResponse } from "../../modules/sales/quotes/quote.types";
import { quoteTemplate } from "./templates/quote.template";
import { ContractResponse } from "../../modules/sales/contracts/contract.types";
import { contractTemplate } from "./templates/contract.template";
import { InvoiceResponse } from "../../modules/billing/invoices/invoice.types";
import { invoiceTemplate } from "./templates/invoice.template";
import { ReceiptResponse } from "../../modules/billing/receipts/receipt.types";
import { receiptTemplate } from "./templates/receipt.template";

export const pdfService = {
  async generatePdf(html: string): Promise<Buffer> {
    const browser = await puppeteer.launch({
      args: chromium.args,
      executablePath: await chromium.executablePath(),
      headless: true,
    });

    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });

    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: {
        top: "20mm",
        bottom: "20mm",
        left: "15mm",
        right: "15mm",
      },
    });

    await browser.close();
    return Buffer.from(pdf);
  },

  async generateQuotePdf(quote: QuoteResponse): Promise<Buffer> {
    const html = quoteTemplate(quote);
    return this.generatePdf(html);
  },

  async generateContractPdf(contract: ContractResponse): Promise<Buffer> {
    const html = contractTemplate(contract);
    return this.generatePdf(html);
  },

  async generateInvoicePdf(invoice: InvoiceResponse): Promise<Buffer> {
    const html = invoiceTemplate(invoice);
    return this.generatePdf(html);
  },

  async generateReceiptPdf(receipt: ReceiptResponse): Promise<Buffer> {
    const html = receiptTemplate(receipt);
    return this.generatePdf(html);
  },
};

/*
 * FLOW OVERVIEW — pdf.service.ts
 *
 * Handles all PDF generation in the app using Puppeteer + Chromium.
 *
 * - generatePdf: the core method. Spins up a headless Chromium browser,
 *   loads the HTML string into a blank page, waits for everything to render
 *   (networkidle0 = no pending network requests), then prints it to PDF in A4
 *   with standard margins. Closes the browser when done and returns a Buffer.
 *   Uses @sparticuz/chromium which is a lightweight Chromium build made
 *   for serverless environments (Lambda, Railway, Render, etc.).
 *
 * - generateQuotePdf / generateContractPdf / generateInvoicePdf / generateReceiptPdf:
 *   thin wrappers — each one takes the relevant data object, passes it through
 *   its HTML template to get a rendered string, then hands that string to generatePdf.
 *
 * The templates (quote.template, invoice.template, etc.) are responsible for
 * the visual output. This service only cares about turning HTML into a PDF buffer.
 */
