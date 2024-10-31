/**
 * Script to check for new freediving competitions and send notifications
 */

import { Notify, notifyAboutThisCompetition } from "@/lib/notify";
import { scrapeCompetitions } from "@/scrapers";
// import { DB } from "@/lib/db/sqlite";
import { DB } from "@/lib/db/vercel-postgres";

const main = async (isDryRun: boolean) => {
  const db = new DB();
  await db.init(); // create tables and seed

  //
  const competitions = await scrapeCompetitions();
  const changedCompetitions = [];

  for (const competition of competitions) {
    const existingCompetition = await db.getCompetition(competition.url);

    const hasCompetitionChanged =
      !existingCompetition ||
      JSON.stringify(existingCompetition) !== JSON.stringify(competition);

    if (!hasCompetitionChanged) continue;

    changedCompetitions.push(competition);
  }

  // TODO #10: Handle notification.include === "ALL" (early exit here maybe not possible in that case)

  if (changedCompetitions.length === 0) {
    await db.close();
    return;
  }

  //
  const notifications = await db.getAllNotifications();

  for (const notification of notifications) {
    if (notification.include === "NOTHING") continue; // skip disabled notifications
    if (notification.include === "ALL") {
      console.error(
        `error: notification.include === "ALL" not implemented yet for ${notification.type}.${notification.name}`
      );
      continue;
    }

    const competitionsToNotifyAbout = [];
    for (const changedCompetition of changedCompetitions) {
      const shouldNotifyAboutThisCompetition = await notifyAboutThisCompetition(
        changedCompetition,
        notification.filters
      );
      if (!shouldNotifyAboutThisCompetition) continue;

      competitionsToNotifyAbout.push(changedCompetition);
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
    }
  } // next notification

  //
  if (!isDryRun) {
    for (const changedCompetition of changedCompetitions) {
      // console.log(`[upsertCompetition] "${changedCompetition.name}"`);
      await db.upsertCompetition(changedCompetition);
    }
  }

  await db.close();
}; // end of main()

main(process.argv[2] === "--dry");
