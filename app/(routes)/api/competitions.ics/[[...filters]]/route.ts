/**
 * API endpoint that returns competitions in iCalendar format
 * @see https://datatracker.ietf.org/doc/html/rfc5545 and https://github.com/sebbo2002/ical-generator
 */
import { createHash } from "node:crypto";
import ical from "ical-generator";
import { NextResponse } from "next/server";

import { createDatabaseUtils } from "@/lib/db";
import { FilterSchema } from "@/types/FilterSubscription";
import { notifyAboutThisCompetition } from "@/lib/notifyAboutThisCompetition";
import { serviceClient } from "@/lib/supabase/service-client";

// Revalidate the feed every minute.
export const revalidate = 1 * 60;

//
export async function GET(
  request: Request,
  { params }: { params: { filters: string[] } }
) {
  let filters = null;
  if (params.filters?.length) {
    try {
      if (params.filters.length !== 1) throw new Error("Invalid filter path");
      filters = FilterSchema.parse(JSON.parse(params.filters[0]));
    } catch {
      return NextResponse.json(
        { error: "Invalid competition filters" },
        { status: 400 }
      );
    }
  }

  try {
    // console.log(
    //   `Scraping competitions at ${new Date().toISOString()} with filters ${JSON.stringify(
    //     filters
    //   )}`
    // );

    const db = await createDatabaseUtils(serviceClient);
    const allCompetitions = await db.getAllUpcomingCompetitions();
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

    for (const competition of competitions) {
      const startDate = new Date(competition.startDate);
      const endDate = new Date(competition.endDate);
      // console.log(competition.startDate, competition.endDate, startDate, endDate);

      // Validate dates before creating event
      if (
        !isNaN(startDate.getTime()) &&
        !isNaN(endDate.getTime()) &&
        endDate >= startDate
      ) {
        // All-day DTEND is exclusive; source dates include the final day.
        endDate.setUTCDate(endDate.getUTCDate() + 1);
        const eventId = createHash("sha256").update(competition.url).digest("hex");
        const venue = competition.venue ? competition.venue + "\n" : "";
        const type = {
          POOL: "Pool competition",
          DEPTH: "Depth competition",
          POOL_AND_DEPTH: "Pool and depth competition",
        }[competition.type];

        calendar.createEvent({
          id: `${eventId}@freedivingcompetitions.be-water.nl`,
          allDay: true,

          start: startDate,
          end: endDate,
          summary: competition.name,
          description: `${competition.name}\n${type}\n${venue}${competition.location}\n${competition.organization}\n${competition.url}\nCalendar provided by ${process.env.NEXT_PUBLIC_SITE_URL}`,
          location: competition.location,
        });
      }
    }

    const icsContent = calendar.toString();
    return new NextResponse(icsContent, {
      headers: {
        "Content-Type": "text/calendar",
        "Content-Disposition": 'attachment; filename="competitions.ics"',
      },
    });
  } catch (error) {
    console.error(
      "Error generating competition calendar:",
      (error as Error).message
    );
    return NextResponse.json(
      { error: "Failed to generate competition calendar" },
      { status: 500 }
    );
  }
}
