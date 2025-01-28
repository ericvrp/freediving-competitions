import { createDatabaseUtils } from "@/lib/db";
import { scrapeCompetitions } from "@/scrapers";
import { notifyAboutThisCompetition } from "@/lib/notifyAboutThisCompetition";
import { Competition } from "@/types/Competition";
import {
  ServiceQueueItem,
  ServiceQueueItemType,
  TaskParams,
} from "@/types/ServiceQueueItem";
import { serviceClient } from "@/lib/supabase/service-client";
import { MAX_RETRIES } from "@/lib/task-handlers/email";
import { createGoogleMapsUrl } from "@/lib/freediving";
import {
  type FilterSubscription,
  FilterSubscriptionSchema,
} from "@/types/FilterSubscription";

//
export type MailOptions = {
  from: string;
  to: string;
  subject: string;
  text: string;
  html: string;
};

//
export const getServiceQueueItem = (
  subscription: FilterSubscription,
  competitionsToNotifyAbout: Competition[]
) => {
  FilterSubscriptionSchema.parse(subscription); // don't parse because only require a few fields

  // const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  // const siteUrl = "http://localhost:3000"
  const siteUrl = "https://freedivingcompetitions.be-water.nl";

  let html = `<main>`;

  html += competitionsToNotifyAbout
    .map(
      (comp) => `
  <section>
    <table>
      <tr><td>Event</td><td><emp>${comp.name}</emp></td></tr>
      <tr><td>Date</td><td>${comp.startDate}${
        comp.endDate !== comp.startDate ? ` > ${comp.endDate}` : ""
      }</td></tr>
        <tr><td>Organization</td><td>${comp.organization}</td></tr>
      <tr><td>Type</td><td>${comp.type}</td></tr>
      <tr><td>Venue</td><td>${
        comp.venue
          ? `<a href="${createGoogleMapsUrl(comp.venue)}">${comp.venue}</a>`
          : "-"
      }</td></tr>
      <tr><td>Location</td><td>${
        comp.location
          ? `<a href="${createGoogleMapsUrl(comp.location)}">${
              comp.location
            }</a>`
          : "-"
      }</td></tr>
      <tr><td>Details</td><td>${`<a href="${comp.url}">${comp.url}</a>`}</td></tr>
    <table>
  </section>
`
    )
    .join("  <hr />");
  html += `
  <hr />
  <br />
  <section>
    More features: 
    <a href="${siteUrl}/calendars">Calendars</a> | 
    <a href="${siteUrl}/points">Points</a> | 
    <a href="${siteUrl}/training">Training</a> | 
    <a href="${siteUrl}/countdown">Countdown</a>
    <br />
    <a href="${siteUrl}/calendars?subscriptionId=${subscription.id}" style="color: gray; font-size: 0.9em; font-weight: 300;">Manage subscription</a>
  </section>
</main>`;
  // console.log(html);

  const text = competitionsToNotifyAbout
    .map(
      (comp) => `
Event         ${comp.name}
Date          ${comp.startDate}${
        comp.endDate !== comp.startDate ? ` > ${comp.endDate}` : ""
      }
Organization  ${comp.organization}
Type          ${comp.type}
Venue         ${comp.venue}
Location      ${comp.location}
Details       ${comp.url}
`
    )
    .join("");

  // console.log(
  //   `getServiceQueueItem for ${JSON.stringify(
  //     competitionsToNotifyAbout,
  //     null,
  //     2
  //   )} -> ${message}`
  // );

  const mailOptions: MailOptions = {
    from: `${process.env.EMAIL_SERVER_USER} <${process.env.EMAIL_FROM}>`,
    to: subscription.ownerEmail,
    subject: `Updates for ${subscription.name}`,
    text,
    html,
  };

  return serviceQueueItem(mailOptions);
};

//
export const serviceQueueItem = (
  mailOptions: MailOptions,
  type: ServiceQueueItemType = "email"
) => {
  const item: ServiceQueueItem = {
    type,
    data: JSON.stringify(mailOptions),
    n_retries_remaining: MAX_RETRIES,
  };

  return item;
};

//
export const addToServiceQueue = async (
  mailOptions: MailOptions,
  type: ServiceQueueItemType = "email"
) => {
  await serviceClient
    .from("service_queue")
    .insert(serviceQueueItem(mailOptions, type));
};

//
export const addCompetitionChangeEmailsToTheServiceQueue = async (
  params: TaskParams
) => {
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
  if (!competitions.length) return;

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

  if (!changedCompetitions.length) return;

  // console.log(
  //   `DEBUG changedCompetitions: ${JSON.stringify(changedCompetitions, null, 2)}`
  // );

  //
  const filterSubscriptions = await db.getAllFilterSubscriptions();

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

    console.log(
      `> (${filterSubscription.ownerEmail}) ${filterSubscription.name}`
    );

    newServiceQueueItems.push(
      getServiceQueueItem(filterSubscription, competitionsToNotifyAbout)
    );
  } // next notification

  if (newServiceQueueItems.length > 0) {
    console.log(
      `Adding ${newServiceQueueItems.length} items to the service_queue`
    );
    await serviceClient.from("service_queue").insert(newServiceQueueItems);
  }
};
