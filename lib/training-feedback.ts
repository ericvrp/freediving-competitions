import { toast } from "sonner";
import { Howl } from "howler";

import { TrainingFeedbackEvent } from "@/types/Training";
import { DEFAULT_SETTINGS, SettingsState } from "./default-settings";

//
export const playAudioSampleWithVoice = (
  voiceSample: string,
  voice: string,
  voiceRate: number,
  displayWithToast: boolean = false
) => {
  // console.log(voiceSample, voice, voiceRate, displayWithToast);

  if (displayWithToast) toast(voiceSample);

  const path = `/voices/${voice}/${voiceSample}.mp3`;
  // console.log(path);
  new Howl({ src: path, rate: voiceRate }).play();
};

//
export const trainingFeedback = (
  trainingEvent: TrainingFeedbackEvent,
  settings: SettingsState,
  voiceSample: string = ""
) => {
  try {
    if (voiceSample) {
      playAudioSampleWithVoice(voiceSample, settings.voice, settings.voiceRate);
    }

    const trainingFeedback =
      settings.trainingFeedback[trainingEvent] ||
      DEFAULT_SETTINGS.trainingFeedback[trainingEvent];
    if (!trainingFeedback) {
      const msg = `No feedback configured for training event: "${trainingEvent}"`;
      console.error(msg);
      toast.error(msg);
      return;
    }
    // console.log(JSON.stringify(trainingFeedback, null, 2));

    if (trainingFeedback.audio) {
      // const playSample = async () => {
      // console.log(`playSample: ${JSON.stringify(trainingFeedback.audio)}`);
      new Howl({
        src: trainingFeedback.audio,
        rate: settings.voiceRate,
      }).play();
      // };
      // playSample(); // do not await so we don't block/delay on this
    }

    if (
      trainingFeedback.haptic?.length > 0 &&
      Number(trainingFeedback.haptic[0]) > 0 &&
      "vibrate" in navigator
    ) {
      // const vibrate = async () => {
      // console.log(`vibrate: ${JSON.stringify(trainingFeedback.haptic)}`);
      navigator?.vibrate(trainingFeedback.haptic);
      // };
      // vibrate(); // do not await so we don't block/delay on this
    }
  } catch (e) {
    console.error((e as Error).message);
    toast.error(
      `Error playing training feedback for event: "${trainingEvent}" (${
        (e as Error).message
      })`
    );
  }
};
