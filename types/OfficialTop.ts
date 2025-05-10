import { z } from "zod";

export const OfficialTopSchema = z
  .object({
    timestamp: z.string().datetime(),
    name: z.string(),
    timeOffsetMinutesSinceCreation: z.number(),
    zone: z.number(), // Made non-optional
    followingBreakText: z.string().optional(),
  })
  .strict();

export type OfficialTop = z.infer<typeof OfficialTopSchema>;
