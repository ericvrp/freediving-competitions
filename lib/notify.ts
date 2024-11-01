import { type Competition, CompetitionSchema } from "@/types/Competition";
import {
  type Notification,
  NotificationFilter,
  NotificationFilterSchema,
  NotificationSchema,
} from "@/types/Notification";
import nodemailer from "nodemailer";
// import { DB } from "@/lib/db/sqlite";
import { DB } from "@/lib/db/vercel-postgres";
import { scrapeCompetitions } from "@/scrapers";

// Create reusable transporter object using SMTP transport
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_SMTP_SERVER,
  port: Number(process.env.EMAIL_SMTP_PORT), // 465 for SSL, 587 for TLS
  secure: Number(process.env.EMAIL_SMTP_PORT) === 465, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_SENDER_ADDRESS,
    pass: process.env.EMAIL_PASSWORD,
  },
});
// console.log(
//   process.env.EMAIL_SMTP_SERVER,
//   Number(process.env.EMAIL_SMTP_PORT),
//   Number(process.env.EMAIL_SMTP_PORT) === 465,
//   process.env.EMAIL_SENDER,
//   process.env.EMAIL_PASSWORD
// );

//
export const sendNotification = async (
  notification: Notification,
  message: string
) => {
  NotificationSchema.parse(notification);

  switch (notification.type) {
    case "EMAIL":
      try {
        const mailOptions = {
          from: `${process.env.EMAIL_SENDER_NAME} <${process.env.EMAIL_SENDER_ADDRESS}>`,
          to: notification.accountId,
          subject: `Updates for ${notification.name}`,
          text: message,
          html: `<pre>${message}</pre>`,
        };
        // console.log(mailOptions);

        await transporter.sendMail(mailOptions);
        console.log(
          `> (${notification.type} ${notification.accountId}) ${notification.name}: '${message}'`
        );
      } catch (error) {
        console.error("Error sending email:", error);
      }
      break;

    // case "CONSOLE":
    //   console.log(
    //     `> (${notification.type}) ${notification.name}: '${message}'`
    //   );
    //   break;

    // case "WHATSAPP":
    //   console.log(
    //     `> (${notification.type}) ${notification.name}: '${message}'`
    //   );
    //   break;

    default:
      console.error(
        `error: unknown notification type ${notification.type} for ${notification.name} (${notification.id})`
      );
      break;
  }
};

//
export const notifyAboutThisCompetition = async (
  competition: Competition,
  filters: NotificationFilter
) => {
  CompetitionSchema.parse(competition);
  NotificationFilterSchema.parse(filters);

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
  isDryRun: boolean
) => {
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
      await sendNotification(notification, message);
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
}; // end of sendAllNotificationsAboutCompetitionChanges(...)
