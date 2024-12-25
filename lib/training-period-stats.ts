import { Training } from "@/types/Training";
import { TrainingPeriodStats } from "@/types/TrainingPeriodStats";
import { computeTrainingStats } from "./training-stats";

export const computeTrainingPeriodStats = (
  trainings: Training[]
): TrainingPeriodStats => {
  const trainingPeriodStats: TrainingPeriodStats = {
    nSessions: 0,
    nSessionTypes: 0,
    totalTrainingDuration: 0,
    totalBreathholdDuration: 0,
    nBreathholds: 0,
  };

  trainings.forEach((training) => {
    const trainingStats = computeTrainingStats(training);
    if (!trainingStats) return; // skip unidentified training sessions

    trainingPeriodStats.nSessions++;

    trainingPeriodStats.nSessionTypes = 0; // later

    trainingPeriodStats.totalTrainingDuration += Math.floor(
      trainingStats.totalTrainingDuration
    );

    trainingPeriodStats.totalBreathholdDuration += Math.floor(
      trainingStats.totalBreathholdDuration
    );

    trainingPeriodStats.nBreathholds += trainingStats.nBreathholds;
  });

  return trainingPeriodStats;
};
