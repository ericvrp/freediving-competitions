import nodemailer from "nodemailer";

import { ServiceQueueItem, Task } from "@/types/ServiceQueueItem";
import { handleTaskFailure, handleTaskSuccess } from "./utils"; // Import shared handlers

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

// Handles sending a single email item and updating/deleting it from the queue
export const handleSingleEmailItem = async (item: ServiceQueueItem) => {
  if (item.type !== "email") {
    console.error(
      `handleSingleEmailItem called with non-email item: ${item.id}`
    );
    return; // Or throw error
  }

  try {
    const mailOptions = JSON.parse(item.data);

    // if (mailOptions.to !== "ericvrp@gmail.com") {
    //   console.log("[skip] sendNotication ->", mailOptions.to);
    //   return;
    // }

    console.log("sendNotication email to", mailOptions.to);

    const sendMailResult = await transporter.sendMail(mailOptions);
    // console.log(JSON.stringify(sendMailResult, null, 2));

    if (sendMailResult.accepted.includes(mailOptions.to)) {
      await handleTaskSuccess(item); // Use shared success handler
    } else {
      const errorMessage = `Email recipient ${mailOptions.to} was not accepted by SMTP server`;
      console.error(`Error for item ${item.id}: ${errorMessage}`);
      await handleTaskFailure(item, errorMessage); // Use shared failure handler
    }
  } catch (error: any) {
    console.error(`Error sending email for item ${item.id}:`, error);
    await handleTaskFailure(item, error); // Use shared failure handler
  }
};

// Removed handleEmailFailure and handleEmailSuccess as they are now in utils.ts
