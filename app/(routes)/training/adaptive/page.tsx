"use client";

import { useState, useEffect, useCallback, Key } from "react";
import { toast } from "sonner";

import { TimerControls } from "@/components/TimerControls";
import { Timer, TimerMode } from "@/components/Timer";
import { Card } from "@/components/ui/card";
import { BreathholdStats } from "@/components/BreathholdStats";
import { createClient } from "@/lib/supabase/client";
import { AdaptiveRecoveryTraining, type Training } from "@/types/Training";
import { type BreathholdInfo } from "@/types/BreathholdInfo";
import { useAuth } from "@/hooks/use-auth";
import Link from "next/link";
import settings from "@/lib/settings";
import { trainingFeedback } from "@/lib/training-feedback";

const SECOND = 1000;
const TIMER_INTERVAL = SECOND / 10;
const TIMER_INCREMENT = TIMER_INTERVAL / SECOND;

const ADAPTIVE_RECOVERY_TRAINING_VERSION = 1;

const supabase = createClient();

/*
  TODO:
    200 audio feedback, especially counting down near zero
    300 audio feedback relative to previous hold
    400 display results from database
    400 make results from database editable (comments, delete, ...)
*/
export default function AdaptiveTrainingPage() {
  const { user, userStateFetched } = useAuth();
  const [time, setTime] = useState(0);
  const [totalRunningTime, setTotalRunningTime] = useState(0);
  const [mode, setMode] = useState<TimerMode>("stopped");
  const [isRunning, setIsRunning] = useState(false);
  const [breathholdInfo, setBreathholdInfo] = useState<BreathholdInfo[]>([]);
  const [trainingId, setTrainingId] = useState(0);
  const [trainingComments, setTrainingComments] = useState("");

  // useEffect(() => {
  //   if ("mediaSession" in navigator) {
  //     const msg1 = "found mediaSession";
  //     console.log(msg1);
  //     toast.info(msg1);

  //     navigator.mediaSession.setActionHandler("seekbackward", () => {
  //       const msg2 = "Volume Down via Media Session";
  //       console.log(msg2);
  //       toast.info(msg2);
  //     });

  //     navigator.mediaSession.setActionHandler("seekforward", () => {
  //       const msg3 = "Volume Up via Media Session";
  //       console.log(msg3);
  //       toast.info(msg3);
  //     });
  //   } else {
  //     const msg4 = "no mediaSession";
  //     console.log(msg4);
  //     toast.info(msg4);
  //   }
  // }, []);

  // useEventListener("keypress", (e: KeyboardEvent) => {
  //   const msg = `keypress: ${e.code} (${e.key})`;
  //   console.log(msg);
  //   toast.info(msg);
  // });

  const handleStart = useCallback(() => {
    if (!isRunning) {
      // First time starting or after reset
      if (mode === "stopped") {
        trainingFeedback("breathhold-start");
        setMode("countUp");
      }
      setIsRunning(true);
    }
  }, [isRunning, mode]);

  const handleTimeToZero = useCallback(
    async (triggeredByCode: boolean) => {
      const saveTraining = async (newBreathholdInfo: BreathholdInfo[]) => {
        const adaptiveRecoveryTraining: AdaptiveRecoveryTraining = {
          type: "adaptive recovery",
          version: ADAPTIVE_RECOVERY_TRAINING_VERSION,
          trainingComments,
          totalTrainingDuration: totalRunningTime,
          breathholdInfo: newBreathholdInfo,
        };

        const training: Training = {
          type: "adaptive recovery",
          version: ADAPTIVE_RECOVERY_TRAINING_VERSION,
          data: JSON.stringify(adaptiveRecoveryTraining),
        };

        if (!trainingId) {
          // console.log(`insert training: ${JSON.stringify(training)}`);

          const { data, error } = await supabase
            .from("training")
            .insert([training])
            .select()
            .single();
          if (error) {
            toast.error("Error saving training");
            console.error(error);
          } else {
            setTrainingId(data.id); // store this the generated id for subsequent updates (below)
            // console.log(
            //   `inserted data: ${JSON.stringify(data)}, error: ${JSON.stringify(
            //     error
            //   )}`
            // );
          }
        } else {
          if (!trainingId) {
            toast.error("Error saving training (no trainingId)");
          } else {
            // console.log(
            //   `update training ${trainingId}: ${JSON.stringify(training)}`
            // );
            const { data, error } = await supabase
              .from("training")
              .update([training])
              .eq("id", trainingId)
              .select()
              .single();
            if (error) {
              toast.error("Error updating training");
              console.error(error);
            }
            // else {
            //   console.log(
            //     `updated data: ${JSON.stringify(data)}, error: ${JSON.stringify(
            //       error
            //     )}`
            //   );
            // }
          }
        }
      };

      if (!isRunning) {
        handleStart();
      } else {
        // If already running, toggle direction

        if (mode === "countUp") {
          if (!triggeredByCode) {
            trainingFeedback("breathhold-finish");
          }

          setTime(time * settings.ADAPTIVE_RECOVERY_FACTOR);
        }

        if (mode === "countDown") {
          if (!triggeredByCode && settings.AUTOPILOT_DURING_TRAINING) return; // in autopilot mode, we don't want the user to stop the timer manually
          setTime(0);
          trainingFeedback("breathhold-start");
        } else if (
          time >= settings.MINIMUM_BREATHHOLD_IN_SECONDS_BEFORE_STORING
        ) {
          const newBreathholdInfo = [
            ...breathholdInfo,
            {
              duration: time,
              timestamp: new Date().toISOString(),
              breathholdComments: "",
            },
          ];
          setBreathholdInfo(newBreathholdInfo);
          // console.log(`newBreathholdInfo: ${JSON.stringify(newBreathholdInfo)}`);

          if (
            totalRunningTime >=
            settings.MINIMUM_TOTAL_BREATHHOLD_IN_SECONDS_BEFORE_SAVING
          ) {
            await saveTraining(newBreathholdInfo);
          }
        }

        setMode(mode === "countUp" ? "countDown" : "countUp");
      }
    },
    [
      isRunning,
      trainingComments,
      mode,
      breathholdInfo,
      time,
      totalRunningTime,
      trainingId,
      handleStart,
    ]
  );

  const handleTimeClick = () => {
    handleTimeToZero(false); // manual
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleReset = () => {
    setTime(0);
    setTotalRunningTime(0);
    setMode("stopped");
    setIsRunning(false);
    setBreathholdInfo([]);
    setTrainingId(0);
  };

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;

    if (isRunning) {
      interval = setInterval(() => {
        if (mode === "countUp") {
          setTime(time + TIMER_INCREMENT);
        } else if (mode === "countDown") {
          const newTime = time - TIMER_INCREMENT;
          setTime(newTime);

          // user wants to press as few buttons as possible
          if (settings.AUTOPILOT_DURING_TRAINING && newTime < 0) {
            handleTimeToZero(true); // automatic
          }
        }

        // Only increment total running time when timer is running
        setTotalRunningTime((prevTotal) => prevTotal + TIMER_INCREMENT);
      }, TIMER_INTERVAL);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, mode, time, handleTimeToZero]);

  if (!userStateFetched) return null;

  if (!user) {
    return (
      <>
        To save your training you will need an account.
        <br />
        Please{" "}
        <Link href="/auth/login" className="hover:underline">
          Sign In / Register
        </Link>{" "}
        and re-visit this page.
      </>
    );
  }

  return (
    <div className="space-y-20  select-none">
      <Card
        className="w-full pt-4 pb-6 text-center flex flex-col items-center justify-center space-y-12 cursor-pointer"
        onClick={handleTimeClick}
      >
        <Timer isRunning={isRunning} time={time} mode={mode} />

        <BreathholdStats
          breathholdInfo={breathholdInfo}
          totalRunningTime={totalRunningTime}
          mode={mode}
        />
      </Card>

      <TimerControls
        isRunning={isRunning}
        trainingComments={trainingComments}
        setTrainingComments={setTrainingComments}
        handlePause={handlePause}
        handleStart={handleStart}
        handleReset={handleReset}
      />
    </div>
  );
}
