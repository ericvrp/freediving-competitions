/**
 * CMAS Competition Scraper
 *
 * This module scrapes competition data from the CMAS website using cheerio.
 * It extracts competition details including name, date, location, and discipline.
 */

import * as cheerio from "cheerio";
import {
  Competition,
  CompetitionType,
  CompetitionTypeSchema,
} from "../types/Competition";
import { TaskParams } from "@/types/ServiceQueueItem";

const CMAS_URL = "https://www.cmas.org";
const EVENT_CALENDAR_URL = `${CMAS_URL}/freediving/calendar.html`;
const CMAS_REQUEST_TIMEOUT_MS = 15_000;

export const scrapeCmasCompetitions = async (
  params: TaskParams,
  competitions: Competition[]
) => {
  try {
    // console.log(`Scrape from ${params.organization}`);

    // Fetch the HTML content
    const response = await fetch(EVENT_CALENDAR_URL, {
      signal: AbortSignal.timeout(CMAS_REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch CMAS calendar: ${response.statusText}`);
    }
    const html = await response.text();

    // Load HTML content into cheerio
    const $ = cheerio.load(html);

    // Select all event wrappers
    $(".eb-event-wrapper").each((_, element) => {
      const $event = $(element);

      // Extract name
      const name = $event.find(".eb-event-title").text().trim() || "<no name>";

      // Determine competition type
      let type: CompetitionType = "POOL_AND_DEPTH";
      if (
        name.toUpperCase().includes("POOL") ||
        name.toUpperCase().includes("INDOOR")
      ) {
        type = CompetitionTypeSchema.enum.POOL;
      }
      if (name.toUpperCase().includes("DEPTH")) {
        type = CompetitionTypeSchema.enum.DEPTH;
      }

      // Extract and format dates
      const formatDate = (date: string, yearOverride?: string) => {
        const [day, month, year] = date.split("-");
        return `${yearOverride || year}-${month}-${day}`;
      };

      const eventDateTime = $event
        .find(".eb-event-date-time")
        .text()
        .replace(/\n/g, "")
        .replace(/\t/g, "")
        .split(" - ");

      const startDate = formatDate(eventDateTime[0] || "<no event startDate>");
      const endDate = formatDate(
        eventDateTime[1] || "<no event endDate>",
        eventDateTime[0]?.split("-")[2]
      );

      // Extract URL
      const url = `${CMAS_URL}${
        $event.find(".btn.btn-secondary").attr("href") || ""
      }`;

      // Extract location
      const venue = ""; // no venue given on the CMAS calendar
      const location =
        $event
          .find(".eb-event-location")
          .text()
          .replace(/\n/g, "")
          .replace(/\t/g, "")
          .trim() || "<no location>";

      // Create competition object
      const competition: Competition = {
        name,
        type,
        organization: "CMAS",
        startDate,
        endDate,
        url,
        venue,
        location,
      };

      competitions.push(competition);
    });

    return competitions;
  } catch (error) {
    console.error("Error scraping CMAS competitions:", error);
    return competitions;
  }
};
