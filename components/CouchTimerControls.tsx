import { Pause, Play, RotateCcw } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import { Button } from "@/components/ui/button";
import { Switch } from "./ui/switch";
import { Label } from "./ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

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
            <p>Pause Breathhold Timer</p>
          </TooltipContent>
        </Tooltip>
      ) : (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" onClick={handleStart}>
              <Play />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Start Breathhold Timer</TooltipContent>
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
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost">
                <RotateCcw />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Reset Breathhold Timer</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to reset the breathhold timer? This
                  action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleReset}
                  className="bg-red-600 hover:bg-red-700"
                >
                  Reset
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </TooltipTrigger>
        <TooltipContent>Reset Breathhold Timer</TooltipContent>
      </Tooltip>
    </div>
  );
};
