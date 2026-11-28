import { Router } from "express";
import { validate } from "../../shared/middlewares/validation.middleware";
import { CreateClientSchema, UpdateClientSchema } from "./client.dto";
import { clientController } from "./client.controller";
import { authenticate } from "../../shared/middlewares/auth.middleware";

const router = Router();

router.post(
  "/",
  authenticate,
  validate(CreateClientSchema),
  clientController.createClient,
);
router.get("/", authenticate, clientController.getAllclients);
router.get("/:id", authenticate, clientController.getclientById);
router.patch(
  "/:id",
  authenticate,
  validate(UpdateClientSchema),
  clientController.updateClient,
);
router.delete("/:id", authenticate, clientController.deleteClient);

export default router;
