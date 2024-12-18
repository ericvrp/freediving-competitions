/**
 * CLI script for scraping competition data
 * Usage: bun scripts/scrape.ts [organization]
 * organization is optional, defaults to 'all'
 */

import { type CompetitionOrganization } from "@/types/Competition";
import { scrapeCompetitions } from "../scrapers";

const main = async () => {
  try {
    const organization =
      process.argv[2]?.toUpperCase() as CompetitionOrganization;
    const competitions = await scrapeCompetitions({
      organization,
      monthsOffset: 0,
    });
    console.log(JSON.stringify(competitions, null, 2));
  } catch (error) {
    console.error("Error:", error instanceof Error ? error.message : error);
    process.exit(1);
  }
};

main();
