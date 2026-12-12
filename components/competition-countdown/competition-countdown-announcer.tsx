"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { Howler } from "howler";
import { VolumeX } from "lucide-react";

import {
  AIDA_COUNTDOWN_PROTOCOL,
  AIDA_COUNTUP_PROTOCOL,
  AIDA_COUNTUP_LAST_SECOND,
  AIDA_START_CANCELED_AFTER_SECONDS,
  SHORT_COUNTUP_LAST_SECOND,
  SHORT_COUNTUP_PROTOCOL,
} from "@/data/countdown-protocols";
import { useCompetitionCountdown } from "@/hooks/use-competition-countdown";
import { useSettings } from "@/hooks/use-settings";
import { getVoiceSample } from "@/lib/training-feedback";
import { CompetitionCountdownHelpDialog } from "./competition-countdown-help-dialog";
import { CompetitionCountdownMenu } from "./competition-countdown-menu";
import {
  getCompetitionCountdownDisplay,
  timeIntervalInSecondsToString,
} from "@/lib/freediving";
import { SECOND } from "@/lib/constants";
import { useClientSideState } from "@/hooks/use-client-side-state";

const MAX_CUE_DELAY_MS = 200;

//
export const CompetitionCountdownAnnouncer = ({ account }: { account: string }) => {
  const { isLocked } = useClientSideState();
  const { audioOffsetInSeconds, voice, voiceRate } = useSettings();
  const competitionCountdown = useCompetitionCountdown();
  const { fullCountUp } = competitionCountdown;
  const countUpLastSecond = fullCountUp
    ? AIDA_COUNTUP_LAST_SECOND
    : SHORT_COUNTUP_LAST_SECOND;
  const [now, setNow] = useState(Date.now);
  const lastAudioCheck = useRef(Date.now());
  const showConditionalUI = !isLocked;

  const [isOnline, setIsOnline] = useState(false);
  useEffect(() => {
    const update = () => setIsOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    update();
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  const showOnlineWarning = competitionCountdown.warnWhenOnline && isOnline;

  const startTimes = useMemo(() => {
    const timestamps = competitionCountdown.officialTops.map((top) =>
      Date.parse(top.timestamp)
    );
    return Array.from(new Set(timestamps.filter(Number.isFinite))).sort(
      (a, b) => a - b
    );
  }, [competitionCountdown.officialTops]);

  const announcedStartTimes = useMemo(
    () =>
      new Set(
        competitionCountdown.officialTops
          .filter((top) => top.announceStart !== false)
          .map((top) => Date.parse(top.timestamp))
      ),
    [competitionCountdown.officialTops]
  );

  const cues = useMemo(() => {
    if (voice === "None") return [];
    const countUp = fullCountUp
      ? [...AIDA_COUNTUP_PROTOCOL, -AIDA_START_CANCELED_AFTER_SECONDS]
      : SHORT_COUNTUP_PROTOCOL;
    const offsets = [...AIDA_COUNTDOWN_PROTOCOL, 0, ...countUp];
    return startTimes
      .filter((top) => announcedStartTimes.has(top))
      .flatMap((top) =>
        offsets.map((offset) => {
          let sample = String(offset);
          if (offset === 0) sample = "official_top";
          if (offset === -AIDA_START_CANCELED_AFTER_SECONDS)
            sample = "start_canceled";
          return { at: top + (audioOffsetInSeconds - offset) * SECOND, sample };
        })
      )
      .sort(
        (a, b) =>
          a.at - b.at ||
          Number(b.sample === "official_top") - Number(a.sample === "official_top")
      );
  }, [startTimes, announcedStartTimes, audioOffsetInSeconds, fullCountUp, voice]);

  const hasOverlappingCues = cues.some(
    (cue, index) => cue.at >= now && index > 0 && cues[index - 1].at === cue.at
  );
  const [samples, setSamples] = useState<
    Map<string, ReturnType<typeof getVoiceSample>>
  >(() => new Map());
  useEffect(() => {
    const names = Array.from(new Set(cues.map((cue) => cue.sample)));
    const loadedSamples = new Map<string, ReturnType<typeof getVoiceSample>>();
    const cleanups = new Map<string, () => void>();
    let disposed = false;
    const load = (name: string) => {
      const sample = getVoiceSample(name, voice, voiceRate);
      loadedSamples.set(name, sample);
      let retry: ReturnType<typeof setTimeout> | undefined;
      const onError = () => {
        if (!disposed) retry = setTimeout(() => load(name), 5000);
      };
      sample.once("loaderror", onError);
      cleanups.set(name, () => {
        sample.off("loaderror", onError);
        clearTimeout(retry);
      });
    };
    for (const name of names) load(name);
    setSamples(loadedSamples);
    return () => {
      disposed = true;
      cleanups.forEach((cleanup) => cleanup());
    };
  }, [cues, voice, voiceRate]);

  const audioUnlocked = useRef(false);
  useEffect(() => {
    const unlock = () => {
      audioUnlocked.current = true;
    };
    document.addEventListener("click", unlock, { once: true });
    return () => document.removeEventListener("click", unlock);
  }, []);
  const [audioReady, setAudioReady] = useState(false);

  useEffect(() => {
    let cueIndex = 0;
    let displayed:
      | ReturnType<typeof getCompetitionCountdownDisplay>
      | undefined;
    const update = () => {
      const current = Date.now();
      const display = getCompetitionCountdownDisplay(
        startTimes,
        current,
        countUpLastSecond,
        announcedStartTimes
      );
      if (
        displayed?.top !== display.top ||
        displayed?.seconds !== display.seconds ||
        displayed?.countingUp !== display.countingUp
      ) {
        displayed = display;
        setNow(current);
      }
      const previous = lastAudioCheck.current;
      lastAudioCheck.current = current;
      while (cueIndex < cues.length && cues[cueIndex].at <= current) {
        const cue = cues[cueIndex++];
        // The first cue in a collision has priority; never mix the calls.
        while (cues[cueIndex]?.at === cue.at) cueIndex++;
        if (competitionCountdown.isMuted) continue;
        // A brief delay is recoverable; never replay stale competition calls.
        if (cue.at > previous && current - cue.at <= MAX_CUE_DELAY_MS) {
          const sample = samples.get(cue.sample);
          if (
            sample?.state() === "loaded" &&
            (Howler.usingWebAudio
              ? Howler.ctx?.state === "running"
              : audioUnlocked.current)
          ) {
            sample.play();
          }
        }
      }
    };
    const timer = setInterval(update, 25);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [
    cues,
    samples,
    startTimes,
    competitionCountdown.isMuted,
    countUpLastSecond,
    announcedStartTimes,
  ]);

  useEffect(() => {
    const autoSuspend = Howler.autoSuspend;
    Howler.autoSuspend = false;
    return () => {
      Howler.autoSuspend = autoSuspend;
    };
  }, []);

  useEffect(() => {
    const update = () =>
      setAudioReady(
        (Howler.usingWebAudio
          ? Howler.ctx?.state === "running"
          : audioUnlocked.current) &&
          Array.from(samples.values()).every(
            (sample) => sample.state() === "loaded"
          )
      );
    update();
    const timer = setInterval(update, 250);
    return () => clearInterval(timer);
  }, [samples]);

  const {
    top: activeTop,
    countingUp,
    seconds,
  } = getCompetitionCountdownDisplay(
    startTimes,
    now,
    countUpLastSecond,
    announcedStartTimes
  );
  const activeStarts = competitionCountdown.officialTops.filter(
    (top) => Date.parse(top.timestamp) === activeTop
  );

  //
  return (
    <>
      {showConditionalUI && (
        <div className="flex text-center justify-between">
          <CompetitionCountdownHelpDialog />
          <CompetitionCountdownMenu account={account} />
        </div>
      )}

      {competitionCountdown.officialTops.length > 0 && (
        <div className="countdown-display flex flex-col items-center gap-1 text-center font-extrabold md:mb-6 md:gap-2">
          {(competitionCountdown.isMuted || showOnlineWarning) && (
            <div
              className="flex items-center justify-center gap-2 rounded-md bg-background/80 p-1.5 text-base font-semibold text-red-500 motion-safe:animate-pulse md:p-2 md:text-lg lg:text-xl"
              role="status"
            >
              {competitionCountdown.isMuted && (
                <span className="flex items-center gap-1.5">
                  <VolumeX className="h-5 w-5 md:h-6 md:w-6 lg:h-7 lg:w-7" />
                  MUTED
                </span>
              )}
              {competitionCountdown.isMuted && showOnlineWarning && (
                <span aria-hidden="true">|</span>
              )}
              {showOnlineWarning && <span>ONLINE</span>}
            </div>
          )}
          <div className="text-2xl md:text-5xl lg:text-6xl">
            {!competitionCountdown.isMuted &&
              cues.some((cue) => cue.at >= now) &&
              !audioReady && (
                <div className="mb-2 text-sm font-medium" role="status">
                  Audio not ready. Use “Testing 1, 2, 3” in the menu to enable
                  sound.
                </div>
              )}
            {!competitionCountdown.isMuted && hasOverlappingCues && (
              <div className="mb-2 text-sm font-medium" role="status">
                Some scheduled announcements overlap. Space the starts farther
                apart for clear audio.
              </div>
            )}
            {activeTop !== undefined ? (
              <>
                <div className="countdown-clock text-[clamp(2rem,14vw,8rem)] mb-8 font-mono">
                  <span
                    aria-hidden={!countingUp}
                    className={countingUp ? undefined : "invisible"}
                  >
                    +
                  </span>
                  {timeIntervalInSecondsToString(seconds)}
                </div>
                <table className="countdown-athletes w-full md:mb-8">
                  <tbody>
                    {activeStarts.map((top, index) => (
                      <tr key={`${top.timestamp}-${top.zone}-${index}`}>
                        {top.zone && (
                          <td className="text-right pr-4">{top.zone}.</td>
                        )}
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
