import { type TrainingWithMeta } from "@/types/Training";
import { VisualEffectType } from "@/types/VisualEffectType";
import { computeTrainingStats } from "./training-stats";

import positivePhrases from "@/data/ai-coach/phrases/positive.json";
import withoutTrainingSessionsPhrases from "@/data/ai-coach/phrases/without-training-sessions.json";
import firstTrainingSessionPhrases from "@/data/ai-coach/phrases/first-training-session.json";
import newCategoryPhrases from "@/data/ai-coach/phrases/new-category.json";
import longestBreathholdInCategoryPhrases from "@/data/ai-coach/phrases/longest-breathhold-in-category.json";

//
export type PartyTimeResult = {
  title: string;
  message: string;
  effectType: VisualEffectType;
};

//
export const getPartyTime = (
  trainingData: TrainingWithMeta[]
): PartyTimeResult => {
  // console.log(`getPartyTime ${trainingData.length} sessions`);

  const pickRandomFrom = (phrases: string[]) => {
    return phrases[Math.floor(Math.random() * phrases.length)];
  };

  //
  // const positivePhrase =
  //   positivePhrases[Math.floor(Math.random() * positivePhrases.length)];
  // const withoutTrainingSessionsPhrase =
  //   withoutTrainingSessions[
  //     Math.floor(Math.random() * withoutTrainingSessions.length)
  //   ];
  // const firstTrainingSessionPhrase =
  //   firstTrainingSessionPhrases[
  //     Math.floor(Math.random() * firstTrainingSessionPhrases.length)
  //   ];
  // const newCategoryPhrase =
  //   newCategoryPhrases[Math.floor(Math.random() * newCategoryPhrases.length)];

  //
  if (trainingData.length === 0) {
    return {
      title: pickRandomFrom(withoutTrainingSessionsPhrases),
      message: "",
      effectType: "None",
    };
  }

  //
  if (trainingData.length === 1) {
    return {
      title: pickRandomFrom(positivePhrases),
      message: pickRandomFrom(firstTrainingSessionPhrases),
      effectType: "Confetti",
    };
  }

  //
  const last = trainingData[0];
  if (last.comments === "Party Time!") {
    return {
      title: pickRandomFrom(positivePhrases),
      message: last.comments,
      effectType: "Confetti",
    };
  }

  // we want the category for most coach replies so exit when we don't have one
  if (!last.category) {
    return { title: "", message: "", effectType: "None" };
  }

  //
  const trainingDataWithLastCategory = trainingData.filter(
    (training) => training.category === last.category
  );

  if (trainingDataWithLastCategory.length == 1) {
    return {
      title: pickRandomFrom(positivePhrases),
      message: pickRandomFrom(newCategoryPhrases),
      effectType: "Confetti",
    };
  }

  //
  const sessionsStats = trainingDataWithLastCategory.map((trainingSession) =>
    computeTrainingStats(trainingSession)
  );

  //
  const lastSessionStats = sessionsStats[0];
  const lastBreathholdMaxTime = lastSessionStats ? lastSessionStats.maxTime : 0;

  const maxBreathholdMaxTimeInCategory = sessionsStats.reduce(
    (maxTime, sessionStats) => {
      const currentMaxTime = sessionStats ? sessionStats.maxTime : 0;
      return Math.max(maxTime, currentMaxTime);
    },
    0
  );

  const isLongestBreathholdInCategory =
    lastBreathholdMaxTime > 0 &&
    lastBreathholdMaxTime === maxBreathholdMaxTimeInCategory &&
    sessionsStats.filter(
      (sessionStats) =>
        sessionStats && sessionStats.maxTime === maxBreathholdMaxTimeInCategory
    ).length === 1;

  if (isLongestBreathholdInCategory) {
    return {
      title: pickRandomFrom(positivePhrases),
      message: pickRandomFrom(longestBreathholdInCategoryPhrases),
      effectType: "Confetti",
    };
  }

  // longest-session-total-breathhold-in-category

  // lowest heartrate

  // lowest SpO2%

  // nothing special this time
  return { title: "", message: "", effectType: "None" };
};
