import { Pause, Play, RotateCcw } from "lucide-react";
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

export const TimerControls = ({
  isRunning,
  handleStart,
  handlePause,
  handleReset,
  handleTimeClick,
}: {
  isRunning: boolean;
  handleStart: () => void;
  handlePause: () => void;
  handleReset: () => void;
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
      </AlertDialog>
    </div>
  );
};
