import { Pause, Play, RotateCcw, Square } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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
import { LockButton } from "@/components/ui/lock-button";
import { useState } from "react";
import { TimerMode } from "./Timer";

export const TimerControls = ({
  isRunning,
  mode,
  handleStart,
  handlePause,
  handleStop,
  // handleReset,
  handleTimeClick,
}: {
  isRunning: boolean;
  mode: TimerMode;
  handleStart: () => void;
  handlePause: () => void;
  handleStop: () => void;
  // handleReset: () => void;
  handleTimeClick: () => void;
}) => {
  const [isLocked, onSetIsLocked] = useState(false);

  // const handleLockScreenClick = () => {
  //   onSetIsLocked(!isLocked);
  //   handleTimeClick();
  // };

  return (
    <div className="flex justify-center gap-16">
      {isRunning ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <Pause
              onClick={handlePause}
              size={64}
              className="hover:bg-accent p-2 rounded cursor-pointer"
            />
          </TooltipTrigger>
          <TooltipContent>
            <p>Pause Breathhold Timer</p>
          </TooltipContent>
        </Tooltip>
      ) : (
        <Tooltip>
          <TooltipTrigger asChild>
            <Play
              onClick={handleStart}
              size={64}
              className="hover:bg-accent p-2 rounded cursor-pointer"
            />
          </TooltipTrigger>
          <TooltipContent>Start Breathhold Timer</TooltipContent>
        </Tooltip>
      )}

      <LockButton
        isLocked={isLocked}
        onSetIsLocked={onSetIsLocked}
        onLockedScreenClick={handleTimeClick}
      />

      <AlertDialog>
        <Tooltip>
          <TooltipTrigger asChild>
            <AlertDialogTrigger asChild>
              <Square
                size={64}
                className="hover:bg-accent p-2 rounded cursor-pointer"
              />
            </AlertDialogTrigger>
          </TooltipTrigger>
          <TooltipContent>Stop Training Session</TooltipContent>
        </Tooltip>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Stop Training Session</AlertDialogTitle>
            <AlertDialogDescription>
              {mode === "countUp" ? (
                <span className="font-bold">
                  Current Breathhold will not be saved!
                  <br />
                  <br />
                </span>
              ) : (
                ""
              )}
              Are you sure you want to stop the training session?
              <br />
              This action cannot be undone!
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleStop}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Stop Training Session
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* <AlertDialog>
        <Tooltip>
          <TooltipTrigger asChild>
            <AlertDialogTrigger asChild>
              <RotateCcw
                size={64}
                className="hover:bg-accent p-2 rounded cursor-pointer"
              />
            </AlertDialogTrigger>
          </TooltipTrigger>
          <TooltipContent>Reset Breathhold Timer</TooltipContent>
        </Tooltip>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset Breathhold Timer</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to reset the breathhold timer? This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleReset}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Reset
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog> */}
    </div>
  );
};
