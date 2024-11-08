/**
 * Cron job route for sending notifications about competition changes
 *
 * This route is designed to be triggered by a scheduled job
 * to periodically check and send notifications about updates to competitions.
 *
 * @route GET /api/cron
 * @requires Authorization header with a secret token for security
 * @returns {NextResponse} JSON response with job execution details or error
 */
import { NextRequest, NextResponse } from "next/server";
import { sendAllNotificationsAboutCompetitionChanges } from "@/lib/notify";

export async function GET(request: NextRequest) {
  // Authenticate the cron job request using a secret token
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Do the actual work
  const startTime = Date.now();

  const performDryRun = false;
  await sendAllNotificationsAboutCompetitionChanges(performDryRun);

  const message = `Cronjob took ${Date.now() - startTime}ms to run.`;
  console.log(message);

  return NextResponse.json({ message });
}
