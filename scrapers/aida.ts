import puppeteer from "puppeteer";

import { Competition } from "../types/Competition";

export const scraper = async (competitions: Competition[]) => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.goto("https://www.aidainternational.org/Events/EventCalendar");

  //

  await browser.close();
};
