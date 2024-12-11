"use client";

import {
  AIDA_COUNTDOWN_PROTOCOL,
  AIDA_COUNTUP_PROTOCOL,
} from "@/data/countdown-protocols";
import { useCompetitionCountdown } from "@/hooks/use-competition-countdown";
import { useSettings } from "@/hooks/use-settings";
import { playAudioSampleWithVoice } from "@/lib/training-feedback";
import { useState, useEffect } from "react";

export const CompetitionCountdownAnnouncer = () => {
  const competitionCountdown = useCompetitionCountdown();
  const [officialTime, setOfficialTime] = useState(new Date());
  const { voice } = useSettings();

  useEffect(() => {
    const timer = setInterval(() => {
      const oldOfficialTimeSeconds = Math.floor(officialTime.getTime() / 1000);
      const newOfficialTime = new Date();
      const newOfficialTimeSeconds = Math.floor(
        newOfficialTime.getTime() / 1000
      );
      if (oldOfficialTimeSeconds === newOfficialTimeSeconds) return;

      setOfficialTime(newOfficialTime);

      // announce when time in seconds changes check if we need to do an announcement
      // console.log(oldOfficialTimeSeconds, newOfficialTimeSeconds);
      // console.log(competitionCountdown);

      competitionCountdown.officialTops.forEach((ot) => {
        const secondsToOfficialTop = Math.floor(
          new Date(ot.timestamp).getTime() / 1000 - newOfficialTimeSeconds
        );

        if (secondsToOfficialTop === 0)
          playAudioSampleWithVoice("official_top", voice, true);

        if (
          !AIDA_COUNTDOWN_PROTOCOL.includes(secondsToOfficialTop) &&
          !AIDA_COUNTUP_PROTOCOL.includes(secondsToOfficialTop)
        ) {
          return;
        }

        playAudioSampleWithVoice(secondsToOfficialTop.toString(), voice, true);

        console.log(
          `${secondsToOfficialTop} seconds until "${ot.name}" OT at ${new Date(
            ot.timestamp
          ).toISOString()}`
        );
      });
    }, 100);

    return () => clearInterval(timer);
  }, [officialTime]);

  return <span>{officialTime.toLocaleTimeString()}</span>;
};
