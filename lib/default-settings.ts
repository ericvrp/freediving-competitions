import { TrainingFeedback, TrainingFeedbackEvent } from "@/types/Training";

export interface SettingsState {
  minimumBreathholdDurationInSecondsBeforeStoring: number;
  minimumTotalBreathholdDurationInSecondsBeforeSaving: number;
  autoPilotDuringTraining: boolean;
  adaptiveRecoveryFactor: number;
  trainingFeedback: Record<TrainingFeedbackEvent, TrainingFeedback>;
}

export interface SettingsStateWithActions extends SettingsState {
  resetToDefaults: () => void;
  set: (newState: SettingsState) => void;
}

export const DEFAULT_SETTINGS: SettingsState = {
  minimumBreathholdDurationInSecondsBeforeStoring: 15,
  minimumTotalBreathholdDurationInSecondsBeforeSaving: 60,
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
};
