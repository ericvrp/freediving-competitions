/**
 * API route handler for scraping competition data
 * GET /api/scrape
 * Returns scraped competition data from AIDA and CMAS
 * Uses Next.js route segment config for 5-minute revalidation
 */

import { scrapeCompetitions } from "@/scrapers";
import { NextResponse } from "next/server";

// Force Next.js to revalidate this route every 5 minutes
export const revalidate = 300;

export async function GET() {
  try {
    return NextResponse.json({ serverTimestamp: new Date().toISOString() });

    // const competitions = await scrapeCompetitions();
    // return NextResponse.json(competitions);
  } catch (error) {
    console.error("Error scraping competitions:", error);
    return NextResponse.json(
      { error: "Failed to scrape competition data" },
      { status: 500 }
    );
  }
}
