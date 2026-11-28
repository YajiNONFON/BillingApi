import { ConflictException } from "../../shared/errors/http-errors";
import {
  ChangePasswordDto,
  ForgotPasswordDto,
  LoginDto,
  RegisterDto,
  ResetPasswordDto,
  UpdateProfileDto,
} from "./auth.dto";
import { authRepository } from "./auth.repository";
import { AuthTokens, AuthUser } from "./auth.types";
import { authPolicy } from "./domain/auth-policy";
import { passwordHasher } from "./domain/password-hasher";
import { tokenGenerator } from "./domain/token-generator";
import crypto from "crypto";
import { env } from "../../shared/config/env";
import { logger } from "../../infrastructure/logger/logger";

export interface RequestMeta {
  ipAddress?: string;
  userAgent?: string;
}

const toAuthUser = (user: any): AuthUser => ({
  id: user.id,
  email: user.email,
  firstName: user.firstName,
  lastName: user.lastName,
  companyName: user.companyName,
  taxId: user.taxId,
  taxIdLabel: user.taxIdLabel,
  vatNumber: user.vatNumber,
  country: user.country,
  address: user.address,
  city: user.city,
  postalCode: user.postalCode,
  phone: user.phone,
  logoUrl: user.logoUrl,
  acceptTerms: user.acceptTerms,
  role: user.role,
  lastLoginAt: user.lastLoginAt ?? null,
  createdAt: user.createdAt,
});

/** Les emails listés dans ADMIN_EMAILS deviennent administrateurs automatiquement. */
const syncAdminRole = async (user: any) => {
  if (user.role !== "ADMIN" && env.adminEmails.includes(user.email.toLowerCase())) {
    return authRepository.promoteToAdmin(user.id);
  }
  return user;
};

/** Ne doit jamais faire échouer une connexion : on journalise et on continue. */
const safeRecordLogin = async (
  event: Parameters<typeof authRepository.recordLoginEvent>[0],
): Promise<void> => {
  try {
    await authRepository.recordLoginEvent(event);
  } catch (error) {
    logger.warn("Impossible d'enregistrer l'événement de connexion", error);
  }
};

const generateTokens = async (
  userId: string,
  email: string,
): Promise<AuthTokens> => {
  const accessToken = tokenGenerator.generateAccessToken({ userId, email });
  const refreshToken = tokenGenerator.generateRefreshToken();
  const expiresAt = tokenGenerator.getRefreshTokenExpiry();

  await authRepository.saveRefreshToken(userId, refreshToken, expiresAt);

  return { accessToken, refreshToken };
};

