import { AICoachSettings } from "@/types/Coach";
import { TrainingFeedback, TrainingFeedbackEvent } from "@/types/Training";

export interface SettingsState {
  minimumBreathholdDurationInSecondsBeforeStoring: number;
  minimumTotalBreathholdDurationInSecondsBeforeSaving: number;
  adaptiveRecoveryFactor: number;

  adaptiveAnnouncedPerformance: boolean;
  adaptiveAnnouncedPerformanceForInitialBreathhold: string;
  adaptiveAnnouncedPerformanceRelativeToPreviousBreathhold: number;

  autoPilotDuringTraining: boolean;

  trainingFeedback: Record<TrainingFeedbackEvent, TrainingFeedback>;

  experimental: Record<string, boolean>;
  coach: AICoachSettings; // experimental["ai-coach"]
}

export interface SettingsStateWithActions extends SettingsState {
  resetToDefaults: () => void;
  set: (newState: SettingsState) => void;
}

export const DEFAULT_SETTINGS: SettingsState = {
  minimumBreathholdDurationInSecondsBeforeStoring: 15,
  minimumTotalBreathholdDurationInSecondsBeforeSaving: 60,
  adaptiveRecoveryFactor: 1.0,

  adaptiveAnnouncedPerformance: true,
  adaptiveAnnouncedPerformanceForInitialBreathhold: "1:30",
  adaptiveAnnouncedPerformanceRelativeToPreviousBreathhold: -30,

  autoPilotDuringTraining: true,

  trainingFeedback: {
    "breathhold-countdown": {
      haptic: [100],
      audio: "/audio/breathhold-countdown.mp3",
    },
    "breathhold-finish": {
      haptic: [200],
      audio: "/audio/breathhold-finish.mp3",
    },
    "breathhold-start": {
      haptic: [500],
      audio: "/audio/breathhold-start.mp3",
    },
    "breathhold-tap": {
      haptic: [200],
      audio: "/audio/breathhold-tap.mp3",
    },
    "breathhold-doubletap": {
      haptic: [200, 400, 200],
      audio: "/audio/breathhold-doubletap.mp3",
    },
  },

  experimental: {},
  coach: {
    provider: "OpenRouter",
    baseUrl: "https://openrouter.ai/api/v1",
    model: "anthropic/claude-3.5-haiku",
    apiKey: "",
  },
};
