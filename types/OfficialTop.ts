import { z } from "zod";

export const OfficialTopSchema = z
  .object({
    timestamp: z.string().datetime(),
    name: z.string(),
  })
  .strict();

export type OfficialTop = z.infer<typeof OfficialTopSchema>;
