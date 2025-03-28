import { TrainingWithMeta } from "@/types/Training";
import {
  LLMTrainingBreathhold,
  LLMTrainingSession,
  LLMTrainingSessions,
} from "@/types/LLMTrainingSessions";
import { BreathholdInfo } from "@/types/BreathholdInfo";
import { computeTrainingStats } from "@/lib/training-stats";
import { lowestMeasurement, DEFAULT_MINIMUM } from "@/lib/oximeter";

//
export const computeLLMTrainingSessions = (
  trainings: TrainingWithMeta[]
): LLMTrainingSessions => {
  const sessions: LLMTrainingSession[] = trainings.map((training) => {
    const data = JSON.parse(training.data);

    const breathholds: LLMTrainingBreathhold[] = data.breathholdInfo.map(
      (breathhold: BreathholdInfo) => {
        const bh: LLMTrainingBreathhold = {
          duration: breathhold.duration,
          recovery: breathhold.recovery,
          comments: breathhold.comments,
        };

        // augment with optional oximeter measurements
        const samples = breathhold.samples || [];
        const lowestSpo2 = lowestMeasurement(samples, "spo2");
        const lowestHr = lowestMeasurement(samples, "hr");
        const lowestPi = lowestMeasurement(samples, "pi");
        if (
          lowestSpo2 !== DEFAULT_MINIMUM ||
          lowestHr !== DEFAULT_MINIMUM ||
          lowestPi !== DEFAULT_MINIMUM
        ) {
          bh.oximeter = {
            lowestSpo2: lowestSpo2 !== DEFAULT_MINIMUM ? lowestSpo2 : undefined,
            lowestHr: lowestHr !== DEFAULT_MINIMUM ? lowestHr : undefined,
            lowestPi: lowestPi !== DEFAULT_MINIMUM ? lowestPi : undefined,
          };
        }

        return bh;
      }
    );

    const trainingStats = computeTrainingStats(training);

    const session: LLMTrainingSession = {
      created_at: training.created_at,
      type: training.type,
      category: training.category,
      comments: training.comments,
      breathholdStatistics: {
        count: breathholds.length,
        totalBreathholdDuration: trainingStats?.totalBreathholdDuration || 0,
        totalHighQualityBreathholdDuration:
          trainingStats?.totalHighQualityBreathholdDuration || 0,
        minimum: trainingStats?.minTime || 0,
        average: trainingStats?.avgTime || 0,
        maximum: trainingStats?.maxTime || 0,
      },
      breathholds,
    };
    return session;
  });

  const trainingSessions: LLMTrainingSessions = {
    trainingSessionsStatistics: {
      count: sessions.length,
      // note: maybe add totalBreathholdDuration, totalHighQualityBreathholdDuration, min/avg/max (just like per session but now computer over all sessions)
    },
    trainingSessions: sessions,
  };
  // console.log(
  //   JSON.stringify(trainings, null, 2),
  //   "->",
  //   JSON.stringify(trainingSessions, null, 2)
  // );
  // console.dir(trainingSessions);

  return trainingSessions;
};
