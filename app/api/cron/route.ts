import { NextRequest, NextResponse } from "next/server";
import { sendAllNotificationsAboutCompetitionChanges } from "@/lib/notify";

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const startTime = Date.now();

  const performDryRun = false;
  await sendAllNotificationsAboutCompetitionChanges(performDryRun);

  const message = `Cronjob took ${Date.now() - startTime}ms to run.`;
  console.log(message);

  return NextResponse.json({ message });
}
