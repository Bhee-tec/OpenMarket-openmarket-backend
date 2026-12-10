import { z } from "zod";

export const paymentValidation = {
  initializePayment: z.object({
    body: z.object({
      email: z.string().email().optional(),
    }),
  }),
};