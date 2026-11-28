// src/modules/auth/auth.repository.ts

import { prisma } from "../../infrastructure/database/prisma";
import { RegisterDto } from "./auth.dto";

export const authRepository = {
  // ============================================
  // USER
  // ============================================

  async findUserByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email, deletedAt: null },
    });
  },

  async findUserByEmailIncludingDeleted(email: string) {
    return prisma.user.findUnique({
      where: { email },
    });
  },

  async findUserById(id: string) {
    return prisma.user.findUnique({
      where: { id, deletedAt: null },
    });
  },

  async createUser(
    data: Omit<RegisterDto, "confirmPassword" | "acceptTerms" | "password"> & {
      passwordHash: string;
      acceptTerms: boolean;
    },
  ) {
    return prisma.user.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        country: data.country,
        passwordHash: data.passwordHash,
        acceptTerms: data.acceptTerms,
        companyName: data.companyName,
        ...(data.address && { address: data.address }),
        ...(data.city && { city: data.city }),
        ...(data.phone && { phone: data.phone }),
        ...(data.logoUrl && { logoUrl: data.logoUrl }),
      },
    });
  },

  async updateUser(
    id: string,
    data: Partial<{
      firstName: string;
      lastName: string;
      companyName: string;
      taxId: string;
      taxIdLabel: string;
      vatNumber: string;
      address: string;
      city: string;
      postalCode: string;
      country: string;
      phone: string;
      logoUrl: string;
      passwordHash: string;
    }>,
  ) {
    return prisma.user.update({
      where: { id },
      data,
    });
  },

  async markLogin(userId: string) {
    return prisma.user.update({
      where: { id: userId },
      data: { lastLoginAt: new Date(), loginCount: { increment: 1 } },
    });
  },

  async promoteToAdmin(userId: string) {
    return prisma.user.update({
      where: { id: userId },
      data: { role: "ADMIN" },
    });
  },

  async recordLoginEvent(data: {
    userId?: string;
    email: string;
    success: boolean;
    failureReason?: string;
    ipAddress?: string;
    userAgent?: string;
  }) {
    return prisma.loginEvent.create({
      data: {
        userId: data.userId,
        email: data.email.slice(0, 254),
        success: data.success,
        failureReason: data.failureReason,
        ipAddress: data.ipAddress,
        userAgent: data.userAgent?.slice(0, 300),
      },
    });
  },

  // ============================================
  // REFRESH TOKEN
  // ============================================

  async saveRefreshToken(userId: string, token: string, expiresAt: Date) {
    return prisma.refreshToken.create({
      data: { userId, token, expiresAt },
    });
  },

  async findRefreshToken(token: string) {
    return prisma.refreshToken.findUnique({
      where: { token },
    });
  },

  async revokeRefreshToken(token: string) {
    return prisma.refreshToken.update({
      where: { token },
      data: { revokedAt: new Date() },
    });
  },

  async revokeAllUserRefreshTokens(userId: string) {
    return prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  },

  // ============================================
  // PASSWORD RESET TOKEN
  // ============================================

  async savePasswordResetToken(userId: string, token: string, expiresAt: Date) {
    return prisma.passwordResetToken.create({
      data: { userId, token, expiresAt },
    });
  },

  async findPasswordResetToken(token: string) {
    return prisma.passwordResetToken.findUnique({
      where: { token },
    });
  },

  async markResetTokenAsUsed(token: string) {
    return prisma.passwordResetToken.update({
      where: { token },
      data: { usedAt: new Date() },
    });
  },

  // ============================================
  // AUDIT LOG
  // ============================================

  async createAuditLog(data: {
    userId: string;
    action: "CREATED" | "UPDATED" | "DELETED";
    entityType: "USER";
    entityId: string;
    ipAddress?: string;
    oldData?: object;
    newData?: object;
  }) {
    return prisma.auditLog.create({ data });
  },
};

/*
 * FLOW OVERVIEW — auth.repository.ts
 *
 * This is the only file in the auth module that talks directly to the database.
 * Everything goes through Prisma. The service layer calls these methods
 * without needing to know anything about how the data is stored.
 *
 * Three groups of operations:
 *
 * USER — find by email (with or without deleted accounts), find by ID, create, update.
 *   Note: soft-deleted users are filtered out by default (deletedAt: null),
 *   except in findUserByEmailIncludingDeleted which is used during registration
 *   to block re-registration on a previously used email.
 *
 * REFRESH TOKEN — save a new token, look one up, revoke a single token,
 *   or revoke ALL tokens for a user (used when password changes).
 *
 * PASSWORD RESET TOKEN — save a token with an expiry, look it up, mark it as used.
 *
 * AUDIT LOG — records any CREATE/UPDATE/DELETE action on a user,
 *   with optional before/after data snapshots and the IP address.
 */
