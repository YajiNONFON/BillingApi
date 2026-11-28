import { Router } from "express";
import { authenticate } from "../../../shared/middlewares/auth.middleware";
import { validate } from "../../../shared/middlewares/validation.middleware";
import { CreateContractSchema, UpdateContractSchema } from "./contract.dto";
import { contractController } from "./contract.controller";

const router = Router();

router.post(
  "/",
  authenticate,
  validate(CreateContractSchema),
  contractController.createContract,
);
router.get("/", authenticate, contractController.getAllContracts);
router.get("/:id", authenticate, contractController.getContractById);
router.patch(
  "/:id",
  authenticate,
  validate(UpdateContractSchema),
  contractController.updateContract,
);
router.patch(
  "/:id/status",
  authenticate,
  contractController.updateContractStatus,
);
router.get("/:id/pdf", authenticate, contractController.generatePdf);
router.delete("/:id", authenticate, contractController.deleteContract);

export default router;
