"use client";

import { useSettings } from "@/hooks/use-settings";
import Image from "next/image";

// import Flip from "@/lib/Flip";

export type TimerMode = "stopped" | "countUp" | "countDown";

//
export const formatTime = (totalSeconds: number) => {
  const isNegative = totalSeconds < 0;
  const absSeconds = Math.abs(totalSeconds);
  const minutes = Math.floor(absSeconds / 60);
  const seconds = Math.floor(absSeconds % 60);
  return `${isNegative ? "-" : ""}${minutes}:${seconds
    .toString()
    .padStart(2, "0")}`;
};

//
export const formatTimeHHMM = (totalSeconds: number) => {
  const totalMinutes = Math.floor(totalSeconds / 60);

  const isNegative = totalMinutes < 0;
  const absMinutes = Math.abs(totalMinutes);
  const hours = Math.floor(absMinutes / 60);
  const minutes = Math.floor(absMinutes % 60);
  return `${isNegative ? "-" : ""}${hours}h${minutes
    .toString()
    .padStart(2, "0")}m`;
};

//
export const timeStringToSeconds = (timeString: string) => {
  const [minutes, seconds] = timeString.split(":");
  return (parseInt(minutes) || 0) * 60 + (parseInt(seconds) || 0);
};

//
export const timeToSeconds = (time: string) => {
  const [minutes, seconds] = time.split(":").map(Number);
  const t = minutes * 60 + seconds;
  const DEFAULT_TIME = 90;
  return isNaN(t) ? DEFAULT_TIME : t;
};

//
export const Timer = ({
  isRunning,
  time,
  mode,
}: {
  isRunning: boolean;
  time: number;
  mode: TimerMode;
}) => {
  const { timerVisualType, timerImagesTypeIndex } = useSettings();

  const getExplaination = () => {
    if (mode === "stopped") {
      return "Click to start";
    }
    if (!isRunning) {
      return "Click to resume";
    }
    if (mode === "countUp") {
      return "Hold your breath";
    }
    if (mode === "countDown") {
      if (time < 6) return "Prepare breathhold";
      return "Breathe";
    }
  };

  const ActualTimer = (time: number) => {
    const formattedTime = formatTime(Math.max(0, time));
    const timeColor =
      isRunning && mode === "countDown"
        ? time >= 6
          ? "text-green-500"
          : "text-red-500"
        : "";
    const timeOpacity = !isRunning ? "opacity-40" : "opacity-100";

    if (timerVisualType === "Text") {
      return (
        <div
          className={`py-10 scale-110 md:scale-150 text-9xl font-mono ${timeOpacity} ${timeColor}`}
        >
          {formattedTime}
        </div>
      );
    }

    if (timerVisualType === "Images") {
      return (
        <div className="flex pb-10">
          <Image
            src={`/tubes/type ${timerImagesTypeIndex}/${formattedTime.slice(
              0,
              1
            )}.png`}
            className="mr-10"
            alt="1st digit"
            width={100}
            height={100}
            priority
          />
          <Image
            src={`/tubes/type ${timerImagesTypeIndex}/${formattedTime.slice(
              2,
              3
            )}.png`}
            alt="2nd digit"
            width={100}
            height={100}
            priority
          />
          <Image
            src={`/tubes/type ${timerImagesTypeIndex}/${formattedTime.slice(
              3,
              4
            )}.png`}
            alt="3rd digit"
            width={100}
            height={100}
            priority
          />
        </div>
      );
    }

    return <div>Unknown timerVisualType &quot;{timerVisualType}&quot;</div>;
  };

  return (
    <div className="flex flex-col gap-14">
      {ActualTimer(time)}
      <div>{getExplaination()}</div>
    </div>
  );
};
