import puppeteer from "puppeteer";

import { Competition } from "../types/Competition";

export const scrapeCmasCompetitions = async (competitions: Competition[]) => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.goto("https://www.cmas.org/freediving/calendar.html");

  //

  await browser.close();
};
