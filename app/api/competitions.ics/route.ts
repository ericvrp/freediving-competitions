/**
 * API endpoint that returns competitions in iCalendar format
 * @see https://datatracker.ietf.org/doc/html/rfc5545 and https://github.com/sebbo2002/ical-generator
 */
import ical from "ical-generator";
import { NextResponse } from "next/server";
import { DB } from "@/lib/db/vercel-postgres";

// Force Next.js to revalidate this route every 1 minutes
export const revalidate = 1 * 60;

export async function GET() {
  const db = new DB();
  const competitions = await db.getAllCompetitions();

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
}
