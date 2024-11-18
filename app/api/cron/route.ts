/**
 * Cron job route for sending notifications about competition changes
 *
 * This route is designed to be triggered by a scheduled job
 * to periodically check and send notifications about updates to competitions.
 *
 * @route GET /api/cron
 * @requires Authorization header with a secret token for security
 * @returns {NextResponse} JSON response with job execution details or error
 *
 * @description
 * The cron job performs the following steps:
 * 1. Authenticates the request using a secret token provided in the Authorization header.
 * 2. Checks for any changes in competitions.
 * 3. Sends notifications about the changes to relevant users.
 * 4. Logs the duration of the job execution.
 *
 * @queryParam {string} [dry] - If set to "true", the job will run in dry mode and not send actual notifications.
 * @queryParam {string} [limitToOwnerEmails] - A comma-separated list of owner emails to limit notifications to.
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

  const url = new URL(request.url);
  const dry = url.searchParams.get("dry") === "true";
  const limitToOwnerEmails =
    url.searchParams
      .get("limitToOwnerEmails")
      ?.split(",")
      .map((email) => email.trim()) || [];

  await sendAllNotificationsAboutCompetitionChanges(dry, limitToOwnerEmails);

  const message = `Cronjob took ${Date.now() - startTime}ms to run.`;
  console.log(message);

  return NextResponse.json({ message });
}
