import { z } from "zod";

export const CompetitionSchema = z.object({
  startDate: z.date(),
  endDate: z.date(),
  url: z.string().url(),
  type: z.enum(["POOL", "DEPTH", "ALL"]),
  country: z.string(),
});

export type Competition = z.infer<typeof CompetitionSchema>;
