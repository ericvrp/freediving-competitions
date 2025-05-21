import { type TrainingWithMeta } from "@/types/Training";
import { VisualEffectType } from "@/types/VisualEffectType";

import positivePhrases from "@/data/ai-coach/phrases/positive.json";
// import negativePhrases from "@/data/ai-coach/phrases/negative.json";
// import neutralPhrases from "@/data/ai-coach/phrases/neutral.json";
import withoutTrainingSessions from "@/data/ai-coach/phrases/without-training-sessions.json";
import firstTrainingSessionPhrases from "@/data/ai-coach/phrases/first-training-session.json";
import newCategoryPhrases from "@/data/ai-coach/phrases/new-category.json";

export type PartyTimeResult = {
  title: string;
  message: string;
  effectType: VisualEffectType;
};

export const getPartyTime = (
  trainingData: TrainingWithMeta[]
): PartyTimeResult => {
  // console.log(`getPartyTime ${trainingData.length} sessions`);

  //
  const positivePhrase =
    positivePhrases[Math.floor(Math.random() * positivePhrases.length)];
  // const negativePhrase =
  //   negativePhrases[Math.floor(Math.random() * negativePhrases.length)];
  // const neutralPhrase =
  //   neutralPhrases[Math.floor(Math.random() * neutralPhrases.length)];
  const withoutTrainingSessionsPhrase =
    withoutTrainingSessions[
      Math.floor(Math.random() * withoutTrainingSessions.length)
    ];
  const firstTrainingSessionPhrase =
    firstTrainingSessionPhrases[
      Math.floor(Math.random() * firstTrainingSessionPhrases.length)
    ];
  const newCategoryPhrase =
    newCategoryPhrases[Math.floor(Math.random() * newCategoryPhrases.length)];

  //
  if (trainingData.length === 0) {
    return {
      title: withoutTrainingSessionsPhrase,
      message: "",
      effectType: "None",
    };
  }

  //
  if (trainingData.length === 1) {
    return {
      title: positivePhrase,
      message: firstTrainingSessionPhrase,
      effectType: "Confetti",
    };
  }

  //
  const last = trainingData[0];
  if (last.comments === "Party Time!") {
    return {
      title: positivePhrase,
      message: last.comments,
      effectType: "Confetti",
    };
  }

  //
  if (!last.category) {
    return { title: "", message: "", effectType: "None" };
  }

  //
  const nTimesLastCategory = trainingData.filter(
    (training) => training.category === last.category
  ).length;
  if (nTimesLastCategory == 1) {
    return {
      title: positivePhrase,
      message: newCategoryPhrase,
      effectType: "Confetti",
    };
  }

  // category-longest-breathhold.json
  console.log(last.data);

  // category-longest-session-total-breathhold.json

  // lowest heartrate

  // lowest SpO2%

  // nothing special this time
  return { title: "", message: "", effectType: "None" };
};
