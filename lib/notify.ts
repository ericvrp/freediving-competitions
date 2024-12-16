import {
  type FilterSubscription,
  FilterSubscriptionSchema,
} from "@/types/FilterSubscription";
import nodemailer from "nodemailer";
import { createDatabaseUtils } from "@/lib/db";
import { scrapeCompetitions } from "@/scrapers";
import { notifyAboutThisCompetition } from "./notifyAboutThisCompetition";
import { Database } from "./db/database.types";
import { createClient } from "@supabase/supabase-js";
import { Competition } from "@/types/Competition";
import { ServiceQueueItem } from "@/types/ServiceQueueItem";

//
const MAX_NOTIFICATION_QUEUE_SIZE = 25;

// for email retries
const SECOND = 1000;
const MINUTE = 60 * SECOND;

const MAX_RETRIES = 10;
const RETRY_INTERVAL_MINUTES = 60;

//
const supabaseServiceRole = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// Create reusable transporter object using SMTP transport
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_SMTP_SERVER,
  port: Number(process.env.EMAIL_SMTP_PORT), // 465 for SSL, 587 for TLS
  secure: Number(process.env.EMAIL_SMTP_PORT) === 465, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_FROM,
    pass: process.env.EMAIL_SERVER_PASSWORD,
  },
});

//
export const sendNotification = async (
  filterSubscription: FilterSubscription,
  message: string
) => {
  FilterSubscriptionSchema.parse(filterSubscription);

  try {
    const mailOptions = {
      from: `${process.env.EMAIL_SERVER_USER} <${process.env.EMAIL_FROM}>`,
      to: filterSubscription.ownerEmail,
      subject: `Updates for ${filterSubscription.name}`,
      text: message,
      html: `<pre>${message}</pre>`,
    };
    // console.log(mailOptions);

    // note: for now we are mailing here but we intend to use the service_queue for that later on!

    await transporter.sendMail(mailOptions);
    console.log(
      `> (${filterSubscription.ownerEmail}) ${filterSubscription.name}`
    );
    // console.log(
    //   `> (${filterSubscription.ownerEmail}) ${filterSubscription.name}: '${message}'`
    // );

    // store this email in the service_queue for later processing (with retries)
    const item: ServiceQueueItem = {
      type: "email",
      data: JSON.stringify(mailOptions),
      n_retries_remaining: MAX_RETRIES,
    };

    await supabaseServiceRole.from("service_queue").insert([item]);
  } catch (error) {
    console.error("Error sending email:", error);
  }
};

//
export const sendAllNotificationsAboutCompetitionChanges = async (
  isDryRun: boolean,
  limitToOwnerEmails: string[]
) => {
  // console.log(isDryRun, limitToOwnerEmails);

  let startTime = Date.now();
  const db = await createDatabaseUtils(supabaseServiceRole);
  const [allExistingCompetitions, competitions] = await Promise.all([
    db.getAllCompetitions(),
    scrapeCompetitions(),
  ]);
  // console.log(
  //   `Fetching existing competitions from database plus scraping took ${
  //     Date.now() - startTime
  //   }ms`
  // );

  const existingCompetitions = allExistingCompetitions.reduce(
    (acc: Record<string, Competition>, item) => {
      acc[item.url] = item;
      return acc;
    },
    {}
  );
  // console.log(JSON.stringify(existingCompetitions, null, 2));

  //
  const changedCompetitions = [];

  startTime = Date.now();
  for (const competition of competitions) {
    const existingCompetition = existingCompetitions[competition.url]; // await db.getCompetition(competition.url);

    const hasCompetitionChanged =
      !existingCompetition ||
      JSON.stringify(existingCompetition) !== JSON.stringify(competition);

    if (!hasCompetitionChanged) continue;

    changedCompetitions.push(competition);
  }
  // console.log(`Detecting competition changes took ${Date.now() - startTime}ms`);

  startTime = Date.now();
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

  const notificationQueue: unknown[] = [];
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
    const message = competitionsToNotifyAbout
      .map((comp) => `"${comp.name}" at ${comp.url}`)
      .join("\n");

    if (isDryRun) {
      console.log(
        `> [dry] (${filterSubscription.ownerEmail}) ${filterSubscription.name}`
      );
      // console.log(
      //   `> [dry] (${filterSubscription.ownerEmail}) ${filterSubscription.name}: '${message}'`
      // );
    } else {
      notificationQueue.push(sendNotification(filterSubscription, message));

      if (notificationQueue.length >= MAX_NOTIFICATION_QUEUE_SIZE) {
        const startTime = Date.now();
        await Promise.all(notificationQueue);
        notificationQueue.length = 0; // remove all pending notifications that have just been sent
        console.log(
          `Sending notification batch took ${Date.now() - startTime}ms`
        );
      }
    }
  } // next notification

  if (notificationQueue.length > 0) {
    const startTime = Date.now();
    await Promise.all(notificationQueue);
    notificationQueue.length = 0; // remove all pending notifications that have just been sent
    console.log(
      `Sending remaining notification batch took ${Date.now() - startTime}ms`
    );
  }

  //
  if (!isDryRun) {
    for (const changedCompetition of changedCompetitions) {
      // console.log(`[upsertCompetition] "${changedCompetition.name}"`);
      await db.upsertCompetition(changedCompetition);
    }
  }
  console.log(`Notifying subscriptions took ${Date.now() - startTime}ms`);
}; // end of sendAllNotificationsAboutCompetitionChanges(...)
