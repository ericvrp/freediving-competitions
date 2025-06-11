"use client";

import { useState } from "react";

import FilteredTrainingSessions from "@/components/training/FilteredTrainingSessions";
import { TrainingWithMeta } from "@/types/Training";
import { TrainingProgressChart } from "@/components/training/training-progress-chart";
import { Separator } from "@/components/ui/separator";
import { formatTimeHHMM } from "@/components/Timer";
import { computeTrainingStats } from "@/lib/training-stats";

//
export default function TrainingProgressPage() {
  const [trainingSessions, setTrainingSessions] = useState<TrainingWithMeta[]>(
    []
  );

  const totalBreathholdTime = trainingSessions.reduce((total, training) => {
    const trainingStats = computeTrainingStats(training);
    return total + (trainingStats ? trainingStats.totalBreathholdDuration : 0);
  }, 0);

  return (
    <div className="space-y-2">
      <FilteredTrainingSessions
        onSetFilteredTrainingSessions={setTrainingSessions}
      />

      <div className="flex gap-2 text-muted-foreground">
        Sessions: {trainingSessions.length}
        <Separator orientation="vertical" className="h-6" />
        {/* Total: {formatTimeHHMM(totalTrainingTime)}
              <Separator orientation="vertical" className="h-6" /> */}
        Breathhold: {formatTimeHHMM(totalBreathholdTime)}
      </div>

      <div className="max-w-screen-lg">
        <TrainingProgressChart trainingSessions={trainingSessions} />
      </div>
    </div>
  );
}
