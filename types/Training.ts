import { z } from "zod";

import { BreathholdInfoSchema } from "./BreathholdInfo";

export const TrainingTypeSchema = z.enum(["couch"]);
export type TrainingType = z.infer<typeof TrainingTypeSchema>;

export const TrainingSchema = z
  .object({
    type: TrainingTypeSchema,
    version: z.number().min(1),
    data: z.string(),
  })
  .strict();
export type Training = z.infer<typeof TrainingSchema>;

//
export const CoachTrainingSchema = z
  .object({
    type: TrainingTypeSchema,
    version: z.number().min(1),
    comments: z.string(),
    breathholdInfo: z.array(BreathholdInfoSchema),
  })
  .strict();
export type CoachTraining = z.infer<typeof CoachTrainingSchema>;
