import { useCallback } from "react";
import { Pause, Play, /*RotateCcw,*/ Square } from "lucide-react";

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
import { TimerMode } from "./Timer";
import { useClientSideState } from "@/hooks/use-client-side-state";
import { useSettings } from "@/hooks/use-settings";
import VisualEffectsRenderer from "@/components/visual-effects-renderer";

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
  const { experimental } = useSettings();
  const { isLocked } = useClientSideState();
  const showConditionalUI = !experimental["hide-disabled-ui"] || !isLocked;

  //
  const PausePlayButton = useCallback(() => {
    if (!showConditionalUI) {
      return null;
    }

    if (isRunning) {
      return (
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
      );
    } else {
      return (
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
      );
    }
  }, [handlePause, handleStart, isRunning, showConditionalUI]);

  //
  const StopButton = useCallback(() => {
    if (!showConditionalUI) {
      return null;
    }

    return (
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
    );
  }, [handleStop, mode, showConditionalUI]);

  //
  // const CancelButton = useCallback(() => {
  //   if (!showConditionalUI) {
  //     return null;
  //   }

  //   return (
  //     <AlertDialog>
  //       <Tooltip>
  //         <TooltipTrigger asChild>
  //           <AlertDialogTrigger asChild>
  //             <RotateCcw
  //               size={64}
  //               className="hover:bg-accent p-2 rounded cursor-pointer"
  //             />
  //           </AlertDialogTrigger>
  //         </TooltipTrigger>
  //         <TooltipContent>Reset Breathhold Timer</TooltipContent>
  //       </Tooltip>
  //       <AlertDialogContent>
  //         <AlertDialogHeader>
  //           <AlertDialogTitle>Reset Breathhold Timer</AlertDialogTitle>
  //           <AlertDialogDescription>
  //             Are you sure you want to reset the breathhold timer? This action
  //             cannot be undone.
  //           </AlertDialogDescription>
  //         </AlertDialogHeader>
  //         <AlertDialogFooter>
  //           <AlertDialogCancel>Cancel</AlertDialogCancel>
  //           <AlertDialogAction
  //             onClick={handleReset}
  //             className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
  //           >
  //             Reset
  //           </AlertDialogAction>
  //         </AlertDialogFooter>
  //       </AlertDialogContent>
  //     </AlertDialog>
  //   );
  // }, [handleReset, showConditionalUI]);

  //
  return (
    <>
      {/* <VisualEffectsRenderer effectType="Bubbles" effectDurationInSeconds={0} /> */}
      <div className="flex justify-center gap-16">
        <PausePlayButton />
        <div className=""></div>
        <StopButton />
        {/* <CancelButton /> */}
      </div>
      <div className="fixed bottom-4 right-4">
        <LockButton onLockedScreenClick={handleTimeClick} />
      </div>
    </>
  );
};
