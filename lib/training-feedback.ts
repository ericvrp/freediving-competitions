import { TrainingFeedbackEvent } from "@/types/Training";
import settings from "./settings";
import { toast } from "sonner";

export const trainingFeedback = (trainingEvent: TrainingFeedbackEvent) => {
  const trainingFeedback = settings.TRAINING_FEEDBACK[trainingEvent];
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