export const authService = {
  async register(
    data: RegisterDto,
    ipAddress?: string,
  ): Promise<{ user: AuthUser; tokens: AuthTokens }> {
    const existing = await authRepository.findUserByEmailIncludingDeleted(
      data.email,
    );
    if (existing) {
      throw new ConflictException("Un compte existe déjà avec cet email.");
    }

    const passwordHash = await passwordHasher.hash(data.password);

    const created = await authRepository.createUser({
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      country: data.country,
      companyName: data.companyName,
      address: data.address,
      city: data.city,
      phone: data.phone,
      logoUrl: data.logoUrl,
      passwordHash,
      acceptTerms: true,
    });

    const user = await syncAdminRole(created);
    await authRepository.markLogin(user.id);

    const tokens = await generateTokens(user.id, user.email);

    await authRepository.createAuditLog({
      userId: user.id,
      action: "CREATED",
      entityType: "USER",
      entityId: user.id,
      ipAddress,
      newData: { email: user.email },
    });

    return { user: toAuthUser(user), tokens };
  },

  async login(
    data: LoginDto,
    meta: RequestMeta = {},
  ): Promise<{ user: AuthUser; tokens: AuthTokens }> {
    const base = { email: data.email, ...meta };
    const found = await authRepository.findUserByEmail(data.email);

    if (!found) {
      await safeRecordLogin({ ...base, success: false, failureReason: "UNKNOWN_EMAIL" });
    }
    authPolicy.assertUserExists(found);

    if (found.deletedAt !== null) {
      await safeRecordLogin({ ...base, userId: found.id, success: false, failureReason: "DEACTIVATED" });
    }
    authPolicy.assertUserNotDeleted(found);

    const isMatch = await passwordHasher.compare(
      data.password,
      found.passwordHash,
    );
    if (!isMatch) {
      await safeRecordLogin({ ...base, userId: found.id, success: false, failureReason: "WRONG_PASSWORD" });
    }
    authPolicy.assertPasswordMatch(isMatch);

    const user = await syncAdminRole(found);
    const updated = await authRepository.markLogin(user.id);
    const tokens = await generateTokens(user.id, user.email);

    await safeRecordLogin({ ...base, userId: user.id, success: true });

    return { user: toAuthUser(updated), tokens };
  },

  async refresh(refreshToken: string): Promise<AuthTokens> {
    const stored = await authRepository.findRefreshToken(refreshToken);

    authPolicy.assertRefreshTokenValid(stored);

    const user = await authRepository.findUserById(stored!.userId);
    authPolicy.assertUserExists(user);
    authPolicy.assertUserNotDeleted(user);

    await authRepository.revokeRefreshToken(refreshToken);

    const tokens = await generateTokens(user.id, user.email);

    return tokens;
  },

  async logout(refreshToken: string): Promise<void> {
    const stored = await authRepository.findRefreshToken(refreshToken);
    if (stored && !stored.revokedAt) {
      await authRepository.revokeRefreshToken(refreshToken);
    }
  },

  async me(userId: string): Promise<AuthUser> {
    const user = await authRepository.findUserById(userId);
    authPolicy.assertUserExists(user);
    authPolicy.assertUserNotDeleted(user);
    return toAuthUser(user);
  },

  async updateProfile(
    userId: string,
    data: UpdateProfileDto,
    ipAddress?: string,
  ): Promise<AuthUser> {
    const user = await authRepository.findUserById(userId);
    authPolicy.assertUserExists(user);
    authPolicy.assertUserNotDeleted(user);

    const updated = await authRepository.updateUser(userId, data);

    await authRepository.createAuditLog({
      userId,
      action: "UPDATED",
      entityType: "USER",
      entityId: userId,
      ipAddress,
      oldData: { ...user },
      newData: { ...updated },
    });

    return toAuthUser(updated);
  },

  async changePassword(
    userId: string,
    data: ChangePasswordDto,
    ipAddress?: string,
  ): Promise<void> {
    const user = await authRepository.findUserById(userId);
    authPolicy.assertUserExists(user);
    authPolicy.assertUserNotDeleted(user);

    const isMatch = await passwordHasher.compare(
      data.currentPassword,
      user.passwordHash,
    );
    authPolicy.assertPasswordMatch(isMatch);

    const passwordHash = await passwordHasher.hash(data.newPassword);

    await authRepository.updateUser(userId, { passwordHash });

    await authRepository.revokeAllUserRefreshTokens(userId);

    await authRepository.createAuditLog({
      userId,
      action: "UPDATED",
      entityType: "USER",
      entityId: userId,
      ipAddress,
      newData: { passwordChanged: true },
    });
  },

  async forgotPassword(data: ForgotPasswordDto): Promise<void> {
    const user = await authRepository.findUserByEmail(data.email);

    if (!user || user.deletedAt) return;

    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60); // 1 heure

    await authRepository.savePasswordResetToken(user.id, token, expiresAt);

    // await emailService.sendPasswordReset(user.email, token);
    // Pas encore d'envoi d'email : en développement seulement, on affiche le lien.
    if (!env.isProduction) {
      logger.info(`[DEV] Jeton de réinitialisation pour ${user.email} : ${token}`);
    }
  },

  async resetPassword(data: ResetPasswordDto): Promise<void> {
    const resetToken = await authRepository.findPasswordResetToken(data.token);
    authPolicy.assertResetTokenValid(resetToken);

    const passwordHash = await passwordHasher.hash(data.password);

    await authRepository.updateUser(resetToken!.userId, { passwordHash });

    await authRepository.markResetTokenAsUsed(data.token);

    await authRepository.revokeAllUserRefreshTokens(resetToken!.userId);
  },
};

/*
 * FLOW OVERVIEW — auth.service.ts
 *
 * This is the brain of the auth module. It handles every auth-related action
 * a user can perform, and it coordinates between the repository (database),
 * the policy (business rules), and the domain helpers (hashing, tokens).
 *
 * - register: checks if email is taken (even deleted accounts), hashes the password,
 *   creates the user, generates tokens, and logs the event.
 *
 * - login: finds the user, runs policy checks (exists? deleted? password correct?),
 *   then returns fresh tokens.
 *
 * - refresh: validates the refresh token, kills it, and issues a brand new pair.
 *   This is called "token rotation" — old token dies, new one is born. Prevents reuse.
 *
 * - logout: simply revokes the refresh token if it's still active.
 *
 * - me: returns the clean profile of the currently logged-in user.
 *
 * - updateProfile: updates user info and saves a before/after snapshot in the audit log.
 *
 * - changePassword: verifies the current password first, then updates it and logs
 *   everyone out on all devices by revoking all refresh tokens.
 *
 * - forgotPassword: generates a short-lived reset token (1h). Deliberately never
 *   reveals whether the email exists — silent exit if not found (security best practice).
 *
 * - resetPassword: validates the reset token, updates the password, burns the token
 *   so it can't be reused, and logs out all active sessions.
 */
