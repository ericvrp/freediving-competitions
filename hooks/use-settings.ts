"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  type TrainingFeedback,
  type TrainingFeedbackEvent,
} from "@/types/Training";

export interface SettingsState {
  minimumBreathholdDurationInSecondsBeforeStoring: number;
  minimumTotalBreathholdDurationInSecondsBeforeSaving: number;
  autoPilotDuringTraining: boolean;
  adaptiveRecoveryFactor: number;
  trainingFeedback: Record<TrainingFeedbackEvent, TrainingFeedback>;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      minimumBreathholdDurationInSecondsBeforeStoring: 15,
      minimumTotalBreathholdDurationInSecondsBeforeSaving: 1 * 60,
      autoPilotDuringTraining: true,
      adaptiveRecoveryFactor: 1.0,
      trainingFeedback: {
        "breathhold-start": {
          haptic: [1000],
          samplePath: "/audio/breathhold-start.mp3",
        },
        "breathhold-finish": {
          haptic: [50],
          samplePath: "/audio/breathhold-finish.mp3",
        },
      },
    }),
    {
      name: "freedivingcompetitions-settings", // unique name for localStorage
    }
  )
);
