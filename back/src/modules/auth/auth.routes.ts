import { Router } from "express";
import { authenticate } from "../../shared/middlewares/auth.middleware";
import { validate } from "../../shared/middlewares/validation.middleware";
import {
  RegisterSchema,
  LoginSchema,
  ForgotPasswordSchema,
  ResetPasswordSchema,
  ChangePasswordSchema,
  UpdateProfileSchema,
} from "./auth.dto";
import { authController } from "./auth.controllers";
import { upload } from "../../shared/middlewares/upload.middleware";
import { authLimiter } from "../../shared/middlewares/rate-limit.middleware";

const router = Router();

// ============================================
// PUBLIC ROUTES
// ============================================

router.post("/register", authLimiter, validate(RegisterSchema), authController.register);
router.post("/login", authLimiter, validate(LoginSchema), authController.login);
router.post("/refresh", authController.refresh);
router.post(
  "/forgot-password",
  authLimiter,
  validate(ForgotPasswordSchema),
  authController.forgotPassword,
);
router.post(
  "/reset-password",
  validate(ResetPasswordSchema),
  authController.resetPassword,
);

// Téléversement du logo avant inscription : limité en débit (anti-abus).
router.post(
  "/upload-logo",
  authLimiter,
  upload.single("logo"),
  authController.getUploadUrl,
);

router.post(
  "/me/logo",
  authenticate,
  upload.single("logo"),
  authController.uploadLogo,
);

// ============================================
// PROTECTED ROUTES
// ============================================

router.get("/me", authenticate, authController.me);
router.patch(
  "/me",
  authenticate,
  validate(UpdateProfileSchema),
  authController.updateProfile,
);
router.patch(
  "/me/password",
  authenticate,
  validate(ChangePasswordSchema),
  authController.changePassword,
);
// Pas d'authenticate : se déconnecter doit marcher même si le jeton a expiré.
router.post("/logout", authController.logout);

export default router;
