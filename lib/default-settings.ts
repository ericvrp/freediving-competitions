import { AICoachSettings } from "@/types/Coach";
import { TrainingFeedback, TrainingFeedbackEvent } from "@/types/Training";
import { TimerVisualType } from "@/types/TimerVisualType";
import { CompetitionOrganization } from "@/types/Competition";
import { Voice } from "@/types/Voice";
import { VisualEffectType } from "@/types/VisualEffectType";
import { PartyTimeSettings } from "@/types/PartyTime";

//
export type ExperimentalFeature =
  | "dayschedule"
  // | "ui-improvements"
  | "points-page";

export interface ExperimentalSettings {
  dayschedule: boolean;
  // "ui-improvements": boolean;
  "points-page": boolean;
  "sidebar-visual-effect": VisualEffectType;
  "hide-disabled-ui": boolean; // if true, a locked screen will hide things like page header, sidebar and unused UI in general
  "lock-button-on-countdown-page": boolean;
}

//
export interface SettingsState {
  // training
  minimumBreathholdDurationInSecondsBeforeStoring: number;
  minimumTotalBreathholdDurationInSecondsBeforeSaving: number;
  initialTimerSetting: number;
  adaptiveRecoveryFactor: number;
  minimalRecoveryDuration: number;
  autoPilotDuringTraining: boolean;

  // training feedback
  adaptiveAnnouncedPerformance: boolean;
  adaptiveAnnouncedPerformanceForInitialBreathhold: string;
  adaptiveAnnouncedPerformanceRelativeToPreviousBreathhold: number;
  countdownProtocol: CompetitionOrganization;
  trainingFeedback: Record<TrainingFeedbackEvent, TrainingFeedback>;

  // User Interface
  keepAudioAliveSample: string;
  keepAudioAliveIntervalSeconds: number;
  audioOffsetInSeconds: number;
  voice: Voice;
  voiceRate: number; // playback rate for voice samples (1.0 = normal speed, 1.1 = 10% faster, etc.)
  timerVisualType: TimerVisualType;
  timerImagesTypeIndex: number;

  // PartyTime
  partyTime: PartyTimeSettings;

  // (AI) Coach
  coach: AICoachSettings;

  //
  experimental: ExperimentalSettings;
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
  initialTimerSetting: 10,
  adaptiveRecoveryFactor: 1.0,
  minimalRecoveryDuration: 120,
  autoPilotDuringTraining: true,

  // training feedback
  adaptiveAnnouncedPerformance: true,
  adaptiveAnnouncedPerformanceForInitialBreathhold: "1:30",
  adaptiveAnnouncedPerformanceRelativeToPreviousBreathhold: -30,
  countdownProtocol: "AIDA",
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

  // User Interface
  keepAudioAliveSample: "/audio/keepalive.mp3",
  keepAudioAliveIntervalSeconds: 30,
  audioOffsetInSeconds: 0, // offset for audio samples in seconds. e.g. if you want to start the audio 0.2 seconds before the actual event, set this to -0.2. Initially only used by the /countdown page.
  voice: "Onyx",
  voiceRate: 1.0, // playback rate for voice samples (1.0 = normal speed, 1.1 = 10% faster, etc.)
  timerVisualType: "Text",
  timerImagesTypeIndex: 1,

  // PartyTime
  partyTime: {
    isEnabled: true,
    visualEffect: "Firework",
    visualEffectDurationInSeconds: 5, // 0 means infinite
  },

  // (AI) Coach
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
HV      = Hyperventilation\
PB      = Personal Best\
",
    provider: "OpenRouter", // defaultig to a free model
    providerSettings: {
      OpenRouter: {
        baseUrl: "https://openrouter.ai/api/v1",
        model: "", // anthropic/claude-3.5-sonnet / anthropic/claude-3.5-haiku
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

  //
  experimental: {
    dayschedule: false,
    // "ui-improvements": false,
    "points-page": false,
    "sidebar-visual-effect": "Bubbles",
    "hide-disabled-ui": false,
    "lock-button-on-countdown-page": false,
  },
};
