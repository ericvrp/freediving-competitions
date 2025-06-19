import { useEffect } from "react";

import { useSettings } from "@/hooks/use-settings";
import { SECOND } from "./constants";

//
export const KeepAudioAlive = () => {
  const { keepAudioAliveSample, keepAudioAliveIntervalSeconds } = useSettings();

  useEffect(() => {
    const intervalId = setInterval(async () => {
      if (!keepAudioAliveSample || keepAudioAliveIntervalSeconds === 0) {
        return; // Exit if no sample is set or if disabled
      }

      // console.log("Keeping audio alive...");
      new Howl({ src: keepAudioAliveSample }).play();
    }, keepAudioAliveIntervalSeconds * SECOND);

    return () => clearInterval(intervalId);
  }, [keepAudioAliveSample, keepAudioAliveIntervalSeconds]);

  return null; // this is a side-effect component, no UI needed
};
