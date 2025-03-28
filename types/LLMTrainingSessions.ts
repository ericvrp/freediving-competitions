import { z } from "zod";
import { TrainingTypeSchema } from "@/types/Training";

//
export const LLMTrainingBreathholdSchema = z
  .object({
    duration: z.number(),
    recovery: z.number(),
    comments: z.string(),
    // optional summary of oximeter measurements
    oximeter: z
      .object({
        lowestSpo2: z.number().optional(),
        lowestHr: z.number().optional(),
        lowestPi: z.number().optional(),
      })
      .optional(),
  })
  .strict();
export type LLMTrainingBreathhold = z.infer<typeof LLMTrainingBreathholdSchema>;

//
export const LLMTrainingSessionSchema = z
  .object({
    created_at: z.string(),
    type: TrainingTypeSchema,
    category: z.string(), // Drywalk/Coach-FRC/Packing/...
    comments: z.string(),
    breathholdStatistics: z.object({
      count: z.number(),
      totalBreathholdDuration: z.number(),
      totalHighQualityBreathholdDuration: z.number(),
      minimum: z.number(),
      average: z.number(),
      maximum: z.number(),
    }),
    breathholds: z.array(LLMTrainingBreathholdSchema),
  })
  .strict();
export type LLMTrainingSession = z.infer<typeof LLMTrainingSessionSchema>;

//
export const LLMTrainingSessionsSchema = z
  .object({
    trainingSessionsStatistics: z.object({
      count: z.number(),
    }),
    trainingSessions: z.array(LLMTrainingSessionSchema),
  })
  .strict();
export type LLMTrainingSessions = z.infer<typeof LLMTrainingSessionsSchema>;

//
