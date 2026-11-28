import { User } from "../../../../generated/prisma/client";

import {
  UnauthorizedException,
  ForbiddenException,
} from "../../../shared/errors/http-errors";

export const authPolicy: {
  assertUserNotDeleted(user: User): void;
  assertTermsAccepted(accepted: boolean): void;
  assertPasswordMatch(isMatch: boolean): void;
  assertUserExists(user: User | null): asserts user is User;
  assertResetTokenValid(
    token: { usedAt: Date | null; expiresAt: Date } | null,
  ): void;
  assertRefreshTokenValid(
    token: { revokedAt: Date | null; expiresAt: Date } | null,
  ): void;
} = {
  assertUserNotDeleted(user: User): void {
    if (user.deletedAt !== null) {
      throw new UnauthorizedException("Votre compte a été désactivé.");
    }
  },

  assertTermsAccepted(accepted: boolean): void {
    if (!accepted) {
      throw new ForbiddenException("Vous devez accepter les conditions d'utilisation.");
    }
  },

  assertPasswordMatch(isMatch: boolean): void {
    if (!isMatch) {
      throw new UnauthorizedException("Email ou mot de passe incorrect.");
    }
  },

  assertUserExists(user: User | null): asserts user is User {
    if (!user) {
      throw new UnauthorizedException("Email ou mot de passe incorrect.");
    }
  },

  assertResetTokenValid(
    token: { usedAt: Date | null; expiresAt: Date } | null,
  ): void {
    if (!token) {
      throw new UnauthorizedException("Lien de réinitialisation invalide ou expiré.");
    }
    if (token.usedAt !== null) {
      throw new UnauthorizedException("Ce lien de réinitialisation a déjà été utilisé.");
    }
    if (token.expiresAt < new Date()) {
      throw new UnauthorizedException("Le lien de réinitialisation a expiré.");
    }
  },

  assertRefreshTokenValid(
    token: { revokedAt: Date | null; expiresAt: Date } | null,
  ): void {
    if (!token) {
      throw new UnauthorizedException("Session invalide. Veuillez vous reconnecter.");
    }
    if (token.revokedAt !== null) {
      throw new UnauthorizedException("Session expirée. Veuillez vous reconnecter.");
    }
    if (token.expiresAt < new Date()) {
      throw new UnauthorizedException("Session expirée. Veuillez vous reconnecter.");
    }
  },
};

/*
 * FLOW OVERVIEW — auth-policy.ts
 *
 * This file is the "bouncer" of the auth module.
 * It contains pure business rules — no database calls, no side effects.
 * Each method just checks a condition and throws an error if it fails.
 *
 * - assertUserExists: throws if the user is null (wrong email basically).
 * - assertUserNotDeleted: throws if the account has been deactivated.
 * - assertPasswordMatch: throws if the provided password doesn't match the hash.
 * - assertTermsAccepted: throws if the user didn't accept terms on registration.
 * - assertRefreshTokenValid: checks the token exists, isn't revoked, and isn't expired.
 * - assertResetTokenValid: checks the token exists, hasn't been used, and isn't expired.
 *
 * Keeping these rules here (separate from the service) means the service stays clean
 * and all auth decisions are in one predictable place.
 */
