import { z } from "zod";

export const authValidation = {
  // ==========================================
  // REGISTER
  // ==========================================

  register: z.object({
    body: z.object({
      firstName: z
        .string()
        .trim()
        .min(2, "First name must contain at least 2 characters.")
        .max(50),

      lastName: z
        .string()
        .trim()
        .min(2, "Last name must contain at least 2 characters.")
        .max(50),

      email: z
        .string()
        .trim()
        .email("Enter a valid email address.")
        .transform((value) => value.toLowerCase()),

      password: z
        .string()
        .min(8, "Password must contain at least 8 characters.")
        .max(128),

      phone: z
        .string()
        .trim()
        .min(7)
        .max(20)
        .optional(),
    }),
  }),

  // ==========================================
  // LOGIN
  // ==========================================

  login: z.object({
    body: z.object({
      email: z
        .string()
        .trim()
        .email("Enter a valid email address.")
        .transform((value) => value.toLowerCase()),

      password: z
        .string()
        .min(1, "Password is required."),
    }),
  }),

  // ==========================================
  // REFRESH TOKEN
  // ==========================================

  refreshToken: z.object({
    body: z.object({
      refreshToken: z
        .string()
        .min(1, "Refresh token is required."),
    }),
  }),

  // ==========================================
  // EMAIL VERIFICATION
  // ==========================================

  verifyEmail: z.object({
    body: z.object({
      token: z
        .string()
        .min(1, "Verification token is required."),
    }),
  }),

  // ==========================================
  // RESEND VERIFICATION
  // ==========================================

  resendVerification: z.object({
    body: z.object({
      email: z
        .string()
        .trim()
        .email("Enter a valid email address.")
        .transform((value) => value.toLowerCase()),
    }),
  }),
};