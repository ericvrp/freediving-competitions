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
      if (time < 1) return "Prepare breathhold";
      return "Breathe";
    }
  };
  // {isRunning.toString()} - {mode}

  return (
    <div
      className="text-center cursor-pointer select-none w-full"
      onClick={handleTimeClick}
    >
      <div
        className={`text-9xl font-mono ${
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
      <div>{getExplaination()}</div>
    </div>
  );
};
