import { z } from "zod";

import { BreathholdInfoSchema } from "./BreathholdInfo";
import { DEFAULT_SETTINGS } from "@/lib/default-settings";

export const TRAINING_VERSION = 1;

//
export type ActivityFactor = {
  quality: number;
  quantity: number;
  categories: number;
};

//
export type TrainingPhase =
  | "base"
  | "build"
  | "specialization"
  | "competition"
  | "tapering"
  | "recovery";

//
export const TrainingTypeSchema = z.enum([
  "adaptive recovery",
  "minimal recovery",
  "manual",
  // "CO2",
  // "O2",
  // "interval",
]);
export type TrainingType = z.infer<typeof TrainingTypeSchema>;

//
export type TrainingFeedbackEvent =
  | "breathhold-countdown"
  | "breathhold-start"
  | "breathhold-finish"
  | "breathhold-tap"
  | "breathhold-doubletap";

//
export const TrainingFeedbackSchema = z
  .object({
    haptic: z.array(z.number()),
    audio: z.string(),
  })
  .strict();
export type TrainingFeedback = z.infer<typeof TrainingFeedbackSchema>;

//
export const TrainingSchema = z
  .object({
    type: TrainingTypeSchema,
    category: z.string(), // Drywalk/Coach-FRC/Packing/...
    comments: z.string(),
    dataVersion: z.number().min(1),
    data: z.string(),
  })
  .strict();
export type Training = z.infer<typeof TrainingSchema>;

export type TrainingWithMeta = Training & {
  id: string;
  created_at: string;
};

// XXX The following should be renamed because it is shared by multiple types (manual/adaptive recovery/minimal recovery)
export const AdaptiveRecoveryTrainingSchema = z
  .object({
    initialTimerSetting: z
      .number()
      .default(DEFAULT_SETTINGS.initialTimerSetting),
    breathholdInfo: z.array(BreathholdInfoSchema),
  })
  .strict();
export type AdaptiveRecoveryTraining = z.infer<
  typeof AdaptiveRecoveryTrainingSchema
>;
