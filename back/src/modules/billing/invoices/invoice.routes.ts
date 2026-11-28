import { Router } from "express";
import { authenticate } from "../../../shared/middlewares/auth.middleware";
import { validate } from "../../../shared/middlewares/validation.middleware";
import { invoiceController } from "./invoice.controller";
import { CreateInvoiceSchema, UpdateInvoiceSchema } from "./invoice.dto";
import paymentRouter from "../payments/payment.routes";

const router = Router();

router.post(
  "/",
  authenticate,
  validate(CreateInvoiceSchema),
  invoiceController.createInvoice,
);
router.get("/", authenticate, invoiceController.getAllInvoice);
router.get("/:id", authenticate, invoiceController.getInvoiceById);
router.patch(
  "/:id",
  authenticate,
  validate(UpdateInvoiceSchema),
  invoiceController.updateInvoice,
);
router.patch(
  "/:id/status",
  authenticate,
  invoiceController.updateInvoiceStatus,
);
router.get("/:id/pdf", authenticate, invoiceController.generatePdf);
router.delete("/:id", authenticate, invoiceController.deleteInvoice);

router.use("/:invoiceId/payments", paymentRouter);

export default router;
