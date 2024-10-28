/**
 * Script to check for new freediving competitions and send notifications
 */

import { Notify } from "@/lib/notify";
import { notifications } from "@/mock/notifications";
import { scrapeCompetitions } from "@/scrapers";
import { getCompetition, upsertCompetition } from "@/lib/db";

const main = async (isDryRun: boolean) => {
  const competitions = await scrapeCompetitions();
  const now = new Date();

  for (const competition of competitions) {
    // TODO #1: retreive competition from database
    const existingCompetition = getCompetition(competition.url);

    const competitionChanged =
      !existingCompetition ||
      JSON.stringify(existingCompetition) !== JSON.stringify(competition);
    if (competitionChanged && !isDryRun) {
      // TODO #2: upsert competition in database
      upsertCompetition(competition);
    }

    for (const notification of notifications) {
      if (!notification.enabled) continue; // skip disabled accounts

      // TODO #3: continue if this competition does not match the notification's filter

      const message = `Competition "${competition.name}" from ${competition.startDate}-${competition.endDate}`;

      if (isDryRun) {
        console.log(
          `[dry] notify "${message}" to ${JSON.stringify(notification)}`
        );
        continue;
      }

      await Notify(notification, message);
    } // next notification
  } // next competition
};

main(process.argv[2] === "--dry");
