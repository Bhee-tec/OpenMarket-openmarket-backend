import { z } from "zod";

export const reviewValidation = {
  createReview: z.object({
    body: z.object({
      rating: z
        .number()
        .int()
        .min(1, "Rating must be at least 1")
        .max(5, "Rating cannot exceed 5"),

      comment: z
        .string()
        .max(1000, "Review cannot exceed 1000 characters")
        .optional(),
    }),
  }),

  updateReview: z.object({
    body: z.object({
      rating: z
        .number()
        .int()
        .min(1)
        .max(5)
        .optional(),

      comment: z
        .string()
        .max(1000)
        .optional(),
    }).refine(
      (data) => data.rating !== undefined || data.comment !== undefined,
      "Provide a rating or comment to update"
    ),
  }),
};