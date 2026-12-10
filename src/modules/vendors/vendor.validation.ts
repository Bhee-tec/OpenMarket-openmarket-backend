import { z } from "zod";

export const vendorApplicationSchema = z.object({
  body: z.object({
    businessName: z.string().min(2).max(100),
    description: z.string().max(2000).optional(),
    email: z.string().email(),
    phone: z.string().min(7).max(20),
    address: z.string().max(500).optional(),
  }).strict(),
});

export const updateVendorSchema = z.object({
  body: z.object({
    businessName: z.string().min(2).max(100).optional(),
    description: z.string().max(2000).optional(),
    logo: z.string().url().nullable().optional(),
    banner: z.string().url().nullable().optional(),
    email: z.string().email().optional(),
    phone: z.string().min(7).max(20).optional(),
    address: z.string().max(500).optional(),
  }).strict(),
});