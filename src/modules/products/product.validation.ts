import { z } from "zod";

export const createProductSchema = z.object({
  body: z.object({
    categoryId: z.string().uuid(),
    name: z.string().min(2).max(150),
    description: z.string().min(10).max(5000),
    price: z.number().positive(),
    comparePrice: z.number().positive().optional(),
    sku: z.string().min(2).max(100).optional(),
    stock: z.number().int().min(0),
    images: z.array(z.string().url()).max(10).optional(),
  }).strict(),
});

export const updateProductSchema = z.object({
  body: z.object({
    categoryId: z.string().uuid().optional(),
    name: z.string().min(2).max(150).optional(),
    description: z.string().min(10).max(5000).optional(),
    price: z.number().positive().optional(),
    comparePrice: z.number().positive().nullable().optional(),
    sku: z.string().min(2).max(100).nullable().optional(),
    stock: z.number().int().min(0).optional(),
    images: z.array(z.string().url()).max(10).optional(),
  }).strict(),
});