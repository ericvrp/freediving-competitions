import { z } from "zod";
import { MeasurementSchema } from "./Measurement";

export const LEGACY_DEFAULT_RECOVERY = 120;

export const BreathholdInfoSchema = z
  .object({
    duration: z.number(),
    comments: z.string(),
    recovery: z.number().default(LEGACY_DEFAULT_RECOVERY),
    measurements: z.array(MeasurementSchema).default([]),

    // unused but still in some old training records...
    timestamp: z.string().datetime().optional(),
  })
  .strict();
export type BreathholdInfo = z.infer<typeof BreathholdInfoSchema>;
