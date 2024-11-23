import { Pause, Play, RotateCcw } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import { Button } from "@/components/ui/button";

export const CouchTimerControls = ({
  isRunning,
  handleStart,
  handlePause,
  handleReset,
}: {
  isRunning: boolean;
  handleStart: () => void;
  handlePause: () => void;
  handleReset: () => void;
}) => {
  return (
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
  );
};
