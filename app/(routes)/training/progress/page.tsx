"use client";

import { useState } from "react";

import FilteredTrainingSessions from "@/components/training/FilteredTrainingSessions";
import { TrainingWithMeta } from "@/types/Training";

//
export default function ProgressPage() {
  const [trainingSessions, setTrainingSessions] = useState<TrainingWithMeta[]>(
    []
  );
  console.log(
    `ProgressPage trainingSessions.length: ${trainingSessions.length}`
  );

  return (
    <>
      <FilteredTrainingSessions
        onSetFilteredTrainingSessions={setTrainingSessions}
      />
      <div>{trainingSessions.length} training sessions</div>
      <div>CHART</div>
    </>
  );
}
