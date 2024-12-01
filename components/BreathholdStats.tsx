import { type BreathholdInfo } from "@/types/BreathholdInfo";
import { formatTime, type TimerMode } from "./Timer";

export const BreathholdStats = ({
  breathholdInfo,
  totalRunningTime,
  currentBreathholdTime,
  mode,
}: {
  breathholdInfo: BreathholdInfo[];
  totalRunningTime: number;
  currentBreathholdTime: number;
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
      <div>#{breathholdInfo.length + (mode === "countUp" ? 1 : 0)}</div>
      <div>
        Total {formatTime(totalRunningTime)} | Breathhold{" "}
        {formatTime(total + currentBreathholdTime)}
      </div>
      <div>
        min {formatTime(min)} | avg {formatTime(avg)} | max {formatTime(max)}
      </div>
    </div>
  );
};
