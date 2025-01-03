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
import { TaskParams } from "@/types/ServiceQueueItem";

const AIDA_URL = "https://www.aidainternational.org";
// const EVENT_CALENDAR_URL = `${AIDA_URL}/Events/EventCalendar`;

export const scrapeAidaCompetitions = async (
  params: TaskParams,
  competitions: Competition[]
) => {
  try {
    // Fetch the HTML content
    // const response = await fetch(EVENT_CALENDAR_URL);
    // if (!response.ok) {
    //   throw new Error(`Failed to fetch AIDA calendar: ${response.statusText}`);
    // }
    // const html = await response.text();

    const currentMonth = new Date().getMonth(); // 0..11
    const targetMonth = currentMonth + (params?.monthsOffset || 0);
    const year = new Date().getFullYear() + Math.floor(targetMonth / 12);
    const month = (targetMonth % 12) + 1;
    // console.log(`Scrape ${year}/${month} from ${params.organization}`);

    const html = await fetchAidaCalendar(year.toString(), month.toString());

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

      // only accept likely proper competition formats
      if (
        $a.attr("href") &&
        name !== "<no name>" &&
        startDate !== "<no startDate>" &&
        endDate !== "<no endDate>"
      ) {
        competitions.push(competition);
      }
    });
  } catch (error) {
    console.error("Error scraping AIDA competitions:", error);
  }
};

//
import fetchCookie from "fetch-cookie";

const fetchWithCookies = fetchCookie(
  fetch,
  new fetchCookie.toughCookie.CookieJar()
); // give each instance its own cookie jar

const BASE_URL = "https://www.aidainternational.org/Events/EventCalendar";

export const fetchAidaCalendar = async (
  year: string = "",
  month: string = ""
) => {
  // First load the page normally to get any initial cookies
  // const initialResponse = await fetchWithCookies(BASE_URL);
  // await initialResponse.text(); // consume the response

  // Now make the POST request with minimal form data
  const params = {
    event_type_id: "",
    country_id: "", // NL = 152
    year,
    month,
    search_button: "",
  };
  // console.log(JSON.stringify(params, null, 2));

  const postResponse = await fetchWithCookies(BASE_URL, {
    method: "POST",
    body: new URLSearchParams(params),
  });
  // Ensure POST request is fully complete
  // await postResponse.text();

  // Finally make the GET request to get the filtered data
  const getResponse = await fetchWithCookies(BASE_URL);

  return getResponse.text();
};
