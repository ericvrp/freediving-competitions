"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { RotateCcw, Pause, Play } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type TimerMode = "stopped" | "countUp" | "countDown";

const SECOND = 1000;
const TIMER_INTERVAL = SECOND / 10;
const TIMER_INCREMENT = TIMER_INTERVAL / SECOND;

/*
  add features:
  - countdown to max 0:00 (clearly indicate (red?) that it's time for a hold)
  - audio feedback, especially coutning down near zero
  - audio feedback relative to previous hold
  - clearly indicate if we are counting down or up
  - keep list of hold-times
  - show hold-time statistics (average, min, max)
  - store results in database
*/
export default function CouchTrainingPage() {
  const [time, setTime] = useState(0);
  const [totalRunningTime, setTotalRunningTime] = useState(0);
  const [mode, setMode] = useState<TimerMode>("stopped");
  const [isRunning, setIsRunning] = useState(false);
  const [breathHoldNumber, setBreathHoldNumber] = useState(0);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;

    if (isRunning) {
      interval = setInterval(() => {
        setTime((prevTime) => {
          if (mode === "countUp") {
            return prevTime + TIMER_INCREMENT;
          } else if (mode === "countDown") {
            return prevTime - TIMER_INCREMENT;
          }
          return prevTime;
        });

        // Only increment total running time when timer is running
        setTotalRunningTime((prevTotal) => prevTotal + TIMER_INCREMENT);
      }, TIMER_INTERVAL);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, mode]);

  const formatTime = (totalSeconds: number) => {
    const isNegative = totalSeconds < 0;
    const absSeconds = Math.abs(totalSeconds);
    const minutes = Math.floor(absSeconds / 60);
    const seconds = Math.floor(absSeconds % 60);
    return `${isNegative ? "-" : ""}${minutes}:${seconds
      .toString()
      .padStart(2, "0")}`;
  };

  const handleStart = () => {
    if (!isRunning) {
      // First time starting or after reset
      if (mode === "stopped") {
        setTime(0);
        setBreathHoldNumber((prev) => prev + 1);
        setMode("countUp");
      }
      setIsRunning(true);
    }
  };

  const handleTimeClick = () => {
    if (!isRunning) {
      handleStart();
    } else {
      // If already running, toggle direction

      if (mode === "countDown") {
        setTime(0);
        setBreathHoldNumber((prev) => prev + 1);
      }

      setMode(mode === "countUp" ? "countDown" : "countUp");
    }
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleReset = () => {
    setTime(0);
    setTotalRunningTime(0);
    setMode("stopped");
    setIsRunning(false);
    setBreathHoldNumber(0);
  };

  return (
    <TooltipProvider>
      <div className="flex justify-center gap-40">
        {isRunning ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" onClick={handlePause}>
                <Pause />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Pause Breath Hold Timer</p>
            </TooltipContent>
          </Tooltip>
        ) : (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" onClick={handleStart}>
                <Play />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Start Breath Hold Timer</p>
            </TooltipContent>
          </Tooltip>
        )}

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" onClick={handleReset}>
              <RotateCcw />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Reset Breath Hold Timer</p>
          </TooltipContent>
        </Tooltip>
      </div>
      <div className="flex flex-col items-center justify-center pt-48">
        <div
          onClick={handleTimeClick}
          className={`text-9xl font-mono cursor-pointer select-none ${
            !isRunning ? "opacity-40" : "opacity-100"
          }
             ${
               isRunning && mode === "countDown"
                 ? time >= 1
                   ? "text-green-500"
                   : "text-red-500 animate-ping"
                 : ""
             }
          `}
        >
          {formatTime(Math.max(0, time))}
        </div>
        <div className="text-sm text-muted-foreground pt-12">
          Breath Hold Number: {breathHoldNumber}
        </div>
        <div className="text-sm text-muted-foreground">
          Total Running Time: {formatTime(totalRunningTime)}
        </div>
      </div>
    </TooltipProvider>
  );
}
