/**
 * Shared scraping functionality for competitions
 * Used by both the API route and CLI script
 */

import {
  type Competition,
  CompetitionOrganizationSchema,
} from "@/types/Competition";
import { scrapeAidaCompetitions } from "./aida";
import { scrapeCmasCompetitions } from "./cmas";
import { TaskParams } from "@/types/ServiceQueueItem";

export const scrapeCompetitions = async (
  params: TaskParams
): Promise<Competition[]> => {
  const { organization } = params;
  // console.log(`scrapeCompetitions params: ${JSON.stringify(params)}`);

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
    scrapers.push(scrapeAidaCompetitions(params, competitions));
  }

  if (!organization || organization === "CMAS") {
    scrapers.push(scrapeCmasCompetitions(params, competitions));
  }

  await Promise.all(scrapers);
  // console.log(`Scraping took ${Date.now() - startTime}ms`);

  return competitions.sort((a, b) => (a.startDate > b.startDate ? 1 : -1));
};
