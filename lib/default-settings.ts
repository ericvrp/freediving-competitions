import { AICoachSettings } from "@/types/Coach";
import { TrainingFeedback, TrainingFeedbackEvent } from "@/types/Training";
import { TimerVisualType } from "@/types/TimerVisualType";
import { CompetitionOrganization } from "@/types/Competition";
import { Voice } from "@/types/Voice";

//
export type ExperimentalFeature =
  | "dayschedule"
  | "competition-countdown"
  | "ui-improvements"
  | "ai-coach";

//
export interface SettingsState {
  // training
  minimumBreathholdDurationInSecondsBeforeStoring: number;
  minimumTotalBreathholdDurationInSecondsBeforeSaving: number;
  adaptiveRecoveryFactor: number;
  autoPilotDuringTraining: boolean;

  // training feedback
  adaptiveAnnouncedPerformance: boolean;
  adaptiveAnnouncedPerformanceForInitialBreathhold: string;
  adaptiveAnnouncedPerformanceRelativeToPreviousBreathhold: number;
  countdownProtocol: CompetitionOrganization;
  voice: Voice;
  trainingFeedback: Record<TrainingFeedbackEvent, TrainingFeedback>;

  // AI Coach
  coach: AICoachSettings; // experimental["ai-coach"]

  // UI
  timerVisualType: TimerVisualType;
  timerImagesTypeIndex: number;

  //
  experimental: Record<ExperimentalFeature, boolean>;
}

export interface SettingsStateWithActions extends SettingsState {
  resetToDefaults: () => void;
  set: (newState: SettingsState) => void;
}

//
export const DEFAULT_SETTINGS: SettingsState = {
  // training
  minimumBreathholdDurationInSecondsBeforeStoring: 15,
  minimumTotalBreathholdDurationInSecondsBeforeSaving: 60,
  adaptiveRecoveryFactor: 1.0,
  autoPilotDuringTraining: true,

  // training feedback
  adaptiveAnnouncedPerformance: true,
  adaptiveAnnouncedPerformanceForInitialBreathhold: "1:30",
  adaptiveAnnouncedPerformanceRelativeToPreviousBreathhold: -30,
  countdownProtocol: "AIDA",
  voice: "Onyx",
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

  // AI Coach
  coach: {
    myName: "Freediver",
    coachName: "Jacques",
    backstory:
      "\
Couch   = dry static\n\
Drywalk =  mostly anaerobic exercise consisting of walking outside while holding your breath\n\
\n\
RV      = Residual Volume (empty lungs)\n\
FRC     = Functional Residual Capacity (half full lungs)\n\
TLC     = Total Lung Capacity (full lungs)\n\
Packing = TLC plus a number of extra inhales to overpressurize the lungs (useful for extra O2 and lung-stretching).\
",
    provider: "OpenRouter",
    providerSettings: {
      OpenRouter: {
        baseUrl: "https://openrouter.ai/api/v1",
        model: "anthropic/claude-3.5-haiku", // anthropic/claude-3.5-sonnet
        apiKey: "",
      },
      OpenAI: {
        baseUrl: "",
        model: "gpt-4o-mini", // gpt-4o / o1-mini / o1-preview
        apiKey: "",
      },
      // Anthropic: {
      //   baseUrl: "https://api.anthropic.com",
      //   model: "claude-3-5-haiku-latest", // claude-3-5-sonnet-latest
      //   apiKey: "",
      // },
    },
  },

  // UI
  timerVisualType: "Text",
  timerImagesTypeIndex: 1,

  //
  experimental: {
    dayschedule: false,
    "competition-countdown": false,
    "ui-improvements": false,
    "ai-coach": false,
  },
};
