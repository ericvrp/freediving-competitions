import { z } from "zod";
import { OximeterSampleSchema } from "./Oximeter";
import { DEFAULT_SETTINGS } from "@/lib/default-settings";

export const BreathholdInfoSchema = z
  .object({
    duration: z.number(),
    comments: z.string(),
    recovery: z.number().default(DEFAULT_SETTINGS.minimalRecoveryDuration),
    samples: z.array(OximeterSampleSchema).default([]),

    // unused but still in some old training records...
    timestamp: z.string().datetime().optional(),
  })
  .strict();
export type BreathholdInfo = z.infer<typeof BreathholdInfoSchema>;
