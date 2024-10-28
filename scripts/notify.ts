/**
 * Script to check for new freediving competitions and send notifications
 */

import { Notify } from "@/lib/notify";
import { scrapeCompetitions } from "@/scrapers";
import { DB } from "@/lib/db";

const main = async (isDryRun: boolean) => {
  const db = new DB();

  const competitions = await scrapeCompetitions();
  const notifications = await db.getAllNotifications();

  for (const notification of notifications) {
    if (!notification.enabled) continue; // skip disabled accounts

    const changedCompetitions = [];

    // Collect all changed competitions for this notification
    for (const competition of competitions) {
      const existingCompetition = db.getCompetition(competition.url);
      const competitionChanged =
        !existingCompetition ||
        JSON.stringify(existingCompetition) !== JSON.stringify(competition);

      if (!competitionChanged) continue;

      // TODO #3: skip if this competition does not match the notification's filter
      changedCompetitions.push(competition);

      notification.notified[competition.url] = new Date().toISOString();
    } // next competition

    // If there are any changes, send a single notification with all changes
    if (changedCompetitions.length > 0) {
      const message = changedCompetitions
        .map((comp) => `"${comp.name}" at ${comp.url}`)
        .join("\n");

      if (isDryRun) {
        console.log(
          `[dry] notify multiple changes:\n${message}\nto ${JSON.stringify(
            notification
          )}`
        );
      } else {
        await Notify(notification, message);
        // console.log(`upsertNotification for multiple changes`);
        db.upsertNotification(notification);
      }

      if (!isDryRun) {
        for (const changedCompetition of changedCompetitions) {
          // console.log(`upsertCompetition "${changedCompetition.name}"`);
          db.upsertCompetition(changedCompetition);
        }
      }
    }
  } // next notification

  db.close();
}; // end of main()

main(process.argv[2] === "--dry");
