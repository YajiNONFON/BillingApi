import { Router } from "express";
import { authenticate } from "../../../shared/middlewares/auth.middleware";
import { validate } from "../../../shared/middlewares/validation.middleware";
import { paymentController } from "./payment.controller";
import { CreatePaymentSchema } from "./payment.dto";

const router = Router({ mergeParams: true });
router.post(
  "/",
  authenticate,
  validate(CreatePaymentSchema),
  paymentController.createPayment,
);
router.get("/", authenticate, paymentController.getAllPayments);
router.get("/:id", authenticate, paymentController.getPaymentById);

router.delete("/:id", authenticate, paymentController.deletePayment);

export default router;
