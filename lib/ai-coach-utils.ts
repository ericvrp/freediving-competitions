import { TrainingWithMeta } from "@/types/Training";
import { VisualEffectType } from "@/types/VisualEffectType";
import positivePhrases from "@/data/ai-coach/phrases/positive.json";
// import negativePhrases from "@/data/ai-coach/phrases/negative.json";
// import neutralPhrases from "@/data/ai-coach/phrases/neutral.json";
import withoutTrainingSessions from "@/data/ai-coach/phrases/without-training-sessions.json";
import firstTrainingSessionPhrases from "@/data/ai-coach/phrases/first-training-session.json";

export type PartyTimeResult = {
  title: string;
  message: string;
  effectType: VisualEffectType;
};

export const getPartyTime = (
  trainingData: TrainingWithMeta[]
): PartyTimeResult => {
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

  if (trainingData.length === 0) {
    return {
      title: withoutTrainingSessionsPhrase,
      message: "",
      effectType: "None",
    };
  }

  if (trainingData.length === 1) {
    return {
      title: positivePhrase,
      message: firstTrainingSessionPhrase,
      effectType: "Confetti",
    };
  }

  const last = trainingData[0];
  if (last.comments === "Confetti!") {
    return {
      title: positivePhrase,
      message: "Party Time!!",
      effectType: "Confetti",
    };
  }

  // nothing special this time
  return { title: "", message: "", effectType: "None" };
};
