import {
  type TrainingFeedback,
  type TrainingFeedbackEvent,
} from "@/types/Training";

const SETTINGS = {
  MINIMUM_BREATHHOLD_IN_SECONDS_BEFORE_STORING: 15,
  MINIMUM_TOTAL_BREATHHOLD_IN_SECONDS_BEFORE_SAVING: 1 * 60,

  AUTOPILOT_DURING_TRAINING: true,

  RECOVERY_DURATION_RELATIVE_TO_BREATHHOLD_DURATION: 1.0,

  TRAINING_FEEDBACK: {
    "breathhold-start": {
      haptic: [1000],
      samplePath: "/audio/breathhold-start.wav",
    },
    "breathhold-finish": {
      haptic: [50],
      samplePath: "/audio/breathhold-finish.wav",
    },
  } as Record<TrainingFeedbackEvent, TrainingFeedback>,
};

export default SETTINGS;
