import { type Competition, CompetitionSchema } from "@/types/Competition";
import {
  type FilterSubscription,
  type Filter,
  FilterSchema,
  FilterSubscriptionSchema,
} from "@/types/FilterSubscription";
import nodemailer from "nodemailer";
import { createDatabaseClient } from "@/lib/db";
import { scrapeCompetitions } from "@/scrapers";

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

    await transporter.sendMail(mailOptions);
    console.log(
      `> (${filterSubscription.ownerEmail}) ${filterSubscription.name}: '${message}'`
    );
  } catch (error) {
    console.error("Error sending email:", error);
  }
};

//
export const notifyAboutThisCompetition = async (
  competition: Competition,
  filters: Filter
) => {
  CompetitionSchema.parse(competition);
  FilterSchema.parse(filters);

  // Helper function to check if a single filter matches
  const matchesFilter = (filter: { key: string; value: string }) => {
    const competitionValue = competition[filter.key as keyof Competition];
    return competitionValue
      .toString()
      .toLowerCase()
      .includes(filter.value.toLowerCase());
  };

  // Check 'none' filters - if any match, return false
  const noneMatches = filters.none.some(matchesFilter);
  if (noneMatches) {
    return false;
  }

  // Check 'all' filters - all must match
  const allMatch = filters.all.length === 0 || filters.all.every(matchesFilter);
  if (!allMatch) {
    return false;
  }

  // Check 'any' filters - at least one must match if array is not empty
  const anyMatch = filters.any.length === 0 || filters.any.some(matchesFilter);
  if (!anyMatch) {
    return false;
  }

  return true;
}; // end of notifyAboutThisCompetition(...)

//
export const sendAllNotificationsAboutCompetitionChanges = async (
  isDryRun: boolean,
  limitToOwnerEmails: string[]
) => {
  // console.log(isDryRun, limitToOwnerEmails);

  const db = await createDatabaseClient();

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

  // console.log("changedCompetitions.length", changedCompetitions.length);
  if (changedCompetitions.length === 0) {
    // await db.close();
    return;
  }

  //
  let filterSubscriptions = await db.getAllFilterSubscriptions();

  if (limitToOwnerEmails.length > 0) {
    filterSubscriptions = filterSubscriptions.filter((filterSubscription) =>
      limitToOwnerEmails.includes(filterSubscription.ownerEmail)
    );
  }

  // TODO: get all verified email addresses from Supabasea auth
  // TODO: filter filterSubscriptions to include own when ownerEmail is Supabase verified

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
        `> [dry] (${filterSubscription.ownerEmail}) ${filterSubscription.name}: '${message}'`
      );
    } else {
      // noteL sending an email and awaiting takes a long time. fix later!
      await sendNotification(filterSubscription, message);
    }
  } // next notification

  //
  if (!isDryRun) {
    for (const changedCompetition of changedCompetitions) {
      // console.log(`[upsertCompetition] "${changedCompetition.name}"`);
      await db.upsertCompetition(changedCompetition);
    }
  }

  // await db.close();
}; // end of sendAllNotificationsAboutCompetitionChanges(...)
