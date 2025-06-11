"use client";

import { useState } from "react";

import FilteredTrainingSessions from "@/components/training/FilteredTrainingSessions";
import { TrainingWithMeta } from "@/types/Training";
import { Separator } from "@/components/ui/separator";
import { formatTimeHHMM } from "@/components/Timer";
import { computeTrainingStats } from "@/lib/training-stats";
import { TrainingCoachContent } from "@/components/training/training-coach-content";

//
export default function TrainingCoachPage() {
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

      <TrainingCoachContent trainingSessions={trainingSessions} />
    </div>
  );
}
