import { z } from "zod";

export const CompetitionTypeSchema = z.enum(["POOL", "DEPTH", "MIXED"]);
export type CompetitionType = z.infer<typeof CompetitionTypeSchema>;

//
export const CompetitionOrganizationSchema = z.enum(["AIDA", "CMAS"]);
export type CompetitionOrganization = z.infer<
  typeof CompetitionOrganizationSchema
>;

//
export const CompetitionSchema = z.object({
  name: z.string(),
  type: CompetitionTypeSchema,
  organization: CompetitionOrganizationSchema,

  startDate: z.string(), // .date(),
  endDate: z.string(), // .date(),

  url: z.string().url(),
  venue: z.string(),
  location: z.string(),
});

export type Competition = z.infer<typeof CompetitionSchema>;
