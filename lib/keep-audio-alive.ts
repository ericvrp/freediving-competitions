import { useEffect } from "react";
// import { toast } from "sonner";

import { SECOND } from "./constants";
import { useSettings } from "@/hooks/use-settings";

//
const KEEPALIVE_INTERVAL_MS = 60 * SECOND;

//
export const KeepAudioAlive = () => {
  const { keepAudioAliveSample, voiceRate } = useSettings();

  useEffect(() => {
    const intervalId = setInterval(async () => {
      if (!keepAudioAliveSample) return; // Exit if no sample is set

      //   console.log("Keeping audio alive...");
      //   toast.info("Keeping audio alive...");
      new Howl({ src: keepAudioAliveSample, rate: voiceRate }).play();
    }, KEEPALIVE_INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, [keepAudioAliveSample, voiceRate]);

  return null; // this is a side-effect component, no UI needed
};
