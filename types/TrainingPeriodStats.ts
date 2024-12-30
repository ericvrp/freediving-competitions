import { z } from "zod";

export const TrainingPeriodStatsSchema = z
  .object({
    nSessions: z.number(),
    nSessionTypes: z.number(),
    totalTrainingDuration: z.number(),
    totalBreathholdDuration: z.number(),
    totalHighQualityBreathholdDuration: z.number(),
    nBreathholds: z.number(),
    // time >= 80% (60%?) of best breathhold within a session?
  })
  .strict();
export type TrainingPeriodStats = z.infer<typeof TrainingPeriodStatsSchema>;
