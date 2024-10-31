/**
 * API route handler for scraping competition data
 * GET /api/competitions/[[...filters]]
 * Returns scraped competition data from AIDA and CMAS
 * Accepts optional path filters after /competitions/
 *
 * Uses Next.js route segment config for 1-minute revalidation
 */

import { DB } from "@/lib/db/vercel-postgres";
import { notifyAboutThisCompetition } from "@/lib/notify";
import { scrapeCompetitions } from "@/scrapers";
import { NotificationFilterSchema } from "@/types/Notification";
import { NextResponse } from "next/server";

// Force Next.js to revalidate this route every 1 minutes
export const revalidate = 1 * 60;

export async function GET(
  request: Request,
  { params }: { params: { filters: string[] } }
) {
  try {
    const filters = params.filters?.length
      ? NotificationFilterSchema.parse(
          JSON.parse(decodeURIComponent(params.filters[0]))
        )
      : null;

    // console.log(
    //   `Scraping competitions at ${new Date().toISOString()} with filters ${JSON.stringify(
    //     filters
    //   )}`
    // );

    const db = new DB();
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
    console.error("Error scraping competitions:", (error as Error).message);
    return NextResponse.json(
      { error: "Failed to scrape competition data" },
      { status: 500 }
    );
  }
}
