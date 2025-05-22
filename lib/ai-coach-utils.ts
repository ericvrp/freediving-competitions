import { type TrainingWithMeta } from "@/types/Training";
import { VisualEffectType } from "@/types/VisualEffectType";
import { computeTrainingStats } from "./training-stats";

import positivePhrases from "@/data/ai-coach/phrases/0. positive.json";

import withoutTrainingSessionsPhrases from "@/data/ai-coach/phrases/1. without-training-sessions.json";
import firstTrainingSessionPhrases from "@/data/ai-coach/phrases/2. first-training-session.json";
import newCategoryPhrases from "@/data/ai-coach/phrases/3. new-category.json";
import longestBreathholdInCategoryPhrases from "@/data/ai-coach/phrases/4. longest-breathhold-in-category.json";
import longestSessionTotalBreathholdInCategoryPhrases from "@/data/ai-coach/phrases/5. longest-session-total-breathhold-in-category.json";
import mostBreathholdsInCategoryPhrases from "@/data/ai-coach/phrases/6. most-breathholds-in-category.json";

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

  //
  const lastSessionTotalBreathholdDuration = lastSessionStats
    ? lastSessionStats.totalBreathholdDuration
    : 0;

  const maxTotalBreathholdDurationInCategory = sessionsStats.reduce(
    (maxDuration, sessionStats) => {
      const currentTotalDuration = sessionStats
        ? sessionStats.totalBreathholdDuration
        : 0;
      return Math.max(maxDuration, currentTotalDuration);
    },
    0
  );

  const isLongestSessionTotalBreathholdInCategory =
    lastSessionTotalBreathholdDuration > 0 &&
    lastSessionTotalBreathholdDuration ===
      maxTotalBreathholdDurationInCategory &&
    sessionsStats.filter(
      (sessionStats) =>
        sessionStats &&
        sessionStats.totalBreathholdDuration ===
          maxTotalBreathholdDurationInCategory
    ).length === 1;

  if (isLongestSessionTotalBreathholdInCategory) {
    return {
      title: pickRandomFrom(positivePhrases),
      message: pickRandomFrom(longestSessionTotalBreathholdInCategoryPhrases),
      effectType: "Confetti",
    };
  }

  // number of breathholds
  const lastSessionBreathholds = lastSessionStats
    ? lastSessionStats.nBreathholds
    : 0;
  const maxBreathholdsInCategory = sessionsStats.reduce(
    (maxBreathholds, sessionStats) => {
      const currentBreathholds = sessionStats ? sessionStats.nBreathholds : 0;
      return Math.max(maxBreathholds, currentBreathholds);
    },
    0
  );

  const isMostBreathholdsInCategory =
    lastSessionBreathholds > 0 &&
    lastSessionBreathholds === maxBreathholdsInCategory &&
    sessionsStats.filter(
      (sessionStats) =>
        sessionStats && sessionStats.nBreathholds === maxBreathholdsInCategory
    ).length === 1;

  if (isMostBreathholdsInCategory) {
    return {
      title: pickRandomFrom(positivePhrases),
      message: pickRandomFrom(mostBreathholdsInCategoryPhrases),
      effectType: "Confetti",
    };
  }

  // lowest heartrate

  // lowest SpO2%

  // nothing special this time
  return { title: "", message: "", effectType: "None" };
};
