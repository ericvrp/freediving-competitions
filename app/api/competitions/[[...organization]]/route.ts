/**
 * API Route for retrieving freediving competition data
 * Supports filtering by organization (AIDA/CMAS)
 * Usage:
 * - /api/competitions - returns all competitions
 * - /api/competitions/aida - returns AIDA competitions
 * - /api/competitions/cmas - returns CMAS competitions
 *
 * Caching:
 * - Results are cached for 1 hour
 * - Cache is revalidated when expired
 */

import { NextRequest, NextResponse } from "next/server";
import { scrapeCompetitions } from "@/scrapers";
import { type CompetitionOrganization } from "@/types/Competition";

const CACHE_MAX_AGE = 3600; // 1 hour in seconds

export async function GET(
  request: NextRequest,
  { params }: { params: { organization?: string[] } }
) {
  try {
    // Get optional organization from the dynamic route parameter
    const organization =
      params.organization?.[0]?.toUpperCase() as CompetitionOrganization;

    const competitions = await scrapeCompetitions(organization);

    // Create response with cache headers
    const response = NextResponse.json({ competitions });

    // Set cache control headers
    response.headers.set(
      "Cache-Control",
      `s-maxage=${CACHE_MAX_AGE}, stale-while-revalidate`
    );

    return response;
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
