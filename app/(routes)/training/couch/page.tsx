"use client";

import { useState, useEffect, useCallback } from "react";
import { CouchTimerControls } from "@/components/CouchTimerControls";
import { CouchTimer, TimerMode } from "@/components/CouchTimer";
import { Card } from "@/components/ui/card";
import { BreathholdStats } from "@/components/BreathholdStats";
import { createClient } from "@/lib/supabase/client";
import { CoachTraining, type Training } from "@/types/Training";
import { type BreathholdInfo } from "@/types/BreathholdInfo";

const SECOND = 1000;
const TIMER_INTERVAL = SECOND / 10;
const TIMER_INCREMENT = TIMER_INTERVAL / SECOND;

const COUCH_TRAINING_VERSION = 1;

const supabase = createClient();

/*
  TODO:
    200 audio feedback, especially counting down near zero
    300 audio feedback relative to previous hold
    400 display results from database
    400 make results from database editable (comments, delete, ...)
    500 store settings (autopilot, ...) in database or localStorage
*/
export default function CouchTrainingPage() {
  const [time, setTime] = useState(0);
  const [totalRunningTime, setTotalRunningTime] = useState(0);
  const [mode, setMode] = useState<TimerMode>("stopped");
  const [isRunning, setIsRunning] = useState(false);
  const [breathholdInfo, setBreathholdInfo] = useState<BreathholdInfo[]>([]);
  const [automaticNextBreathHold, setAutomaticNextBreathHold] = useState(true);
  const [trainingId, setTrainingId] = useState(0);

  const handleStart = useCallback(() => {
    if (!isRunning) {
      // First time starting or after reset
      if (mode === "stopped") {
        setMode("countUp");
      }
      setIsRunning(true);
    }
  }, [isRunning, mode]);

  const handleTimeToZero = useCallback(
    async (triggeredByCode: boolean) => {
      if (!isRunning) {
        handleStart();
      } else {
        // If already running, toggle direction

        if (mode === "countDown") {
          if (!triggeredByCode && automaticNextBreathHold) return; // in autopilot mode, we don't want the user to stop the timer manually
          setTime(0);
        } else {
          const newBreathholdInfo = [
            ...breathholdInfo,
            {
              duration: time,
              timestamp: new Date().toISOString(),
              comments: "",
            },
          ];
          // console.log(`newBreathholdInfo: ${JSON.stringify(newBreathholdInfo)}`);
          setBreathholdInfo(newBreathholdInfo);

          const couchTraining: CoachTraining = {
            type: "couch",
            version: COUCH_TRAINING_VERSION,
            comments: "",
            breathholdInfo: newBreathholdInfo,
          };

          const training: Training = {
            type: "couch",
            version: COUCH_TRAINING_VERSION,
            data: JSON.stringify(couchTraining),
          };

          if (newBreathholdInfo.length === 1) {
            // console.log(`insert training: ${JSON.stringify(training)}`);

            const { data, error } = await supabase
              .from("training")
              .insert([training])
              .select()
              .single();
            // console.log(
            //   `inserted data: ${JSON.stringify(data)}, error: ${JSON.stringify(
            //     error
            //   )}`
            // );
            setTrainingId(data.id); // store this the generated id for subsequent updates (below)
          } else {
            if (!trainingId) {
              console.error("trainingId is not set");
            } else {
              // console.log(
              //   `update training ${trainingId}: ${JSON.stringify(training)}`
              // );
              const { data, error } = await supabase
                .from("training")
                .update([training])
                .eq("id", trainingId);
              //   .select()
              //   .single();
              // console.log(
              //   `updated data: ${JSON.stringify(data)}, error: ${JSON.stringify(
              //     error
              //   )}`
              // );
            }
          }
        }

        setMode(mode === "countUp" ? "countDown" : "countUp");
      }
    },
    [
      isRunning,
      mode,
      automaticNextBreathHold,
      breathholdInfo,
      time,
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
          if (automaticNextBreathHold && newTime < 0) {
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
  }, [isRunning, mode, time, automaticNextBreathHold, handleTimeToZero]);

  return (
    <div className="space-y-20  select-none">
      <Card
        className="w-full pt-4 pb-6 text-center flex flex-col items-center justify-center space-y-12 cursor-pointer"
        onClick={handleTimeClick}
      >
        <CouchTimer isRunning={isRunning} time={time} mode={mode} />

        <BreathholdStats
          breathholdInfo={breathholdInfo}
          totalRunningTime={totalRunningTime}
          mode={mode}
        />
      </Card>

      <CouchTimerControls
        isRunning={isRunning}
        automaticNextBreathHold={automaticNextBreathHold}
        setAutomaticNextBreathHold={setAutomaticNextBreathHold}
        handlePause={handlePause}
        handleStart={handleStart}
        handleReset={handleReset}
      />
    </div>
  );
}
