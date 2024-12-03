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

  const scrapers: unknown[] = [];
  const competitions: Competition[] = [];

  const startTime = Date.now();

  if (!organization || organization === "AIDA") {
    scrapers.push(scrapeAidaCompetitions(competitions));
  }

  if (!organization || organization === "CMAS") {
    scrapers.push(scrapeCmasCompetitions(competitions));
  }

  await Promise.all(scrapers);
  // console.log(`Scraping took ${Date.now() - startTime}ms`);

  return competitions.sort((a, b) => (a.startDate > b.startDate ? 1 : -1));
};
