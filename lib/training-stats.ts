import { TrainingType, TrainingWithMeta } from "@/types/Training";
import { AdaptiveRecoveryTraining } from "@/types/Training";

interface TrainingStats {
  type: TrainingType;
  category: string;
  comments: string;
  created_at: string;
  // totalTrainingDuration: number;
  nBreathholds: number;
  totalBreathholdDuration: number;
  totalHighQualityBreathholdDuration: number;
  minTime: number;
  avgTime: number;
  maxTime: number;
}

export const HIGH_QUALITY = 0.9; // considered high quality when breathhold duration at least this factor of max in session

export const calculateAdaptiveRecoveryStats = (
  training: TrainingWithMeta
): TrainingStats => {
  const data: AdaptiveRecoveryTraining = JSON.parse(training.data);

  const breathholds = data.breathholdInfo;
  const durations = breathholds.map((b) => b.duration);

  const nBreathholds = breathholds.length;
  const totalBreathholdDuration = durations.reduce((a, b) => a + b, 0);
  /*
  const totalTrainingDuration =
    // STARTCOMMENT trainingType === "minimal recovery"
    //  ? totalBreathholdDuration
    //  : ENDCOMMENT (new Date(breathholds[breathholds.length - 1].timestamp).getTime() -
      new Date(breathholds[0].timestamp).getTime()) /
      1000 +
    durations[0]; // because timestamp is actually when we save at the end of a breathhold, not the start
  */
  const minTime = Math.min(...durations);
  const maxTime = Math.max(...durations);
  const avgTime = durations.reduce((a, b) => a + b, 0) / durations.length;
  const totalHighQualityBreathholdDuration = durations
    .filter((d) => d > maxTime * HIGH_QUALITY)
    .reduce((a, b) => a + b, 0);

  return {
    created_at: training.created_at,
    type: training.type,
    category: training.category,
    comments: training.comments,
    // totalTrainingDuration,
    nBreathholds,
    totalBreathholdDuration,
    totalHighQualityBreathholdDuration,
    minTime,
    avgTime,
    maxTime,
  };
};

export const computeTrainingStats = (
  training: TrainingWithMeta
): TrainingStats | null => {
  try {
    if (
      training.type === "manual" ||
      training.type === "adaptive recovery" ||
      training.type === "minimal recovery"
    ) {
      return calculateAdaptiveRecoveryStats(training);
    }
    return null;
  } catch (e) {
    console.error("Error parsing training data:", e);
    return null;
  }
};
