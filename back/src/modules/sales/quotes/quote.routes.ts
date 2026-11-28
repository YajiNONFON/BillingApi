import { Router } from "express";
import { authenticate } from "../../../shared/middlewares/auth.middleware";
import { validate } from "../../../shared/middlewares/validation.middleware";
import { CreateQuoteSchema, UpdateQuoteSchema } from "./quote.dto";
import { quoteController } from "./quote.controller";

const router = Router();

router.post(
  "/",
  authenticate,
  validate(CreateQuoteSchema),
  quoteController.createQuote,
);
router.get("/", authenticate, quoteController.getAllQuotes);
router.get("/:id", authenticate, quoteController.getQuoteById);
router.patch(
  "/:id",
  authenticate,
  validate(UpdateQuoteSchema),
  quoteController.updateQuote,
);
router.get("/:id/pdf", authenticate, quoteController.generatePdf);
router.patch("/:id/status", authenticate, quoteController.updateQuoteStatus);
router.delete("/:id", authenticate, quoteController.deleteQuote);

export default router;
