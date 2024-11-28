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
    "breathhold-countdown": {
      haptic: [100],
      audio: "/audio/breathhold-countdown.mp3",
    },
    "breathhold-finish": {
      haptic: [25],
      audio: "/audio/breathhold-finish.mp3",
    },
    "breathhold-start": {
      haptic: [1000],
      audio: "/audio/breathhold-start.mp3",
    },
    "breathhold-tap": {
      haptic: [100],
      audio: "/audio/breathhold-tap.mp3",
    },
  },
};
