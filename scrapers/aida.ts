import puppeteer from "puppeteer";

import { Competition } from "../types/Competition";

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

    const competition: Competition = {
      name,
      type: "POOL",

      startDate: new Date("2000-01-01"),
      endDate: new Date("2000-01-01"),

      url,
      venue: "<venue goes here>",
      location: "<location goes here>",
    };
    competitions.push(competition);

    // const event_page = await browser.newPage();
    // await event_page.goto(event_url);
  }

  await browser.close();
};
