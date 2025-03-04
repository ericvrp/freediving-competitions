import { z } from "zod";

export const BreathholdInfoSchema = z
  .object({
    duration: z.number(),
    comments: z.string(),
    // unused but still in some old training records...
    timestamp: z.string().datetime().optional(),
  })
  .strict();
export type BreathholdInfo = z.infer<typeof BreathholdInfoSchema>;
