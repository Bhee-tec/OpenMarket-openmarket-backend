import { z } from "zod";

export const createCategorySchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100),
    description: z.string().max(1000).optional(),
    image: z.string().url().optional(),
  }).strict(),
});

export const updateCategorySchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100).optional(),
    description: z.string().max(1000).optional(),
    image: z.string().url().nullable().optional(),
    isActive: z.boolean().optional(),
  }).strict(),
});