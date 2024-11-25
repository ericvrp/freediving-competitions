import {
  type TrainingFeedback,
  type TrainingFeedbackEvent,
} from "@/types/Training";

const SETTINGS = {
  MINIMUM_BREATHHOLD_IN_SECONDS_BEFORE_STORING: 15,
  MINIMUM_TOTAL_BREATHHOLD_IN_SECONDS_BEFORE_SAVING: 1 * 60,

  AUTOPILOT_DURING_TRAINING: true,

  ADAPTIVE_RECOVERY_FACTOR: 1.0, // in relation to breathhold duration

  // USE_VOLUME_CONTROL_BUTTONS_FOR_BREATHHOLD_START_AND_FINISH: false,

  TRAINING_FEEDBACK: {
    "breathhold-start": {
      haptic: [1000],
      samplePath: "/audio/breathhold-start.mp3",
    },
    "breathhold-finish": {
      haptic: [50],
      samplePath: "/audio/breathhold-finish.mp3",
    },
  } as Record<TrainingFeedbackEvent, TrainingFeedback>,
};

export default SETTINGS;
