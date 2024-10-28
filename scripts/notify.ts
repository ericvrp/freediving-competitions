/**
 * Script to check for new freediving competitions and send notifications
 */

import { Notify, notifyAboutThisCompetition } from "@/lib/notify";
import { scrapeCompetitions } from "@/scrapers";
import { DB } from "@/lib/db";

const main = async (isDryRun: boolean) => {
  const db = new DB();

  //
  const competitions = await scrapeCompetitions();
  const changedCompetitions = [];

  for (const competition of competitions) {
    const existingCompetition = db.getCompetition(competition.url);

    const hasCompetitionChanged =
      !existingCompetition ||
      JSON.stringify(existingCompetition) !== JSON.stringify(competition);

    if (!hasCompetitionChanged) continue;

    changedCompetitions.push(competition);
  }

  if (changedCompetitions.length === 0) {
    db.close();
    return;
  }

  //
  const notifications = await db.getAllNotifications();

  for (const notification of notifications) {
    if (!notification.enabled) continue; // skip disabled notifications

    const competitionsToNotifyAbout = [];
    for (const changedCompetition of changedCompetitions) {
      const shouldNotifyAboutThisCompetition = await notifyAboutThisCompetition(
        changedCompetition,
        notification
      );
      if (!shouldNotifyAboutThisCompetition) continue;

      competitionsToNotifyAbout.push(changedCompetition);
      notification.notified[changedCompetition.url] = new Date().toISOString();
    } // next changedCompetition

    if (competitionsToNotifyAbout.length === 0) continue;

    // If there are any changes, send a single notification with all changes
    const message = competitionsToNotifyAbout
      .map((comp) => `"${comp.name}" at ${comp.url}`)
      .join("\n");

    if (isDryRun) {
      console.log(
        `> [dry] ${notification.type}.${notification.name}: '${message}'`
      );
    } else {
      await Notify(notification, message);
      console.log(
        `[upsertNotification] ${notification.type}.${notification.name}`
      );
      db.upsertNotification(notification);
    }
  } // next notification

  //
  if (!isDryRun) {
    for (const changedCompetition of changedCompetitions) {
      console.log(`[upsertCompetition] "${changedCompetition.name}"`);
      db.upsertCompetition(changedCompetition);
    }
  }

  db.close();
}; // end of main()

main(process.argv[2] === "--dry");
