import { z } from "zod";

export const TrainingPeriodStatsSchema = z
  .object({
    nSessions: z.number(),
    nCategories: z.number(),
    // totalTrainingDuration: z.number(),
    totalBreathholdDuration: z.number(),
    totalHighQualityBreathholdDuration: z.number(),
    nBreathholds: z.number(),
  })
  .strict();
export type TrainingPeriodStats = z.infer<typeof TrainingPeriodStatsSchema>;
