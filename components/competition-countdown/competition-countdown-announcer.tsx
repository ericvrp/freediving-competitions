"use client";

import { useState, useEffect } from "react";
import { VolumeX } from "lucide-react";

import {
  AIDA_COUNTDOWN_PROTOCOL,
  AIDA_COUNTUP_PROTOCOL,
} from "@/data/countdown-protocols";
import { useCompetitionCountdown } from "@/hooks/use-competition-countdown";
import { useSettings } from "@/hooks/use-settings";
import { playAudioSampleWithVoice } from "@/lib/training-feedback";
import { CompetitionCountdownHelpDialog } from "./competition-countdown-help-dialog";
import { CompetitionCountdownMenu } from "./competition-countdown-menu";
import { cn } from "@/lib/utils";
import { timeToOfficialTop } from "@/lib/freediving";
import { OfficialTop } from "@/types/OfficialTop";
import { HOUR } from "@/lib/constants";

//
export const CompetitionCountdownAnnouncer = () => {
  const competitionCountdown = useCompetitionCountdown();
  const [officialTime, setOfficialTime] = useState(new Date());
  const { voice, voiceRate } = useSettings();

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

      let isSamplePlayed = false;

      competitionCountdown.officialTops.forEach((ot) => {
        if (isSamplePlayed) return;

        const secondsToOfficialTop = Math.floor(
          new Date(ot.timestamp).getTime() / 1000 - newOfficialTimeSeconds
        );

        if (secondsToOfficialTop === 0) {
          playAudioSampleWithVoice("official_top", voice, voiceRate);
          isSamplePlayed = true;
        }

        if (
          secondsToOfficialTop ===
          AIDA_COUNTUP_PROTOCOL[AIDA_COUNTUP_PROTOCOL.length - 1] - 1
        ) {
          playAudioSampleWithVoice("start_canceled", voice, voiceRate);
          isSamplePlayed = true;
        }

        if (
          !AIDA_COUNTDOWN_PROTOCOL.includes(secondsToOfficialTop) &&
          !AIDA_COUNTUP_PROTOCOL.includes(secondsToOfficialTop)
        ) {
          return;
        }

        playAudioSampleWithVoice(
          secondsToOfficialTop.toString(),
          voice,
          voiceRate
        );
        isSamplePlayed = true;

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
    voiceRate,
  ]);

  //
  const nextOfficialTops: OfficialTop[] =
    competitionCountdown.officialTops.reduce((tops: OfficialTop[], ot) => {
      const diff = new Date(ot.timestamp).getTime() - Date.now();
      if (diff > 0 && diff < 12 * HOUR) {
        if (tops.length === 0 || ot.timestamp === tops[0].timestamp) {
          tops.push(ot);
        }
      }
      return tops;
    }, []);

  //
  return (
    <div className="flex text-center justify-between">
      <CompetitionCountdownHelpDialog />

      {competitionCountdown.officialTops.length > 0 && (
        <div className="relative flex flex-col items-center font-extrabold font-mono text-center gap-2 mb-6">
          <div
            className={cn(
              "flex items-center justify-center space-x-1.5 md:space-x-2 text-red-500 p-1.5 md:p-2 rounded-md bg-background/80 text-base md:text-lg lg:text-xl",
              competitionCountdown.isMuted ? "animate-pulse" : "invisible"
            )}
          >
            <VolumeX className="h-5 w-5 md:h-6 lg:h-7 md:w-6 lg:w-7" />
            <span className="font-semibold">MUTED</span>
          </div>

          <div className="text-2xl md:text-5xl lg:text-6xl --text-muted-foreground">
            {nextOfficialTops.length > 0 ? (
              <>
                <div className="text-5xl md:text-8xl lg:text-9xl mb-8">
                  {timeToOfficialTop(
                    nextOfficialTops[0].timestamp,
                    officialTime
                  )}
                </div>
                <table className="w-full">
                  <tbody>
                    {nextOfficialTops.map((top) => (
                      <tr key={`${top.timestamp}-${top.name}`}>
                        <td className="text-right pr-2">{top.zone}.</td>
                        <td className="text-left">{top.name}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            ) : (
              "No Upcoming Starts"
            )}
            {/* <div className="text-base">{officialTime.toLocaleTimeString()}</div> */}
          </div>
        </div>
      )}

      <CompetitionCountdownMenu />
    </div>
  );
};
