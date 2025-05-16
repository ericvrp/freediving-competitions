import { z } from "zod";
import { Selectable } from "@/components/select-generic";

export const VisualEffectTypeSchema = z.enum([
  "None",
  "Confetti",
  "Bubbles",
  "WaterCaustics",
  "Coral",
  // Add other effect types as they are implemented
]);
export type VisualEffectType = z.infer<typeof VisualEffectTypeSchema>;

export const VisualEffectTypeSelectables: Selectable[] = Object.keys(
  VisualEffectTypeSchema.enum
).map((effect) => ({
  id: effect,
  name: effect,
}));
