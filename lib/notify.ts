import { type Competition, CompetitionSchema } from "@/types/Competition";
import { type Notification, NotificationSchema } from "@/types/Notification";
import nodemailer from "nodemailer";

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
export const Notify = async (notification: Notification, message: string) => {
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
  notification: Notification
) => {
  CompetitionSchema.parse(competition);
  NotificationSchema.parse(notification);

  // Helper function to check if a single filter matches
  const matchesFilter = (filter: { key: string; value: string }) => {
    const competitionValue = competition[filter.key as keyof Competition];
    return competitionValue
      ?.toString()
      .toLowerCase()
      .includes(filter.value.toLowerCase());
  };

  // Check 'none' filters - if any match, return false
  const noneMatches = notification.filters.none.some(matchesFilter);
  if (noneMatches) {
    return false;
  }

  // Check 'all' filters - all must match
  const allMatch =
    notification.filters.all.length === 0 ||
    notification.filters.all.every(matchesFilter);
  if (!allMatch) {
    return false;
  }

  // Check 'any' filters - at least one must match if array is not empty
  const anyMatch =
    notification.filters.any.length === 0 ||
    notification.filters.any.some(matchesFilter);
  if (!anyMatch) {
    return false;
  }

  return true;
};
