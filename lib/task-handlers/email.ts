import nodemailer from "nodemailer";

import { ServiceQueueItem, Task } from "@/types/ServiceQueueItem";
import { serviceClient } from "@/lib/supabase/service-client";
import { MINUTE } from "../constants";
import { handleTaskFailure, handleTaskSuccess } from "./utils"; // Import shared handlers

//
export const MAX_SIMULTANEOUS_EMAILS = 10;
export const RETRY_INTERVAL_MINUTES = 60;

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
export const handleTaskEmail = async (dataField: any, task: Task) => {
  // console.log(JSON.stringify(task));

  const { data } = await serviceClient
    .from("service_queue")
    .select("*")
    .eq("type", "email")
    .order("n_retries_remaining", { ascending: false })
    .limit(MAX_SIMULTANEOUS_EMAILS);

  const service_queue = (data as ServiceQueueItem[]).filter(
    (item) =>
      !item.updated_at ||
      Date.now() >=
        new Date(item.updated_at).getTime() + RETRY_INTERVAL_MINUTES * MINUTE
  );
  //   console.log(JSON.stringify(service_queue, null, 2));

  if (service_queue.length) {
    console.log(
      `Sending ${service_queue.length} email${
        service_queue.length === 1 ? "" : "s"
      }`
    );
  }

  if (service_queue.length === 0) return; // nothing to do

  // Call the single item handler for each item
  const notificationQueue = service_queue.map((item) =>
    handleSingleEmailItem(item)
  );

  await Promise.all(notificationQueue);
};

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

    console.log("sendNotication ->", mailOptions.to);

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
