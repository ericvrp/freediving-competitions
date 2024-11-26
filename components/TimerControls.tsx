import { Pause, Play, RotateCcw } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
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
import { Input } from "./ui/input";

export const TimerControls = ({
  isRunning,
  trainingComments,
  setTrainingComments,
  handleStart,
  handlePause,
  handleReset,
}: {
  isRunning: boolean;
  trainingComments: string;
  setTrainingComments: (trainingComments: string) => void;
  handleStart: () => void;
  handlePause: () => void;
  handleReset: () => void;
}) => {
  return (
    <div className="flex justify-center gap-32">
      {isRunning ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <Pause
              onClick={handlePause}
              size={64}
              className="hover:bg-accent p-2 rounded"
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
              className="hover:bg-accent p-2 rounded"
            />
          </TooltipTrigger>
          <TooltipContent>Start Breathhold Timer</TooltipContent>
        </Tooltip>
      )}

      {/* <Input
        placeholder="Comment"
        value={comments}
        onChange={(e) => setComments(e.target.value)}
        className="w-48"
      /> */}

      <Tooltip>
        <TooltipTrigger asChild>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <RotateCcw size={64} className="hover:bg-accent p-2 rounded" />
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
