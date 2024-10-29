/**
 * Shared scraping functionality for competitions
 * Used by both the API route and CLI script
 */

import {
  type Competition,
  type CompetitionOrganization,
  CompetitionOrganizationSchema,
} from "@/types/Competition";
import { scrapeAidaCompetitions } from "./aida";
import { scrapeCmasCompetitions } from "./cmas";

export const scrapeCompetitions = async (
  organization?: CompetitionOrganization
): Promise<Competition[]> => {
  const allowedOrganizations = Object.keys(CompetitionOrganizationSchema.enum);

  if (organization && !allowedOrganizations.includes(organization)) {
    throw new Error(
      `Invalid organization "${organization}", must be one of: ${allowedOrganizations.join(
        ", "
      )}`
    );
  }

  const competitions: Competition[] = [];

  if (!organization || organization === "AIDA")
    await scrapeAidaCompetitions(competitions);

  if (!organization || organization === "CMAS")
    await scrapeCmasCompetitions(competitions);

  return competitions.sort((a, b) => (a.startDate > b.startDate ? 1 : -1));
};
