"use client";

import { useState } from "react";

import {
  Tooltip as UITooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TrainingWithMeta } from "@/types/Training";
import { computeTrainingStats } from "@/lib/training-stats";
import { formatTimeHHMM } from "@/components/Timer";
import { Separator } from "@/components/ui/separator";
import { EMOJI } from "@/lib/constants";
import { TrainingProgressChart } from "@/components/training/training-progress-chart";

//
export const TrainingProgressDialog = ({
  trainingSessions,
}: {
  trainingSessions: TrainingWithMeta[];
}) => {
  // console.log(JSON.stringify(trainingSessions, null, 2));

  const [isTrainingGraphDialogOpen, setIsTrainingGraphDialogOpen] =
    useState(false);

  // const totalTrainingTime = trainingSessions.reduce((total, training) => {
  //   const trainingStats = computeTrainingStats(training);
  //   return total + (trainingStats ? trainingStats.totalTrainingDuration : 0);
  // }, 0);

  const totalBreathholdTime = trainingSessions.reduce((total, training) => {
    const trainingStats = computeTrainingStats(training);
    return total + (trainingStats ? trainingStats.totalBreathholdDuration : 0);
  }, 0);

  return (
    <>
      <UITooltip>
        <TooltipTrigger>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setIsTrainingGraphDialogOpen(true)}
          >
            {EMOJI.TRAINING_PROGRESS}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          Show a progress graph of the selected trainings
        </TooltipContent>
      </UITooltip>

      <Dialog
        open={isTrainingGraphDialogOpen}
        onOpenChange={setIsTrainingGraphDialogOpen}
      >
        <DialogContent
          onPointerDownOutside={(e) => {
            e.preventDefault();
          }}
          className="max-w-screen-lg max-h-[80vh] overflow-y-auto"
        >
          <DialogHeader>
            <DialogTitle>Training Progress</DialogTitle>

            <DialogDescription className="flex gap-2">
              Sessions: {trainingSessions.length}
              <Separator orientation="vertical" className="h-6" />
              {/* Total: {formatTimeHHMM(totalTrainingTime)}
              <Separator orientation="vertical" className="h-6" /> */}
              Breathhold: {formatTimeHHMM(totalBreathholdTime)}
            </DialogDescription>
          </DialogHeader>

          <TrainingProgressChart trainingSessions={trainingSessions} />
        </DialogContent>
      </Dialog>
    </>
  );
};
