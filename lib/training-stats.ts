import { Training } from "@/types/Training";
import { AdaptiveRecoveryTraining } from "@/types/Training";

interface TrainingStats {
  totalTrainingDuration: number;
  nBreathholds: number;
  totalBreathholdDuration: number;
  totalHighQualityBreathholdDuration: number;
  minTime: number;
  avgTime: number;
  maxTime: number;
}

export const HIGH_QUALITY = 0.9; // considered high quality when breathhold duration at least this factor of max in session

export const calculateAdaptiveRecoveryStats = (
  data: AdaptiveRecoveryTraining
): TrainingStats => {
  const breathholds = data.breathholdInfo;
  const durations = breathholds.map((b) => b.duration);
  const maxTime = Math.max(...durations);

  if (durations.length === 0) {
    return {
      totalTrainingDuration: 0,
      nBreathholds: 0,
      totalBreathholdDuration: 0,
      totalHighQualityBreathholdDuration: 0,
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
    nBreathholds: breathholds.length,
    totalBreathholdDuration: durations.reduce((a, b) => a + b, 0),
    totalHighQualityBreathholdDuration: durations
      .filter((d) => d > maxTime * HIGH_QUALITY)
      .reduce((a, b) => a + b, 0),
    minTime: Math.min(...durations),
    avgTime: durations.reduce((a, b) => a + b, 0) / durations.length,
    maxTime,
  };
};

export const computeTrainingStats = (
  training: Training
): TrainingStats | null => {
  try {
    const data = JSON.parse(training.data);
    if (
      training.type === "adaptive recovery" ||
      training.type === "minimal recovery"
    ) {
      return calculateAdaptiveRecoveryStats(data);
    }
    return null;
  } catch (e) {
    console.error("Error parsing training data:", e);
    return null;
  }
};
