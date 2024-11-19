import { z } from "zod";

export const ErrorResponseSchema = z
  .object({
    error: z.string(),
  })
  .strict();
export type ErrorResponse = z.infer<typeof ErrorResponseSchema>;
