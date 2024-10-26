/**
 * API Route for retrieving freediving competition data
 * Supports filtering by organization (AIDA/CMAS)
 * Usage:
 * - /api/competitions - returns all competitions
 * - /api/competitions/aida - returns AIDA competitions
 * - /api/competitions/cmas - returns CMAS competitions
 */

import { NextRequest, NextResponse } from "next/server";
import { scrapeCompetitions } from "@/scrapers";
import { type CompetitionOrganization } from "@/types/Competition";

export async function GET(
  request: NextRequest,
  { params }: { params: { organization?: string[] } }
) {
  try {
    // Get optional organization from the dynamic route parameter
    const organization =
      params.organization?.[0]?.toUpperCase() as CompetitionOrganization;

    const competitions = await scrapeCompetitions(organization);
    return NextResponse.json({ competitions });
  } catch (error) {
    console.error("Scraping error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to scrape competition data",
      },
      { status: 500 }
    );
  }
}
