import { type TrainingWithMeta } from "@/types/Training";
import { VisualEffectType } from "@/types/VisualEffectType";
import { computeTrainingStats } from "./training-stats";

import positivePhrases from "@/data/ai-coach/phrases/0. positive.json";

import withoutTrainingSessionsPhrases from "@/data/ai-coach/phrases/1. without-training-sessions.json";
import firstTrainingSessionPhrases from "@/data/ai-coach/phrases/2. first-training-session.json";
import newCategoryPhrases from "@/data/ai-coach/phrases/3. new-category.json";
import longestBreathholdInCategoryPhrases from "@/data/ai-coach/phrases/4. longest-breathhold-in-category.json";
import highestAverageBreathholdInCategoryPhrases from "@/data/ai-coach/phrases/5. highest-average-breathhold-in-category.json";
import highestMinimumBreathholdInCategoryPhrases from "@/data/ai-coach/phrases/6. highest-minimum-breathhold-in-category.json";
import longestSessionTotalBreathholdInCategoryPhrases from "@/data/ai-coach/phrases/7. longest-session-total-breathhold-in-category.json";
import mostBreathholdsInCategoryPhrases from "@/data/ai-coach/phrases/8. most-breathholds-in-category.json";
import { PartyTimeSettings } from "@/types/PartyTime";

//
const pickRandomFrom = (phrases: string[]) => {
  return phrases[Math.floor(Math.random() * phrases.length)];
};

//
export type PartyTimeReason =
  | ""
  | "Welcome!"
  | "First training session"
  | "New category"
  | "Longest breathhold in category"
  | "Highest average breathhold in category"
  | "Highest minimum breathhold in category"
  | "Longest session in category"
  | "Most breathholds in category";

export type PartyTimeResult = {
  reason: PartyTimeReason; // printable reason
  title: string; // motivational phrase
  message: string; // reason specific phrase
  effectType: VisualEffectType;
};

//
export const getPartyTime = (
  trainingData: TrainingWithMeta[],
  partyTimeSettings: PartyTimeSettings
): PartyTimeResult => {
  // console.log(`getPartyTime ${trainingData.length} sessions`);

  if (!partyTimeSettings.isEnabled) {
    return { reason: "", title: "", message: "", effectType: "None" };
  }

  // no training sessions
  if (trainingData.length === 0) {
    return {
      reason: "Welcome!",
      title: pickRandomFrom(withoutTrainingSessionsPhrases),
      message: "Start by clicking the 💪🏻 Train button above.",
      effectType: "None",
    };
  }

  const effectType = partyTimeSettings.visualEffect;

  // first training session
  if (trainingData.length === 1) {
    return {
      reason: "First training session",
      title: pickRandomFrom(positivePhrases),
      message: pickRandomFrom(firstTrainingSessionPhrases),
      effectType,
    };
  }

  // category is required to compute the stats (early exit here)
  const last = trainingData[0];
  if (!last.category) {
    return { reason: "", title: "", message: "", effectType: "None" };
  }

  // new category
  const trainingDataWithLastCategory = trainingData.filter(
    (training) => training.category === last.category
  );

  if (trainingDataWithLastCategory.length == 1) {
    return {
      reason: "New category",
      title: pickRandomFrom(positivePhrases),
      message: pickRandomFrom(newCategoryPhrases),
      effectType,
    };
  }

  // longest breathhold in category
  const sessionsStats = trainingDataWithLastCategory.map((trainingSession) =>
    computeTrainingStats(trainingSession)
  );

  const lastSessionStats = sessionsStats[0];

  const isNewRecord = (
    reason: PartyTimeReason,
    key:
      | "maxTime"
      | "avgTime"
      | "minTime"
      | "totalBreathholdDuration"
      | "nBreathholds",
    messagePhrases: string[]
  ): PartyTimeResult | null => {
    const lastSessionValue = lastSessionStats ? lastSessionStats[key] : 0;

    const maxValueInCategory = sessionsStats.reduce((max, sessionStats) => {
      const currentValue = sessionStats ? sessionStats[key] : 0;
      return Math.max(max, currentValue);
    }, 0);

    const isRecord =
      lastSessionValue > 0 &&
      lastSessionValue === maxValueInCategory &&
      sessionsStats.filter(
        (sessionStats) =>
          sessionStats && sessionStats[key] === maxValueInCategory
      ).length === 1;

    if (isRecord) {
      return {
        reason,
        title: pickRandomFrom(positivePhrases),
        message: pickRandomFrom(messagePhrases),
        effectType,
      };
    }
    return null;
  };

  let result;
  result = isNewRecord(
    "Longest breathhold in category",
    "maxTime",
    longestBreathholdInCategoryPhrases
  );
  if (result) return result;

  result = isNewRecord(
    "Highest average breathhold in category",
    "avgTime",
    highestAverageBreathholdInCategoryPhrases
  );
  if (result) return result;

  result = isNewRecord(
    "Highest minimum breathhold in category",
    "minTime",
    highestMinimumBreathholdInCategoryPhrases
  );
  if (result) return result;

  result = isNewRecord(
    "Longest session in category",
    "totalBreathholdDuration",
    longestSessionTotalBreathholdInCategoryPhrases
  );
  if (result) return result;

  result = isNewRecord(
    "Most breathholds in category",
    "nBreathholds",
    mostBreathholdsInCategoryPhrases
  );
  if (result) return result;

  // TODO: lowest heartrate

  // TODO: lowest SpO2%

  // do not show anything if no condition is met
  return { reason: "", title: "", message: "", effectType: "None" };
};
