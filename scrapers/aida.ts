import puppeteer from "puppeteer";

import {
  type Competition,
  type CompetitionType,
  CompetitionTypeSchema,
} from "../types/Competition";

const AIDA_URL = "https://www.aidainternational.org";
const EVENT_CALENDAR_URL = `${AIDA_URL}/Events/EventCalendar`;

export const scraper = async (competitions: Competition[]) => {
  const browser = await puppeteer.launch({ headless: true });

  const page = await browser.newPage();
  await page.goto(EVENT_CALENDAR_URL);

  const events = await page.$$(".eventcalendar__events__single");

  for (const event of events) {
    // console.log(event);

    const a = await event.$("a");

    const url = `${AIDA_URL}${await a?.evaluate((el) =>
      el.getAttribute("href")
    )}`;
    // this gives the same result
    // const url = await (await a?.getProperty("href"))?.jsonValue();
    // console.log("url", url);

    const name =
      (await (await a?.$("strong"))?.evaluate((el) => el.textContent)) ||
      "<no name>";

    const event_type = await event.$(".eventcalendar__events__single__type");
    const typeText =
      (await event_type?.evaluate((el) => el.textContent)) || "<no type>";
    let type: CompetitionType = CompetitionTypeSchema.enum.ALL;
    if (typeText.toUpperCase().includes("POOL"))
      type = CompetitionTypeSchema.enum.POOL;
    if (typeText.toUpperCase().includes("DEPTH"))
      type = CompetitionTypeSchema.enum.DEPTH;

    const event_city = await event.$(".eventcalendar__events__single__city");
    const venue =
      (await (
        await event_city?.$("strong")
      )?.evaluate((el) => el.textContent)) || "<no venue>";

    const location =
      (await event_city?.evaluate((el) => el.textContent))
        ?.split("\n")[2]
        ?.trim() || "<no location>";

    const competition: Competition = {
      name,
      type,
      organization: "AIDA", // hardcoded

      startDate: new Date("2000-01-01"), // TODO
      endDate: new Date("2000-01-01"), // TODO

      url,
      venue,
      location,
    };
    competitions.push(competition);
  }

  await browser.close();
};
