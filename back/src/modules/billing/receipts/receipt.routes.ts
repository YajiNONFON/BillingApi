import { Router } from "express";
import { authenticate } from "../../../shared/middlewares/auth.middleware";
import { receiptController } from "./receipt.controller";

const router = Router();

router.get("/", authenticate, receiptController.getAllReceipts);
router.get("/:id", authenticate, receiptController.getReceiptById);
router.get("/:id/pdf", authenticate, receiptController.generatePdf);
export default router;
