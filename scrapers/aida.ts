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
      const endDateText = $dates.eq(1).text() || "<no endDate>";
      const startDateParts = startDate.split("-");
      const endDateParts = endDateText.split("-");
      const endDate =
        startDateParts.length === 3 && endDateParts.length === 3
          ? `${startDateParts[0]}-${endDateParts[1]}-${endDateParts[2]}`
          : endDateText;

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
    throw new Error("Error scraping AIDA competitions", { cause: error });
  }
};

//
import fetchCookie from "fetch-cookie";

const fetchWithCookies = fetchCookie(
  fetch,
  new fetchCookie.toughCookie.CookieJar()
); // give each instance its own cookie jar

const BASE_URL = "https://www.aidainternational.org/Events/EventCalendar";
const AIDA_REQUEST_TIMEOUT_MS = 30_000;
const MAX_AIDA_PAGES = 20;
const AIDA_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  Accept:
    "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
  "Accept-Language": "en-US,en;q=0.9",
};

export const fetchAidaCalendar = async (
  year: string = "",
  month: string = ""
) => {
  const signal = AbortSignal.timeout(AIDA_REQUEST_TIMEOUT_MS);
  const initialResponse = await fetchWithCookies(BASE_URL, {
    headers: AIDA_HEADERS,
    signal,
  });
  if (!initialResponse.ok) {
    throw new Error(
      `Failed to load AIDA calendar: ${initialResponse.status} ${initialResponse.statusText}`
    );
  }
  await initialResponse.text();

  const params = {
    event_type_id: "",
    country_id: "", // NL = 152
    year,
    month,
    search_button: "",
  };

  const pages: string[] = [];
  const visitedPages = new Set<string>();
  let page = "1";

  while (!visitedPages.has(page) && visitedPages.size < MAX_AIDA_PAGES) {
    visitedPages.add(page);

    const response =
      page === "1"
        ? await fetchWithCookies(BASE_URL, {
            method: "POST",
            headers: {
              ...AIDA_HEADERS,
              Origin: AIDA_URL,
              Referer: BASE_URL,
            },
            body: new URLSearchParams(params),
            signal,
          })
        : await fetchWithCookies(BASE_URL, {
            method: "POST",
            headers: {
              ...AIDA_HEADERS,
              Referer: `${BASE_URL}#title`,
            },
            body: new URLSearchParams({ change_page: page }),
            signal,
          });

    if (!response.ok) {
      throw new Error(
        `Failed to fetch AIDA calendar page ${page}: ${response.status} ${response.statusText}`
      );
    }

    const html = await response.text();
    pages.push(html);

    const $ = cheerio.load(html);
    const nextPage = $(".pagination-link[title='Next Page']").attr(
      "pagination-target"
    );

    if (!nextPage || visitedPages.has(nextPage)) break;
    page = nextPage;
  }

  return pages.join("\n");
};
