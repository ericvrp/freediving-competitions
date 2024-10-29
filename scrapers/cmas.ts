import puppeteer from "puppeteer";

import {
  Competition,
  CompetitionType,
  CompetitionTypeSchema,
} from "../types/Competition";

const CMAS_URL = "https://www.cmas.org";
const EVENT_CALENDAR_URL = `${CMAS_URL}/freediving/calendar.html`;

export const scrapeCmasCompetitions = async (competitions: Competition[]) => {
  const browser = await puppeteer.launch({ headless: true });

  const page = await browser.newPage();
  await page.goto(EVENT_CALENDAR_URL);

  const events = await page.$$(".eb-event-wrapper");

  for (const event of events) {
    // console.log(event);

    const name =
      (await (
        await event.$(".eb-event-title")
      )?.evaluate((el) => el.textContent)) || "<no name>";

    let type: CompetitionType = "POOL_AND_DEPTH";
    if (
      name.toUpperCase().includes("POOL") ||
      name.toUpperCase().includes("INDOOR")
    )
      type = CompetitionTypeSchema.enum.POOL;
    if (name.toUpperCase().includes("DEPTH"))
      type = CompetitionTypeSchema.enum.DEPTH;

    const formatDate = (date: string) => {
      const [day, month, year] = date.split("-");
      return `${year}-${month}-${day}`;
    };

    const eventDateTime = await event.$(".eb-event-date-time");
    const eventDateTimeText = (
      await eventDateTime?.evaluate((el) => el.textContent)
    )
      ?.replaceAll("\n", "")
      ?.replaceAll("\t", "")
      .split(" - ") || ["<no event startDate>", "<no event endDate>"];

    const startDate = formatDate(eventDateTimeText[0]);
    const endDate = formatDate(eventDateTimeText[1]);

    const a = await event.$(".btn.btn-secondary");
    const url = `${CMAS_URL}${await a?.evaluate((el) =>
      el.getAttribute("href")
    )}`;

    const venue = ""; // no venue given on the CMAS caleandar
    const location =
      (
        await (
          await event.$(".eb-event-location")
        )?.evaluate((el) => el.textContent)
      )
        ?.replaceAll("\n", "")
        ?.replaceAll("\t", "") || "<no location>";

    const competition: Competition = {
      name,
      type,
      organization: "CMAS", // hardcoded

      startDate,
      endDate,

      url,
      venue,
      location,
    };
    competitions.push(competition);
  } // next event

  await browser.close();
};
