import { UserRole, UserStatus } from "@prisma/client";

// ==========================================
// REGISTER
// ==========================================

export interface RegisterInput {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone?: string;
}

// ==========================================
// LOGIN
// ==========================================

export interface LoginInput {
  email: string;
  password: string;
}

// ==========================================
// REFRESH TOKEN
// ==========================================

export interface RefreshTokenInput {
  refreshToken: string;
}

// ==========================================
// EMAIL VERIFICATION
// ==========================================

export interface VerifyEmailInput {
  token: string;
}

// ==========================================
// AUTHENTICATED USER
// ==========================================

export interface AuthenticatedUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  status?: UserStatus;
  isVerified: boolean;
}

// ==========================================
// AUTH TOKENS
// ==========================================

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

// ==========================================
// AUTH RESPONSE
// ==========================================

export interface AuthResponse {
  user: AuthenticatedUser;
  tokens: AuthTokens;
}