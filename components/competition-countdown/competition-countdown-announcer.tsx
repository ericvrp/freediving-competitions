"use client";

import {
  AIDA_COUNTDOWN_PROTOCOL,
  AIDA_COUNTUP_PROTOCOL,
} from "@/data/countdown-protocols";
import { useCompetitionCountdown } from "@/hooks/use-competition-countdown";
import { useSettings } from "@/hooks/use-settings";
import { playAudioSampleWithVoice } from "@/lib/training-feedback";
import { useState, useEffect } from "react";
import { CompetitionCountdownHelpDialog } from "./competition-countdown-help-dialog";
import { CompetitionCountdownMenu } from "./competition-countdown-menu";
import { cn } from "@/lib/utils";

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

      if (competitionCountdown.isMuted) return;

      competitionCountdown.officialTops.forEach((ot) => {
        const secondsToOfficialTop = Math.floor(
          new Date(ot.timestamp).getTime() / 1000 - newOfficialTimeSeconds
        );

        if (secondsToOfficialTop === 0) {
          playAudioSampleWithVoice("official_top", voice);
        }

        if (
          secondsToOfficialTop ===
          AIDA_COUNTUP_PROTOCOL[AIDA_COUNTUP_PROTOCOL.length - 1] - 1
        ) {
          playAudioSampleWithVoice("start_canceled", voice);
        }

        if (
          !AIDA_COUNTDOWN_PROTOCOL.includes(secondsToOfficialTop) &&
          !AIDA_COUNTUP_PROTOCOL.includes(secondsToOfficialTop)
        ) {
          return;
        }

        playAudioSampleWithVoice(secondsToOfficialTop.toString(), voice);

        // console.log(
        //   `${secondsToOfficialTop} seconds until "${ot.name}" OT at ${new Date(
        //     ot.timestamp
        //   ).toISOString()}`
        // );
      });
    }, 100);

    return () => clearInterval(timer);
  }, [
    officialTime,
    competitionCountdown.officialTops,
    competitionCountdown.isMuted,
    voice,
  ]);

  return (
    <div className="flex text-center justify-between">
      <CompetitionCountdownHelpDialog />
      <div
        className={cn(
          "text-center text-6xl md:text-8xl lg:text-9xl font-extrabold font-mono",
          competitionCountdown.isMuted
            ? "text-muted-foreground animate-pulse"
            : ""
        )}
      >
        {officialTime.toLocaleTimeString()}
      </div>
      <CompetitionCountdownMenu />
    </div>
  );
};
