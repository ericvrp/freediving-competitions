import settings from "./settings";

export const SHORT = [100];
export const LONG = [500];

export const trainingFeedback = ({
  audio,
  haptic,
}: {
  audio?: string[];
  haptic?: number[];
}) => {
  // TODO: audio feedback

  if (settings.HAPTIC_FEEDBACK_DURING_TRAINING && haptic?.length) {
    console.log(`HAPTIC_FEEDBACK_DURING_TRAINING: ${JSON.stringify(haptic)}`);
    navigator.vibrate(haptic);
  }
};
