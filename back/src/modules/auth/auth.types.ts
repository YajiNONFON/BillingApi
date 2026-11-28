export interface SignUpInput {
  firstName: string;
  lastName: string;
  email: string;
  companyName: string;
  country: string;
  address: string;
  city: string;
  phone: string;
  logoUrl: string;
  password: string;
  confirmPassword: string;
  acceptTerms: Boolean;
}

export interface SignInInput {
  email: string;
  password: string;
}

export interface ForgotPasswordInput {
  email: string;
}

export interface ResetPasswordInput {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

// 2
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface JwtPayload {
  userId: string;
  email: string;
}

// 3
export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  companyName: string;
  taxId: string | null;
  taxIdLabel: string | null;
  vatNumber: string | null;
  country: string;
  address: string | null;
  city: string | null;
  postalCode: string | null;
  phone: string | null;
  logoUrl: string | null;
  acceptTerms: boolean;
  role: "USER" | "ADMIN";
  lastLoginAt: Date | null;
  createdAt: Date;
}

export interface AuthResponse {
  user: AuthUser;
  accessToken: string;
}

/**
 * 1- INPUT TYPES
 * 2- TOKEN TYPES
 * 3- RESPONSE TYPES
 */
