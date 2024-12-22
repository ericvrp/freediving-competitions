import {
  type FilterSubscription,
  FilterSubscriptionSchema,
} from "@/types/FilterSubscription";

import { createDatabaseUtils } from "@/lib/db";
import { scrapeCompetitions } from "@/scrapers";
import { notifyAboutThisCompetition } from "./notifyAboutThisCompetition";
import { Competition } from "@/types/Competition";
import { ServiceQueueItem, TaskParams } from "@/types/ServiceQueueItem";
import { serviceClient } from "./supabase/service-client";
import { MAX_RETRIES } from "@/app/(routes)/api/cron/task-handlers/email";

//
export const getServiceQueueItem = (
  filterSubscription: FilterSubscription,
  competitionsToNotifyAbout: Competition[]
) => {
  FilterSubscriptionSchema.parse(filterSubscription);

  // TODO: Improve competitions email (add dates, maybe convert to a table, ...?). Add email test script

  const message = competitionsToNotifyAbout
    .map((comp) => `"${comp.name}" at ${comp.url}`)
    .join("\n");

  console.log(
    `getServiceQueueItem for ${JSON.stringify(
      competitionsToNotifyAbout,
      null,
      2
    )} -> ${message}`
  );

  const mailOptions = {
    from: `${process.env.EMAIL_SERVER_USER} <${process.env.EMAIL_FROM}>`,
    to: filterSubscription.ownerEmail,
    subject: `Updates for ${filterSubscription.name}`,
    text: message,
    html: `<pre>${message}</pre>`,
  };

  const item: ServiceQueueItem = {
    type: "email",
    data: JSON.stringify(mailOptions),
    n_retries_remaining: MAX_RETRIES,
  };

  return item;
};

//
export const addCompetitionChangeEmailsToTheServiceQueue = async (
  params: TaskParams,
  isDryRun: boolean,
  limitToOwnerEmails: string[]
) => {
  // console.log(isDryRun, limitToOwnerEmails);

  const db = await createDatabaseUtils(serviceClient);
  const [allExistingCompetitions, competitions] = await Promise.all([
    db.getAllCompetitions(),
    scrapeCompetitions(params),
  ]);

  const existingCompetitions = allExistingCompetitions.reduce(
    (acc: Record<string, Competition>, item) => {
      acc[item.url] = item;
      return acc;
    },
    {}
  );
  // console.log(JSON.stringify(existingCompetitions, null, 2));

  // update update_at for all scraped competitions
  if (!isDryRun && competitions.length > 0) {
    // console.log(
    //   competitions.length,
    //   "x: ",
    //   JSON.stringify(competitions[0], null, 2)
    // );

    const upsertCompetitions = competitions.map((competition) => ({
      url: competition.url,
      data: JSON.stringify(competition),
      updated_at: "now()",
    }));
    // console.log(JSON.stringify(upsertCompetitions, null, 2));

    await serviceClient.from("competitions").upsert(upsertCompetitions);
  }

  //
  const changedCompetitions: Competition[] = [];

  for (const competition of competitions) {
    const existingCompetition = existingCompetitions[competition.url]; // await db.getCompetition(competition.url);

    const hasCompetitionChanged =
      !existingCompetition ||
      JSON.stringify(existingCompetition) !== JSON.stringify(competition);

    if (!hasCompetitionChanged) continue;

    changedCompetitions.push(competition);
  }

  // TODO #10: Handle notification.include === "ALL" (early exit here maybe not possible in that case)

  // console.log("changedCompetitions.length", changedCompetitions.length);
  if (changedCompetitions.length === 0) {
    return;
  }

  //
  let filterSubscriptions = await db.getAllFilterSubscriptions();

  if (limitToOwnerEmails.length > 0) {
    filterSubscriptions = filterSubscriptions.filter((filterSubscription) =>
      limitToOwnerEmails.includes(filterSubscription.ownerEmail)
    );
  }

  const newServiceQueueItems: ServiceQueueItem[] = [];
  for (const filterSubscription of filterSubscriptions) {
    if (filterSubscription.include === "NOTHING") continue; // skip disabled filterSubscriptions
    if (filterSubscription.include === "ALL") {
      console.error(
        `error: notification.include === "ALL" not implemented yet for ${filterSubscription.name}`
      );
      continue;
    }

    const competitionsToNotifyAbout = [];
    for (const changedCompetition of changedCompetitions) {
      const shouldNotifyAboutThisCompetition = await notifyAboutThisCompetition(
        changedCompetition,
        filterSubscription.filters
      );
      if (!shouldNotifyAboutThisCompetition) continue;

      competitionsToNotifyAbout.push(changedCompetition);
    } // next changedCompetition

    if (competitionsToNotifyAbout.length === 0) continue;

    // If there are any changes, send a single notification with all changes

    if (isDryRun) {
      console.log(
        `> [dry] (${filterSubscription.ownerEmail}) ${filterSubscription.name}`
      );
    } else {
      console.log(
        `> (${filterSubscription.ownerEmail}) ${filterSubscription.name}`
      );
      newServiceQueueItems.push(
        getServiceQueueItem(filterSubscription, competitionsToNotifyAbout)
      );
    }
  } // next notification

  if (!isDryRun && newServiceQueueItems.length > 0) {
    console.log(
      `Adding ${newServiceQueueItems.length} items to the service_queue`
    );
    await serviceClient.from("service_queue").insert(newServiceQueueItems);
  }

  // if (!isDryRun) {
  //   // XXX do we still need this here? We are already upserting all competitions we found earlier in this function.
  //   for (const changedCompetition of changedCompetitions) {
  //     // console.log(`[upsertCompetition] "${changedCompetition.name}"`);
  //     await db.upsertCompetition(changedCompetition);
  //   }
  // }
};
