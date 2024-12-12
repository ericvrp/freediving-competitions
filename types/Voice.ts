import { z } from "zod";

import { Selectable } from "@/components/select-generic";

export const VoiceSchema = z.enum([
  "None",
  "Onyx", //  english male
  // "Chantal", // english female
  //  "Kimberly", // english female
  // "Matthew" // english male
]);
export type Voice = z.infer<typeof VoiceSchema>;

export const VoiceSelectables: Selectable[] = Object.keys(VoiceSchema.enum).map(
  (voice) => ({
    id: voice,
    name: voice,
  })
);
