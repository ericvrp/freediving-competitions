/**
 * Script to check for new freediving competitions and send notifications
 */

import { Notify } from "@/lib/notify";
import { scrapeCompetitions } from "@/scrapers";
import {
  getCompetition,
  upsertCompetition,
  upsertNotification,
  getAllNotifications,
} from "@/lib/db";

const main = async (isDryRun: boolean) => {
  const competitions = await scrapeCompetitions();
  const notifications = getAllNotifications();
  // const now = new Date();

  for (const competition of competitions) {
    const existingCompetition = getCompetition(competition.url);

    const competitionChanged =
      !existingCompetition ||
      JSON.stringify(existingCompetition) !== JSON.stringify(competition);
    if (competitionChanged && !isDryRun) {
      upsertCompetition(competition);
    }

    for (const notification of notifications) {
      if (!notification.enabled) continue; // skip disabled accounts

      // TODO #3: continue if this competition does not match the notification's filter
      // console.log(notification.notified);

      const message = `"${competition.name}" from ${competition.startDate} to ${competition.endDate}`;

      if (isDryRun) {
        console.log(
          `[dry] notify "${message}" to ${JSON.stringify(notification)}`
        );
        continue;
      }

      await Notify(notification, message);

      // TODO #4: update the notification's notification.notified[] record
      notification.notified[competition.url] = new Date().toISOString();
      upsertNotification(notification);
    } // next notification
  } // next competition
};

main(process.argv[2] === "--dry");
