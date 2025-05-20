import { TrainingWithMeta } from "@/types/Training";
import { VisualEffectType } from "@/types/VisualEffectType";

export type PartyTimeResult = {
  message: string;
  effectType: VisualEffectType;
};

export const getPartyTime = (
  editedTraining: TrainingWithMeta
): PartyTimeResult => {
  if (editedTraining.comments === "Bubbles!") {
    return { message: "🪩 Congratulations!", effectType: "Bubbles" };
  }

  if (editedTraining.comments === "Confetti!") {
    return { message: "🎊 Congratulations!", effectType: "Confetti" };
  }

  if (editedTraining.comments === "Eels!") {
    return { message: "🥳 Congratulations!", effectType: "Eels" };
  }

  if (editedTraining.comments === "WaterCaustics!") {
    return { message: "🎉 Congratulations!", effectType: "WaterCaustics" };
  }

  return { message: "", effectType: "None" };
};
