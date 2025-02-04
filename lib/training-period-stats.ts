import { TrainingWithMeta } from "@/types/Training";
import { TrainingPeriodStats } from "@/types/TrainingPeriodStats";
import { computeTrainingStats } from "./training-stats";

export const computeTrainingPeriodStats = (
  trainings: TrainingWithMeta[]
): TrainingPeriodStats => {
  const trainingPeriodStats: TrainingPeriodStats = {
    nSessions: 0,
    nCategories: 0,
    // totalTrainingDuration: 0,
    totalBreathholdDuration: 0,
    totalHighQualityBreathholdDuration: 0,
    nBreathholds: 0,
  };

  const categories = new Set();

  trainings.forEach((training) => {
    const trainingStats = computeTrainingStats(training);
    if (!trainingStats) return; // skip unidentified training sessions

    trainingPeriodStats.nSessions++;

    categories.add(
      `${training.type}/${training.category || "unspecified-category"}`
    );

    trainingPeriodStats.nCategories = 0;

    // trainingPeriodStats.totalTrainingDuration += Math.floor(
    //   trainingStats.totalTrainingDuration
    // );

    trainingPeriodStats.totalBreathholdDuration += Math.floor(
      trainingStats.totalBreathholdDuration
    );

    trainingPeriodStats.totalHighQualityBreathholdDuration += Math.floor(
      trainingStats.totalHighQualityBreathholdDuration
    );

    trainingPeriodStats.nBreathholds += trainingStats.nBreathholds;
  });

  trainingPeriodStats.nCategories = categories.size;
  // console.log("categories", categories);

  return trainingPeriodStats;
};
