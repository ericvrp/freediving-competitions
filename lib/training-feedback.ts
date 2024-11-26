import { TrainingFeedbackEvent } from "@/types/Training";
import { toast } from "sonner";
import { SettingsState } from "@/hooks/use-settings";

export const trainingFeedback = (
  trainingEvent: TrainingFeedbackEvent,
  settings: SettingsState
) => {
  const trainingFeedback = settings.trainingFeedback[trainingEvent];
  if (!trainingFeedback) {
    const msg = `No feedback configured for training event: ${trainingEvent}`;
    console.error(msg);
    toast.error(msg);
    return;
  }

  if (trainingFeedback.samplePath) {
    const playSample = async () => {
      // console.log(`playSample: ${JSON.stringify(trainingFeedback.samplePath)}`);
      const audio = new Audio(trainingFeedback.samplePath);
      audio.play();
    };
    playSample(); // do not await so we don't block/delay on this
  }

  if (trainingFeedback.haptic?.length) {
    const vibrate = async () => {
      // console.log(`vibrate: ${JSON.stringify(trainingFeedback.haptic)}`);
      navigator.vibrate(trainingFeedback.haptic);
    };
    vibrate(); // do not await so we don't block/delay on this
  }
};
