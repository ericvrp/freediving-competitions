export type TimerMode = "stopped" | "countUp" | "countDown";

export const formatTime = (totalSeconds: number) => {
  const isNegative = totalSeconds < 0;
  const absSeconds = Math.abs(totalSeconds);
  const minutes = Math.floor(absSeconds / 60);
  const seconds = Math.floor(absSeconds % 60);
  return `${isNegative ? "-" : ""}${minutes}:${seconds
    .toString()
    .padStart(2, "0")}`;
};

export const CouchTimer = ({
  isRunning,
  time,
  mode,
  handleTimeClick,
}: {
  isRunning: boolean;
  time: number;
  mode: TimerMode;
  handleTimeClick: () => void;
}) => {
  return (
    <div
      onClick={handleTimeClick}
      className={`text-9xl font-mono cursor-pointer select-none ${
        !isRunning ? "opacity-40" : "opacity-100"
      }
       ${
         isRunning && mode === "countDown"
           ? time >= 1
             ? "text-green-500"
             : "text-red-500 --animate-ping"
           : ""
       }
    `}
    >
      {formatTime(Math.max(0, time))}
    </div>
  );
};
