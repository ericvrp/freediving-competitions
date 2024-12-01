import { Training } from "@/types/Training";
import { AdaptiveRecoveryTraining } from "@/types/Training";

interface TrainingStats {
  totalTrainingDuration: number;
  numBreathholds: number;
  totalBreathholdDuration: number;
  minTime: number;
  avgTime: number;
  maxTime: number;
}

export const calculateAdaptiveRecoveryStats = (
  data: AdaptiveRecoveryTraining
): TrainingStats => {
  const breathholds = data.breathholdInfo;
  const durations = breathholds.map((b) => b.duration);

  if (durations.length === 0) {
    return {
      totalTrainingDuration: 0,
      numBreathholds: 0,
      totalBreathholdDuration: 0,
      minTime: 0,
      avgTime: 0,
      maxTime: 0,
    };
  }

  return {
    totalTrainingDuration:
      (new Date(breathholds[breathholds.length - 1].timestamp).getTime() -
        new Date(breathholds[0].timestamp).getTime()) /
        1000 +
      durations[0], // because timestamp is actually when we save at the end of a breathhold, not the start
    numBreathholds: breathholds.length,
    totalBreathholdDuration: durations.reduce((a, b) => a + b, 0),
    minTime: Math.min(...durations),
    avgTime: durations.reduce((a, b) => a + b, 0) / durations.length,
    maxTime: Math.max(...durations),
  };
};

export const computeTrainingStats = (
  training: Training
): TrainingStats | null => {
  try {
    const data = JSON.parse(training.data);
    if (training.type === "adaptive recovery") {
      return calculateAdaptiveRecoveryStats(data);
    }
    return null;
  } catch (e) {
    console.error("Error parsing training data:", e);
    return null;
  }
};
