import { z } from "zod";

export const orderValidation = {
  createOrder: z.object({
    body: z.object({
      addressId: z.string().uuid("Invalid address ID"),
      notes: z.string().max(500).optional(),
      couponCode: z.string().trim().optional(),
    }),
  }),
};