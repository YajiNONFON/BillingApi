import { authService } from "../auth.service";
import { authRepository } from "../auth.repository";
import { passwordHasher } from "../domain/password-hasher";
import { tokenGenerator } from "../domain/token-generator";
import {
  ConflictException,
  UnauthorizedException,
} from "../../../shared/errors/http-errors";
import { LoginDto, RegisterDto, ForgotPasswordDto } from "../auth.dto";
import { compare } from "bcryptjs";

// ============================================
// MOCK DATA
// ============================================

const mockRegisterDto: RegisterDto = {
  firstName: "John",
  lastName: "Doe",
  email: "john@example.com",
  country: "CI",
  companyName: "John & Co",
  address: "123 Rue de la Paix",
  city: "Abidjan",
  phone: "+2250101010101",
  logoUrl: undefined,
  password: "Password123",
  confirmPassword: "Password123",
  acceptTerms: true,
};

const mockLoginDto: LoginDto = {
  email: "john@example.com",
  password: "Password123",
};

const mockForgotPasswordDto: ForgotPasswordDto = {
  email: "john@example.com",
};

const mockUser = {
  id: "uuid-123",
  email: "john@example.com",
  firstName: "John",
  lastName: "Doe",
  companyName: "John & Co",
  taxId: null,
  taxIdLabel: null,
  vatNumber: null,
  country: "CI",
  address: "123 Rue de la Paix",
  city: "Abidjan",
  postalCode: null,
  phone: "+2250101010101",
  logoUrl: null,
  passwordHash: "hashed_password",
  acceptTerms: true,
  role: "USER" as const,
  lastLoginAt: null,
  loginCount: 0,
  deletedAt: null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockTokens = {
  accessToken: "mock_access_token",
  refreshToken: "mock_refresh_token",
};

const mockDeletedUser = {
  ...mockUser, // on copie tout mockUser
  deletedAt: new Date(), // mais on ajoute deletedAt
};

const mockResetToken = {
  id: "uuid-789",
  userId: "uuid-123",
  token: "mock_reset_token",
  expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 heure
  usedAt: null,
  createdAt: new Date(),
};

const mockRefreshToken = {
  id: "uuid-456",
  userId: "uuid-123",
  token: "mock_refresh_token",
  expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  revokedAt: null,
  createdAt: new Date(),
};

// ============================================
// TESTS
// ============================================

describe("authService", () => {
  // Reset tous les mocks avant chaque test
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ============================================
  // REGISTER
  // ============================================

  describe("register", () => {
    it("should register a new user successfully", async () => {
      // ARRANGE — on simule les réponses
      jest
        .spyOn(authRepository, "findUserByEmailIncludingDeleted")
        .mockResolvedValue(null);

      jest.spyOn(passwordHasher, "hash").mockResolvedValue("hashed_password");
      jest.spyOn(authRepository, "createUser").mockResolvedValue(mockUser);
      jest
        .spyOn(tokenGenerator, "generateAccessToken")
        .mockReturnValue(mockTokens.accessToken);
      jest
        .spyOn(tokenGenerator, "generateRefreshToken")
        .mockReturnValue(mockTokens.refreshToken);
      jest
        .spyOn(tokenGenerator, "getRefreshTokenExpiry")
        .mockReturnValue(new Date());
      jest
        .spyOn(authRepository, "saveRefreshToken")
        .mockResolvedValue({} as any);
      jest.spyOn(authRepository, "createAuditLog").mockResolvedValue({} as any);

      // ACT — on appelle la fonction
      const result = await authService.register(mockRegisterDto, "127.0.0.1");

      // ASSERT — on vérifie le résultat
      expect(result.user.email).toBe("john@example.com");
      expect(result.user.firstName).toBe("John");
      expect(result.tokens.accessToken).toBe("mock_access_token");
      expect(result.tokens.refreshToken).toBe("mock_refresh_token");

      // Vérifie que les bonnes fonctions ont été appelées
      expect(
        authRepository.findUserByEmailIncludingDeleted,
      ).toHaveBeenCalledWith("john@example.com");
      expect(passwordHasher.hash).toHaveBeenCalledWith("Password123");
      expect(authRepository.createUser).toHaveBeenCalledTimes(1);
    });

    it("should throw ConflictException if email already exists", async () => {
      // ARRANGE — on simule un user déjà existant
      jest
        .spyOn(authRepository, "findUserByEmailIncludingDeleted")
        .mockResolvedValue(mockUser);

      // ACT + ASSERT — on vérifie que l'erreur est lancée
      await expect(
        authService.register(mockRegisterDto, "127.0.0.1"),
      ).rejects.toThrow(ConflictException);

      // Vérifie que createUser n'a PAS été appelé
      expect(authRepository.createUser).not.toHaveBeenCalled();
    });

    it("should throw ConflictException if email belongs to a deleted user", async () => {
      // ARRANGE
      jest
        .spyOn(authRepository, "findUserByEmailIncludingDeleted")
        .mockResolvedValue(mockDeletedUser);

      // ACT + ASSERT
      await expect(
        authService.register(mockRegisterDto, "127.0.0.1"),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe("login", () => {
    it("should login successfully", async () => {
      jest.spyOn(authRepository, "findUserByEmail").mockResolvedValue(mockUser);
      jest.spyOn(passwordHasher, "compare").mockResolvedValue(true);

      jest
        .spyOn(tokenGenerator, "generateAccessToken")
        .mockReturnValue(mockTokens.accessToken);
      jest
        .spyOn(tokenGenerator, "generateRefreshToken")
        .mockReturnValue(mockTokens.refreshToken);
      jest
        .spyOn(tokenGenerator, "getRefreshTokenExpiry")
        .mockReturnValue(new Date());
      jest
        .spyOn(authRepository, "saveRefreshToken")
        .mockResolvedValue({} as any);
      jest.spyOn(authRepository, "markLogin").mockResolvedValue(mockUser);
      jest.spyOn(authRepository, "recordLoginEvent").mockResolvedValue({} as any);
      jest.spyOn(authRepository, "createAuditLog").mockResolvedValue({} as any);

      const result = await authService.login(mockLoginDto, { ipAddress: "127.0.0.1" });

      expect(result.user.email).toBe("john@example.com");
      expect(result.tokens.accessToken).toBe("mock_access_token");
      expect(result.tokens.refreshToken).toBe("mock_refresh_token");
    });
    //user undefined (test 2)

    it("should throw UnauthorizedException if user not found", async () => {
      jest.spyOn(authRepository, "findUserByEmail").mockResolvedValue(null);

      await expect(
        authService.login(mockLoginDto, { ipAddress: "127.0.0.1" }),
      ).rejects.toThrow(UnauthorizedException);

      expect(passwordHasher.compare).not.toHaveBeenCalled();
    });

    //password Wrong (test 3)

    it("should throw UnauthorizedException if password is wrong", async () => {
      jest.spyOn(authRepository, "findUserByEmail").mockResolvedValue(mockUser);
      jest.spyOn(passwordHasher, "compare").mockResolvedValue(false);

      await expect(
        authService.login(mockLoginDto, { ipAddress: "127.0.0.1" }),
      ).rejects.toThrow(UnauthorizedException);

      expect(tokenGenerator.generateAccessToken).not.toHaveBeenCalled();
    });

    //test 4
    it("should throw UnauthorizedException if user is deleted", async () => {
      // ARRANGE
      jest
        .spyOn(authRepository, "findUserByEmail")
        .mockResolvedValue(mockDeletedUser);

      // ACT + ASSERT
      await expect(
        authService.login(mockLoginDto, { ipAddress: "127.0.0.1" }),
      ).rejects.toThrow(UnauthorizedException);

      // Le compare ne doit jamais être appelé
      expect(passwordHasher.compare).not.toHaveBeenCalled();
    });
  });

  describe("me", () => {
    it("should find the user successfully", async () => {
      jest.spyOn(authRepository, "findUserById").mockResolvedValue(mockUser);

      const result = await authService.me("uuid-123");

      expect(result.email).toBe("john@example.com");
      expect(result.firstName).toBe("John");
    });

    it("should throw UnauthorizedException if user not found", async () => {
      jest.spyOn(authRepository, "findUserById").mockResolvedValue(null);

      await expect(authService.me("uuid-123")).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });

  describe("logout", () => {
    it("should revoke refresh token when found", async () => {
      // ARRANGE
      jest
        .spyOn(authRepository, "findRefreshToken")
        .mockResolvedValue(mockRefreshToken);
      jest
        .spyOn(authRepository, "revokeRefreshToken")
        .mockResolvedValue({} as any);

      // ACT
      await authService.logout("mock_refresh_token");

      // ASSERT
      expect(authRepository.revokeRefreshToken).toHaveBeenCalledWith(
        "mock_refresh_token",
      );
    });

    it("should not throw if refresh token not found", async () => {
      jest.spyOn(authRepository, "findRefreshToken").mockResolvedValue(null);

      await expect(
        authService.logout("mock_refresh_token"),
      ).resolves.not.toThrow();

      expect(authRepository.revokeRefreshToken).not.toHaveBeenCalled();
    });
  });

  describe("forgotPassword", () => {
    it("should  call savePasswordResetToken if email is found ", async () => {
      //ARRANGE

      jest.spyOn(authRepository, "findUserByEmail").mockResolvedValue(mockUser);

      jest
        .spyOn(authRepository, "savePasswordResetToken")
        .mockResolvedValue({} as any);

      //ACT et ASSERT
      const result = await authService.forgotPassword(mockForgotPasswordDto);

      expect(authRepository.savePasswordResetToken).toHaveBeenCalledWith(
        "uuid-123",
        expect.any(String),
        expect.any(Date),
      );
    });

    it("should not call savePasswordResetToken if email not found ", async () => {
      jest.spyOn(authRepository, "findUserByEmail").mockResolvedValue(null);
      jest
        .spyOn(authRepository, "savePasswordResetToken")
        .mockResolvedValue({} as any);

      await authService.forgotPassword(mockForgotPasswordDto);

      expect(authRepository.savePasswordResetToken).not.toHaveBeenCalled();
    });
  });

  describe("updateProfile", () => {
    it("should update profile successfully", async () => {
      // ARRANGE
      jest.spyOn(authRepository, "findUserById").mockResolvedValue(mockUser);
      jest.spyOn(authRepository, "updateUser").mockResolvedValue({
        ...mockUser,
        city: "Abidjan",
      });
      jest.spyOn(authRepository, "createAuditLog").mockResolvedValue({} as any);

      // ACT
      const result = await authService.updateProfile(
        "uuid-123",
        { city: "Abidjan" },
        "127.0.0.1",
      );

      // ASSERT
      expect(result.city).toBe("Abidjan");
      expect(authRepository.updateUser).toHaveBeenCalledWith("uuid-123", {
        city: "Abidjan",
      });
    });

    it("should throw UnauthorizedException if user not found", async () => {
      // ARRANGE
      jest.spyOn(authRepository, "findUserById").mockResolvedValue(null);

      // ACT + ASSERT
      await expect(
        authService.updateProfile("uuid-123", { city: "Abidjan" }, "127.0.0.1"),
      ).rejects.toThrow(UnauthorizedException);

      expect(authRepository.updateUser).not.toHaveBeenCalled();
    });
  });

  describe("changePassword", () => {
    it("should change password successfully", async () => {
      // ARRANGE
      jest.spyOn(authRepository, "findUserById").mockResolvedValue(mockUser);
      jest.spyOn(passwordHasher, "compare").mockResolvedValue(true);
      jest
        .spyOn(passwordHasher, "hash")
        .mockResolvedValue("new_hashed_password");
      jest.spyOn(authRepository, "updateUser").mockResolvedValue({} as any);
      jest
        .spyOn(authRepository, "revokeAllUserRefreshTokens")
        .mockResolvedValue({} as any);
      jest.spyOn(authRepository, "createAuditLog").mockResolvedValue({} as any);

      // ACT
      await authService.changePassword(
        "uuid-123",
        {
          currentPassword: "Password123",
          newPassword: "NewPassword123",
          confirmPassword: "NewPassword123",
        },
        "127.0.0.1",
      );

      // ASSERT
      expect(authRepository.updateUser).toHaveBeenCalledWith("uuid-123", {
        passwordHash: "new_hashed_password",
      });
      expect(authRepository.revokeAllUserRefreshTokens).toHaveBeenCalledWith(
        "uuid-123",
      );
    });

    it("should throw UnauthorizedException if user not found", async () => {
      // ARRANGE
      jest.spyOn(authRepository, "findUserById").mockResolvedValue(null);

      // ACT + ASSERT
      await expect(
        authService.changePassword(
          "uuid-123",
          {
            currentPassword: "Password123",
            newPassword: "NewPassword123",
            confirmPassword: "NewPassword123",
          },
          "127.0.0.1",
        ),
      ).rejects.toThrow(UnauthorizedException);
    });

    it("should throw UnauthorizedException if current password is wrong", async () => {
      // ARRANGE
      jest.spyOn(authRepository, "findUserById").mockResolvedValue(mockUser);
      jest.spyOn(passwordHasher, "compare").mockResolvedValue(false);

      // ACT + ASSERT
      await expect(
        authService.changePassword(
          "uuid-123",
          {
            currentPassword: "WrongPassword",
            newPassword: "NewPassword123",
            confirmPassword: "NewPassword123",
          },
          "127.0.0.1",
        ),
      ).rejects.toThrow(UnauthorizedException);

      expect(authRepository.updateUser).not.toHaveBeenCalled();
    });
  });

  describe("resetPassword", () => {
    it("should reset password successfully", async () => {
      // ARRANGE
      jest
        .spyOn(authRepository, "findPasswordResetToken")
        .mockResolvedValue(mockResetToken);
      jest
        .spyOn(passwordHasher, "hash")
        .mockResolvedValue("new_hashed_password");
      jest.spyOn(authRepository, "updateUser").mockResolvedValue({} as any);
      jest
        .spyOn(authRepository, "markResetTokenAsUsed")
        .mockResolvedValue({} as any);
      jest
        .spyOn(authRepository, "revokeAllUserRefreshTokens")
        .mockResolvedValue({} as any);

      // ACT
      await authService.resetPassword({
        token: "mock_reset_token",
        password: "NewPassword123",
        confirmPassword: "NewPassword123",
      });

      // ASSERT
      expect(authRepository.updateUser).toHaveBeenCalledWith("uuid-123", {
        passwordHash: "new_hashed_password",
      });
      expect(authRepository.markResetTokenAsUsed).toHaveBeenCalledWith(
        "mock_reset_token",
      );
      expect(authRepository.revokeAllUserRefreshTokens).toHaveBeenCalledWith(
        "uuid-123",
      );
    });

    it("should throw UnauthorizedException if token not found", async () => {
      // ARRANGE
      jest
        .spyOn(authRepository, "findPasswordResetToken")
        .mockResolvedValue(null);

      // ACT + ASSERT
      await expect(
        authService.resetPassword({
          token: "invalid_token",
          password: "NewPassword123",
          confirmPassword: "NewPassword123",
        }),
      ).rejects.toThrow(UnauthorizedException);

      expect(authRepository.updateUser).not.toHaveBeenCalled();
    });

    it("should throw UnauthorizedException if token is expired", async () => {
      // ARRANGE — token expiré
      jest.spyOn(authRepository, "findPasswordResetToken").mockResolvedValue({
        ...mockResetToken,
        expiresAt: new Date(Date.now() - 1000), // dans le passé
      });

      // ACT + ASSERT
      await expect(
        authService.resetPassword({
          token: "mock_reset_token",
          password: "NewPassword123",
          confirmPassword: "NewPassword123",
        }),
      ).rejects.toThrow(UnauthorizedException);

      expect(authRepository.updateUser).not.toHaveBeenCalled();
    });
  });
});
