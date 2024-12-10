import { Selectable } from "@/components/select-generic";
import { z } from "zod";

//
export const TimerVisualTypeSchema = z.enum([
  "Text",
  "Images",
  //  "Flip"
]);
export type TimerVisualType = z.infer<typeof TimerVisualTypeSchema>;

export const TimerVisualTypeSelectables: Selectable[] = Object.keys(
  TimerVisualTypeSchema.enum
).map((provider) => ({
  id: provider,
  name: provider,
}));
