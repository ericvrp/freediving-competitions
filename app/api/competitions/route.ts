/**
 * API route handler for scraping competition data
 * GET /api/competitions
 * Returns scraped competition data from AIDA and CMAS
 * Uses Next.js route segment config for 1-minute revalidation
 */

import { scrapeCompetitions } from "@/scrapers";
import { NextResponse } from "next/server";

// Force Next.js to revalidate this route every 1 minutes
export const revalidate = 1 * 60;

export async function GET() {
  try {
    const competitions = await scrapeCompetitions();
    return NextResponse.json(competitions);
  } catch (error) {
    console.error("Error scraping competitions:", error);
    return NextResponse.json(
      { error: "Failed to scrape competition data" },
      { status: 500 }
    );
  }
}
