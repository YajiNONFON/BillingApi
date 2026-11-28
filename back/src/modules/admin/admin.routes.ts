import { Router } from "express";
import { authenticate } from "../../shared/middlewares/auth.middleware";
import { requireAdmin } from "./admin.middleware";
import { adminController } from "./admin.controller";

const router = Router();

router.use(authenticate, requireAdmin);

router.get("/overview", adminController.overview);
router.get("/users", adminController.users);
router.get("/logins", adminController.logins);
router.patch("/users/:id/active", adminController.setActive);
router.patch("/users/:id/role", adminController.setRole);

export default router;
