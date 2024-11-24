"use client";

import { useState, useEffect } from "react";
// import { Button } from "@/components/ui/button";
// import { RotateCcw, Pause, Play } from "lucide-react";
import {
  // Tooltip,
  // TooltipContent,
  TooltipProvider,
  // TooltipTrigger,
} from "@/components/ui/tooltip";
import { CouchTimerControls } from "@/components/CouchTimerControls";
import { CouchTimer, formatTime, TimerMode } from "@/components/CouchTimer";
import { Card } from "@/components/ui/card";
import { BreathholdInfo, BreathholdStats } from "@/components/BreathholdStats";

const SECOND = 1000;
const TIMER_INTERVAL = SECOND / 10;
const TIMER_INCREMENT = TIMER_INTERVAL / SECOND;

/*
  TODO:
    100 create a component for BreathholdStats(...) to avoid constant rerendering
    200 audio feedback, especially counting down near zero
    300 audio feedback relative to previous hold
    400 store results in database
    500 store settings (autopilot, ...) somewhere
*/
export default function CouchTrainingPage() {
  const [time, setTime] = useState(0);
  const [totalRunningTime, setTotalRunningTime] = useState(0);
  const [mode, setMode] = useState<TimerMode>("stopped");
  const [isRunning, setIsRunning] = useState(false);
  const [breathholdInfo, setBreathholdInfo] = useState<BreathholdInfo[]>([]);
  const [automaticNextBreathHold, setAutomaticNextBreathHold] = useState(true);

  const handleStart = () => {
    if (!isRunning) {
      // First time starting or after reset
      if (mode === "stopped") {
        // setBreathholdInfo([...breathholdInfo, { duration: time }]);
        // setTime(0);
        setMode("countUp");
      }
      setIsRunning(true);
    }
  };

  const handleTimeToZero = (triggeredByCode: boolean) => {
    if (!isRunning) {
      handleStart();
    } else {
      // If already running, toggle direction

      if (mode === "countDown") {
        if (!triggeredByCode && automaticNextBreathHold) return; // in autopilot mode, we don't want the user to stop the timer manually
        setTime(0);
      } else {
        setBreathholdInfo([
          ...breathholdInfo,
          { duration: time, timestamp: new Date().toISOString() },
        ]);
      }

      setMode(mode === "countUp" ? "countDown" : "countUp");
    }
  };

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
  }, [isRunning, mode, time, automaticNextBreathHold, handleTimeClick]);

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
