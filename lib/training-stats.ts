import { Training } from "@/types/Training";
import { AdaptiveRecoveryTraining } from "@/types/Training";

interface TrainingStats {
  trainingComments: string;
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
      trainingComments: "",
      totalTrainingDuration: 0,
      numBreathholds: 0,
      totalBreathholdDuration: 0,
      minTime: 0,
      avgTime: 0,
      maxTime: 0,
    };
  }

  return {
    trainingComments: data.trainingComments,
    totalTrainingDuration: data.totalTrainingDuration,
    numBreathholds: breathholds.length,
    totalBreathholdDuration: durations.reduce((a, b) => a + b, 0),
    minTime: Math.min(...durations),
    avgTime: durations.reduce((a, b) => a + b, 0) / durations.length,
    maxTime: Math.max(...durations),
  };
};

export const parseTrainingData = (training: Training): TrainingStats | null => {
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
