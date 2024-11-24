import { formatTime, TimerMode } from "./CouchTimer";

export type BreathholdInfo = {
  duration: number;
  timestamp: string;
};

export const BreathholdStats = ({
  breathholdInfo,
  totalRunningTime,
  mode,
}: {
  breathholdInfo: BreathholdInfo[];
  totalRunningTime: number;
  mode: TimerMode;
}) => {
  let min = breathholdInfo.length ? 999999 : 0;
  let max = 0;
  let total = 0;

  breathholdInfo.forEach((info) => {
    min = Math.min(min, info.duration);
    max = Math.max(max, info.duration);
    total += info.duration;
  });

  const avg = breathholdInfo.length ? total / breathholdInfo.length : 0;

  return (
    <div className="text-center text-sm text-muted-foreground select-none">
      <div>
        Breathhold: {breathholdInfo.length + (mode === "countUp" ? 1 : 0)}
      </div>
      <div>Total: {formatTime(totalRunningTime)}</div>
      <div>
        min {formatTime(min)} | avg {formatTime(avg)} | max {formatTime(max)}
      </div>
    </div>
  );
};
