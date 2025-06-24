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
import { HOUR, SECOND } from "@/lib/constants";
import { useClientSideState } from "@/hooks/use-client-side-state";

//
export const CompetitionCountdownAnnouncer = () => {
  const { isLocked } = useClientSideState();
  const { audioOffsetInSeconds, voice, voiceRate, experimental } =
    useSettings();
  const competitionCountdown = useCompetitionCountdown();
  const [officialTimeForDisplay, setOfficialForDisplayTime] = useState<Date>(
    new Date()
  );
  const [officialTimeForAudio, setOfficialForAudioTime] = useState<Date>(
    new Date()
  );

  const showConditionalUI = !experimental["hide-disabled-ui"] || !isLocked;

  // Update officialTimeForDisplay every second
  useEffect(() => {
    const timer = setInterval(() => {
      const oldOfficialTimeForDisplaySeconds = Math.floor(
        officialTimeForDisplay.getTime() / SECOND
      );
      const newOfficialTimeForDisplay = new Date();
      const newOfficialTimeForDisplaySeconds = Math.floor(
        newOfficialTimeForDisplay.getTime() / SECOND
      );
      if (oldOfficialTimeForDisplaySeconds === newOfficialTimeForDisplaySeconds)
        return;

      setOfficialForDisplayTime(newOfficialTimeForDisplay);
    }, SECOND / 10);

    return () => clearInterval(timer);
  }, [officialTimeForDisplay]);

  // Update officialTimeForAudio every second (for speaking countdowns) note: audioOffsetInSeconds <= 0
  useEffect(() => {
    const timer = setInterval(() => {
      const oldOfficialTimeForAudioSeconds = Math.floor(
        officialTimeForAudio.getTime() / SECOND - audioOffsetInSeconds
      );
      const newOfficialTimeForAudio = new Date();
      const newOfficialTimeForAudioSeconds = Math.floor(
        newOfficialTimeForAudio.getTime() / SECOND - audioOffsetInSeconds
      );
      if (oldOfficialTimeForAudioSeconds === newOfficialTimeForAudioSeconds)
        return;

      setOfficialForAudioTime(newOfficialTimeForAudio);

      if (competitionCountdown.isMuted) return;

      let isSamplePlayed = false;

      competitionCountdown.officialTops.forEach((ot) => {
        if (isSamplePlayed) return;

        const secondsToOfficialTop = Math.floor(
          new Date(ot.timestamp).getTime() / SECOND -
            newOfficialTimeForAudioSeconds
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
    }, SECOND / 10);

    return () => clearInterval(timer);
  }, [
    officialTimeForAudio,
    audioOffsetInSeconds,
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
    <>
      {showConditionalUI && (
        <div className="flex text-center justify-between">
          <CompetitionCountdownHelpDialog />
          <CompetitionCountdownMenu />
        </div>
      )}

      {competitionCountdown.officialTops.length > 0 && (
        <div className="flex flex-col items-center font-extrabold font-mono text-center gap-2 mb-6">
          {competitionCountdown.isMuted && (
            <div
              className={
                "flex items-center justify-center space-x-1.5 md:space-x-2 text-red-500 p-1.5 md:p-2 rounded-md bg-background/80 text-base md:text-lg lg:text-xl animate-pulse"
              }
            >
              <VolumeX className="h-5 w-5 md:h-6 lg:h-7 md:w-6 lg:w-7" />
              <span className="font-semibold">MUTED</span>
            </div>
          )}
          <div className="text-2xl md:text-5xl lg:text-6xl --text-muted-foreground">
            {nextOfficialTops.length > 0 ? (
              <>
                <div className="text-5xl md:text-8xl lg:text-9xl mb-8">
                  {timeToOfficialTop(
                    nextOfficialTops[0].timestamp,
                    officialTimeForDisplay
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
          </div>
        </div>
      )}
    </>
  );
};
