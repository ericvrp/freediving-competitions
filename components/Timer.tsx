"use client";

import { useState } from "react";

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
  const [count, setCount] = useState(0);

  // return (
  //   <div className="App">
  //     <img
  //       src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9Ii0xMS41IC0xMC4yMzE3NCAyMyAyMC40NjM0OCI+CiAgPHRpdGxlPlJlYWN0IExvZ288L3RpdGxlPgogIDxjaXJjbGUgY3g9IjAiIGN5PSIwIiByPSIyLjA1IiBmaWxsPSIjNjFkYWZiIi8+CiAgPGcgc3Ryb2tlPSIjNjFkYWZiIiBzdHJva2Utd2lkdGg9IjEiIGZpbGw9Im5vbmUiPgogICAgPGVsbGlwc2Ugcng9IjExIiByeT0iNC4yIi8+CiAgICA8ZWxsaXBzZSByeD0iMTEiIHJ5PSI0LjIiIHRyYW5zZm9ybT0icm90YXRlKDYwKSIvPgogICAgPGVsbGlwc2Ugcng9IjExIiByeT0iNC4yIiB0cmFuc2Zvcm09InJvdGF0ZSgxMjApIi8+CiAgPC9nPgo8L3N2Zz4K"
  //       alt=""
  //     />
  //     <div style={{ margin: "1em" }}>
  //       <Flip value={count} />
  //     </div>
  //     <button onClick={(e) => setCount(count + 1)}>Increase</button>
  //   </div>
  // );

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

  return (
    <>
      <div
        className={`text-9xl font-mono ${
          !isRunning ? "opacity-40" : "opacity-100"
        }
       ${
         isRunning && mode === "countDown"
           ? time >= 6
             ? "text-green-500"
             : "text-red-500 --animate-ping"
           : ""
       }
    `}
      >
        {formatTime(Math.max(0, time))}
      </div>
      <div>{getExplaination()}</div>
    </>
  );
};
