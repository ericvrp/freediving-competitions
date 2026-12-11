"use client";

import { useEffect } from "react";
import { Howl } from "howler";
import { useIsClient } from "@/hooks/use-is-client";
import { useSettings } from "@/hooks/use-settings";
import { getVoiceSample } from "@/lib/training-feedback";
import { SECOND } from "@/lib/constants";

//
const PRELOAD_DELAY = 1 * SECOND;

//
export function PreloadAudioAndVoiceSamples() {
  const isClient = useIsClient();
  const settings = useSettings();

  useEffect(() => {
    if (!isClient || !settings?.voice) return;

    const timeout = setTimeout(() => {
      // Preload all audio samples
      const audioSamples = [
        "breathhold-countdown",
        "breathhold-doubletap",
        "breathhold-finish",
        "breathhold-start",
        "breathhold-tap",
        "keepalive",
      ];

      audioSamples.forEach((audioSample) => {
        const src = `/audio/${audioSample}.mp3`;
        // console.log(`Preloading audio sample: ${src}`);
        new Howl({
          src: [src],
          preload: true,
        });
      });

      // Preload all voice samples for the current voice
      const voiceSamples = [
        "-1",
        "-10",
        "-2",
        "-20",
        "-25",
        "-26",
        "-27",
        "-28",
        "-29",
        "-3",
        "-30",
        "-4",
        "-5",
        "-6",
        "-7",
        "-8",
        "-9",
        "1",
        "10",
        "120",
        "2",
        "20",
        "3",
        "30",
        "4",
        "5",
        "60",
        "90",
        "official_top",
        "start_canceled",
        "testing123",
      ];

      voiceSamples.forEach((voiceSample) => {
        getVoiceSample(voiceSample, settings.voice, settings.voiceRate);
      });
    }, PRELOAD_DELAY);

    return () => clearTimeout(timeout);
  }, [isClient, settings]);

  return null;
}
