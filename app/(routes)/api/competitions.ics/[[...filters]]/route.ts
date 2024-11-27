/**
 * API endpoint that returns competitions in iCalendar format
 * @see https://datatracker.ietf.org/doc/html/rfc5545 and https://github.com/sebbo2002/ical-generator
 */
import ical from "ical-generator";
import { NextResponse } from "next/server";
import { createDatabaseUtils } from "@/lib/db";
import { FilterSchema } from "@/types/FilterSubscription";
import { notifyAboutThisCompetition } from "@/lib/notifyAboutThisCompetition";
import { Database } from "@/lib/db/database.types";
import { createClient } from "@supabase/supabase-js";

// Force Next.js to revalidate this route every 1 minutes
export const revalidate = 1 * 60;

//
const supabaseServiceRole = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

//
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

    const db = await createDatabaseUtils(supabaseServiceRole);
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

    const calendar = ical({
      name: "Freediving Competitions",
      description:
        "Calendar containing freediving competitions from AIDA and CMAS",
      timezone: "UTC",
    });

    competitions.map((competition) => {
      const startDate = new Date(competition.startDate);
      const endDate = new Date(competition.endDate);
      // console.log(competition.startDate, competition.endDate, startDate, endDate);

      // Validate dates before creating event
      if (!isNaN(startDate.getTime()) && !isNaN(endDate.getTime())) {
        const venue = competition.venue ? competition.venue + "\n" : "";
        const type = {
          POOL: "Pool competition",
          DEPTH: "Depth competition",
          POOL_AND_DEPTH: "Pool and depth competition",
        }[competition.type];

        calendar.createEvent({
          allDay: true,

          start: startDate,
          end: endDate,
          summary: competition.name,
          description: `${competition.name}\n${type}\n${venue}${competition.location}\n${competition.organization}\n${competition.url}`,
          location: competition.location,
        });
      }
    });

    const icsContent = calendar.toString();
    return new NextResponse(icsContent, {
      headers: {
        "Content-Type": "text/calendar",
        "Content-Disposition": 'attachment; filename="competitions.ics"',
      },
    });
  } catch (error) {
    console.error(
      "Error scraping competitions for calendar:",
      (error as Error).message
    );
    return NextResponse.json(
      { error: "Failed to scrape competition data" },
      { status: 500 }
    );
  }
}
