import { Notify } from "@/lib/notify";
import { notifications } from "@/mock/notifications";
import { scrapeCompetitions } from "@/scrapers";

const main = async (isDryRun: boolean) => {
  const competitions = await scrapeCompetitions();

  for (const competition of competitions) {
    // TODO: continute if competition has not changed

    for (const notification of notifications) {
      if (!notification.enabled) continue; // skip disabled accounts

      // TODO: continue if this competition does not match the notification's filter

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
