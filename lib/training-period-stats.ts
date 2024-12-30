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
    totalHighQualityBreathholdDuration: 0,
    nBreathholds: 0,
  };

  const sessionTypes = new Set();

  trainings.forEach((training) => {
    const trainingStats = computeTrainingStats(training);
    if (!trainingStats) return; // skip unidentified training sessions

    trainingPeriodStats.nSessions++;

    if (training.comments) {
      sessionTypes.add(training.comments.split(" ")[0].trim());
    }

    trainingPeriodStats.nSessionTypes = 0; // later

    trainingPeriodStats.totalTrainingDuration += Math.floor(
      trainingStats.totalTrainingDuration
    );

    trainingPeriodStats.totalBreathholdDuration += Math.floor(
      trainingStats.totalBreathholdDuration
    );

    trainingPeriodStats.totalHighQualityBreathholdDuration += Math.floor(
      trainingStats.totalHighQualityBreathholdDuration
    );

    trainingPeriodStats.nBreathholds += trainingStats.nBreathholds;
  });

  trainingPeriodStats.nSessionTypes = sessionTypes.size;
  // console.log("sessionTypes", sessionTypes);

  return trainingPeriodStats;
};
