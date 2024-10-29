/**
 * AIDA Competition Scraper
 *
 * This module scrapes competition data from the AIDA website using cheerio.
 * It extracts competition details including name, dates, location, and type.
 */

import * as cheerio from "cheerio";
import {
  type Competition,
  type CompetitionType,
  CompetitionTypeSchema,
} from "@/types/Competition";

const AIDA_URL = "https://www.aidainternational.org";
const EVENT_CALENDAR_URL = `${AIDA_URL}/Events/EventCalendar`;

export const scrapeAidaCompetitions = async (competitions: Competition[]) => {
  try {
    // Fetch the HTML content
    const response = await fetch(EVENT_CALENDAR_URL);
    if (!response.ok) {
      throw new Error(`Failed to fetch AIDA calendar: ${response.statusText}`);
    }
    const html = await response.text();

    // Load HTML content into cheerio
    const $ = cheerio.load(html);

    // Select all competition events
    $(".eventcalendar__events__single").each((_, element) => {
      const $event = $(element);
      const $a = $event.find("a");

      // Extract URL
      const url = `${AIDA_URL}${$a.attr("href")}`;

      // Extract name
      const name = $a.find("strong").text() || "<no name>";

      // Extract and parse type
      const typeText =
        $event.find(".eventcalendar__events__single__type").text() ||
        "<no type>";
      let type: CompetitionType = CompetitionTypeSchema.enum.POOL_AND_DEPTH;
      if (typeText.toUpperCase().includes("POOL")) {
        type = CompetitionTypeSchema.enum.POOL;
      }
      if (typeText.toUpperCase().includes("DEPTH")) {
        type = CompetitionTypeSchema.enum.DEPTH;
      }

      // Extract venue and location
      const $city = $event.find(".eventcalendar__events__single__city");
      const venue = $city.find("strong").text() || "<no venue>";
      const location = $city.text().split("\n")[2]?.trim() || "<no location>";

      // Extract dates
      const $dates = $event.find(".eventcalendar__events__single__country");
      const startDate = $dates.eq(0).text() || "<no startDate>";
      const endDate = $dates.eq(1).text() || "<no endDate>";

      // Create competition object
      const competition: Competition = {
        name,
        type,
        organization: "AIDA",
        startDate,
        endDate,
        url,
        venue,
        location,
      };

      competitions.push(competition);
    });
  } catch (error) {
    console.error("Error scraping AIDA competitions:", error);
  }
};
