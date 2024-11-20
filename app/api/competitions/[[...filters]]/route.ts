/**
 * API route handler for scraping competition data
 * GET /api/competitions/[[...filters]]
 * Returns scraped competition data from AIDA and CMAS
 * Accepts optional path filters after /competitions/
 *
 * Uses Next.js route segment config for 1-minute revalidation
 */

import { createDatabaseClient } from "@/lib/db";
import { notifyAboutThisCompetition } from "@/lib/notifyAboutThisCompetition";
import { FilterSchema } from "@/types/FilterSubscription";
import { NextResponse } from "next/server";

// Force Next.js to revalidate this route every 1 minutes
export const revalidate = 1 * 60;

export async function GET(
  request: Request,
  { params }: { params: { filters: string[] } }
) {
  try {
    const filters = params.filters?.length
      ? FilterSchema.parse(JSON.parse(decodeURIComponent(params.filters[0])))
      : null;

    // console.log(
    //   `Scraping competitions at ${new Date().toISOString()} with filters ${JSON.stringify(
    //     filters
    //   )}`
    // );

    const db = await createDatabaseClient();
    const allCompetitions = await db.getAllCompetitions();
    let competitions = [];
    if (filters) {
      for (const competition of allCompetitions) {
        if (await notifyAboutThisCompetition(competition, filters))
          competitions.push(competition);
      }
    } else {
      competitions = allCompetitions;
    }

    return NextResponse.json(competitions);
  } catch (error) {
    console.error(
      "Error fetching competitions for json:",
      (error as Error).message
    );
    return NextResponse.json(
      { error: "Failed to fetch competition data" },
      { status: 500 }
    );
  }
}
