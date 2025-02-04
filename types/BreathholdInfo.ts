import { z } from "zod";

export const BreathholdInfoSchema = z
  .object({
    duration: z.number(),
    // timestamp: z.string().datetime(),
    comments: z.string(),
  })
  .strict();
export type BreathholdInfo = z.infer<typeof BreathholdInfoSchema>;
