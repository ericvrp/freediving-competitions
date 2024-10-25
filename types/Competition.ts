import { z } from "zod";

export const CompetitionSchema = z.object({
  name: z.string(),
  type: z.enum(["POOL", "DEPTH", "ALL"]),

  startDate: z.date(),
  endDate: z.date(),

  url: z.string().url(),
  venue: z.string(),
  location: z.string(),
});

export type Competition = z.infer<typeof CompetitionSchema>;
