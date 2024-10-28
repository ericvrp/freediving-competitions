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

  for (const notification of notifications) {
    if (!notification.enabled) continue; // skip disabled accounts

    let changedCompetitions = [];

    // Collect all changed competitions for this notification
    for (const competition of competitions) {
      const existingCompetition = getCompetition(competition.url);
      const competitionChanged =
        !existingCompetition ||
        JSON.stringify(existingCompetition) !== JSON.stringify(competition);

      if (!competitionChanged) continue;

      if (!isDryRun) {
        console.log(`upsertCompetition "${competition.name}"`);
        upsertCompetition(competition);
      }

      // TODO #3: skip if this competition does not match the notification's filter
      changedCompetitions.push(competition);

      // TODO #4: update the notification's notification.notified[] record
      notification.notified[competition.url] = new Date().toISOString();
    }

    // If there are any changes, send a single notification with all changes
    if (changedCompetitions.length > 0) {
      const message = changedCompetitions
        .map(
          (comp) => `"${comp.name}" from ${comp.startDate} to ${comp.endDate}`
        )
        .join("\n- - - - - -\n");

      if (isDryRun) {
        console.log(
          `[dry] notify multiple changes:\n${message}\nto ${JSON.stringify(
            notification
          )}`
        );
      } else {
        await Notify(notification, message);
        console.log(`upsertNotification for multiple changes`);
        upsertNotification(notification);
      }
    }
  }
};

main(process.argv[2] === "--dry");
