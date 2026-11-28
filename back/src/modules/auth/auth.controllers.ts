import { Request, Response, NextFunction } from "express";
import { authService } from "./auth.service";
import {
  RegisterDto,
  LoginDto,
  ForgotPasswordDto,
  ResetPasswordDto,
  ChangePasswordDto,
  UpdateProfileDto,
} from "./auth.dto";
import { AuthTokens } from "./auth.types";
import { uploadToCloudinary } from "../../infrastructure/cloudinary/upload.service";
import { BadRequestException } from "../../shared/errors/http-errors";
import { env } from "../../shared/config/env";

// ============================================
// COOKIE CONFIG
// ============================================

const REFRESH_TOKEN_COOKIE = "refreshToken";

const cookieOptions = {
  httpOnly: true,
  // SameSite=None exige Secure : on force Secure dès que SameSite=None.
  secure: env.isProduction || env.cookieSameSite === "none",
  sameSite: env.cookieSameSite,
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

// ============================================
// HELPERS
// ============================================

const isMobile = (req: Request): boolean => {
  return req.headers["x-client-type"] === "mobile";
};

const sendTokens = (
  req: Request,
  res: Response,
  tokens: AuthTokens,
  statusCode: number,
  body: object,
): void => {
  if (isMobile(req)) {
    res.status(statusCode).json({
      ...body,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  } else {
    res.cookie(REFRESH_TOKEN_COOKIE, tokens.refreshToken, cookieOptions);
    res.status(statusCode).json({
      ...body,
      accessToken: tokens.accessToken,
    });
  }
};

// ============================================
// CONTROLLER
// ============================================

export const authController = {
  // ============================================
  // REGISTER
  // ============================================

  async register(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const data = req.body as RegisterDto;
      const ipAddress = req.ip;

      const { user, tokens } = await authService.register(data, ipAddress);

      sendTokens(req, res, tokens, 201, { user });
    } catch (error) {
      next(error);
    }
  },

  // ============================================
  // LOGIN
  // ============================================

  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = req.body as LoginDto;

      const { user, tokens } = await authService.login(data, {
        ipAddress: req.ip,
        userAgent: req.get("user-agent"),
      });

      sendTokens(req, res, tokens, 200, { user });
    } catch (error) {
      next(error);
    }
  },

  // ============================================
  // REFRESH TOKEN
  // ============================================

  async refresh(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const refreshToken = isMobile(req)
        ? req.body.refreshToken
        : req.cookies[REFRESH_TOKEN_COOKIE];

      if (!refreshToken) {
        res.status(401).json({ message: "Session introuvable. Veuillez vous reconnecter." });
        return;
      }

      const tokens = await authService.refresh(refreshToken);

      if (isMobile(req)) {
        res.status(200).json({
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
        });
      } else {
        res.cookie(REFRESH_TOKEN_COOKIE, tokens.refreshToken, cookieOptions);
        res.status(200).json({ accessToken: tokens.accessToken });
      }
    } catch (error) {
      next(error);
    }
  },

  // ============================================
  // LOGOUT
  // ============================================

  async logout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const refreshToken = isMobile(req)
        ? req.body?.refreshToken
        : req.cookies?.[REFRESH_TOKEN_COOKIE];

      if (refreshToken) {
        await authService.logout(refreshToken);
      }

      if (!isMobile(req)) {
        res.clearCookie(REFRESH_TOKEN_COOKIE, cookieOptions);
      }

      res.status(200).json({ message: "Déconnexion réussie." });
    } catch (error) {
      next(error);
    }
  },

  // ============================================
  // ME
  // ============================================

  async me(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const user = await authService.me(userId);

      res.status(200).json({ user });
    } catch (error) {
      next(error);
    }
  },

  // ============================================
  // UPDATE PROFILE
  // ============================================

  async updateProfile(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const userId = req.user!.userId;
      const data = req.body as UpdateProfileDto;
      const ipAddress = req.ip;

      const user = await authService.updateProfile(userId, data, ipAddress);

      res.status(200).json({ user });
    } catch (error) {
      next(error);
    }
  },

  // ============================================
  // CHANGE PASSWORD
  // ============================================

  async changePassword(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const userId = req.user!.userId;
      const data = req.body as ChangePasswordDto;
      const ipAddress = req.ip;

      await authService.changePassword(userId, data, ipAddress);

      if (!isMobile(req)) {
        res.clearCookie(REFRESH_TOKEN_COOKIE, cookieOptions);
      }

      res.status(200).json({ message: "Mot de passe modifié avec succès." });
    } catch (error) {
      next(error);
    }
  },

  // ============================================
  // FORGOT PASSWORD
  // ============================================

  async forgotPassword(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const data = req.body as ForgotPasswordDto;

      await authService.forgotPassword(data);

      res.status(200).json({
        message: "Si cet email existe, un lien de réinitialisation a été envoyé.",
      });
    } catch (error) {
      next(error);
    }
  },

  // ============================================
  // RESET PASSWORD
  // ============================================

  async resetPassword(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const data = req.body as ResetPasswordDto;

      await authService.resetPassword(data);

      if (!isMobile(req)) {
        res.clearCookie(REFRESH_TOKEN_COOKIE, cookieOptions);
      }

      res.status(200).json({ message: "Mot de passe réinitialisé avec succès." });
    } catch (error) {
      next(error);
    }
  },

  // ============================================
  // UPLOAD LOGO
  // ============================================

  async getUploadUrl(req: Request, res: Response, next: NextFunction) {
    try {
      const file = req.file;

      if (!file) {
        throw new BadRequestException("Aucun fichier envoyé.");
      }

      const logoUrl = await uploadToCloudinary(
        file.buffer,
        "billing-api/logos",
        `logo-${Date.now()}`,
      );

      res.status(200).json({ logoUrl });
    } catch (error) {
      next(error);
    }
  },

  async uploadLogo(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const file = req.file;

      if (!file) {
        throw new BadRequestException("Aucun fichier envoyé.");
      }

      const logoUrl = await uploadToCloudinary(
        file.buffer,
        "billing-api/logos",
        `logo-${userId}`,
      );

      const user = await authService.updateProfile(userId, { logoUrl });

      res.status(200).json({ user });
    } catch (error) {
      next(error);
    }
  },
};
