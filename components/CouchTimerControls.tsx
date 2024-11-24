import { Pause, Play, RotateCcw } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import { Button } from "@/components/ui/button";
import { Switch } from "./ui/switch";
import { Label } from "./ui/label";

export const CouchTimerControls = ({
  isRunning,
  automaticNextBreathHold,
  setAutomaticNextBreathHold,
  handleStart,
  handlePause,
  handleReset,
}: {
  isRunning: boolean;
  automaticNextBreathHold: boolean;
  setAutomaticNextBreathHold: (isChecked: boolean) => void;
  handleStart: () => void;
  handlePause: () => void;
  handleReset: () => void;
}) => {
  return (
    <div className="flex justify-center gap-4">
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
          <TooltipContent>Start Breath Hold Timer</TooltipContent>
        </Tooltip>
      )}

      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex items-center space-x-2">
            <Switch
              id="autopilot"
              checked={automaticNextBreathHold}
              onCheckedChange={setAutomaticNextBreathHold}
            />
            <Label htmlFor="autopilot">Autopilot</Label>
          </div>
        </TooltipTrigger>
        <TooltipContent>
          Autostart next breathhold when timer reaches 0:00
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex items-center space-x-2">
            <Switch id="audio" disabled />
            <Label htmlFor="audio">Audio</Label>
          </div>
        </TooltipTrigger>
        <TooltipContent>Toggle audio</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" onClick={handleReset}>
            <RotateCcw />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Reset Breath Hold Timer</TooltipContent>
      </Tooltip>
    </div>
  );
};
