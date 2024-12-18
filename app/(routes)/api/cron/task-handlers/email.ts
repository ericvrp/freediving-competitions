import nodemailer from "nodemailer";

import { ServiceQueueItem, Task } from "@/types/ServiceQueueItem";
import { serviceClient } from "@/lib/supabase/service-client";

//
const SECOND = 1000;
const MINUTE = 60 * SECOND;

export const MAX_SIMULTANEOUS_EMAILS = 25;
export const MAX_RETRIES = 3;
export const RETRY_INTERVAL_MINUTES = 60;

//
export const handleTaskEmail = async (task: Task) => {
  // console.log("EMAIL:", JSON.stringify(task));

  const { data } = await serviceClient
    .from("service_queue")
    .select("*")
    .eq("type", "email")
    .order("n_retries_remaining", { ascending: false })
    .limit(MAX_SIMULTANEOUS_EMAILS);

  const service_queue = (data as ServiceQueueItem[]).filter(
    (item) =>
      !item.updated_at ||
      item.n_retries_remaining >= MAX_RETRIES ||
      Date.now() >=
        new Date(item.updated_at).getTime() + RETRY_INTERVAL_MINUTES * MINUTE
  );
  //   console.log(JSON.stringify(service_queue, null, 2));

  console.log(
    `Sending ${service_queue.length} email${
      service_queue.length === 1 ? "" : "s"
    }`
  );

  if (service_queue.length === 0) return; // nothing to do

  const notificationQueue = service_queue.map((item) => sendNotication(item));

  await Promise.all(notificationQueue);
};

//
const sendNotication = async (item: ServiceQueueItem) => {
  const mailOptions = JSON.parse(item.data);

  // early exit for debugging...
  if (mailOptions.to !== "ericvrp@gmail.com") {
    console.error(`Pretend sending email to ${mailOptions.to} failed`);
    await handleFailure(item);
    return;
  }

  try {
    console.log("sendNotication ->", mailOptions.to);

    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_SMTP_SERVER,
      port: Number(process.env.EMAIL_SMTP_PORT), // 465 for SSL, 587 for TLS
      secure: Number(process.env.EMAIL_SMTP_PORT) === 465, // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_FROM,
        pass: process.env.EMAIL_SERVER_PASSWORD,
      },
    });

    const sendMailResult = await transporter.sendMail({
      ...mailOptions,
      subject: `TEST - ${mailOptions.subject}`, // to differenciate from the old email sending location
    });
    // console.log(JSON.stringify(sendMailResult, null, 2));

    if (sendMailResult.accepted.includes(mailOptions.to)) {
      await handleSuccess(item);
    } else {
      console.error(
        `error: email recipient ${mailOptions.to} was not accepted by SMTP server`
      );
      await handleFailure(item);
    }
  } catch (error) {
    console.error("Error sending email:", error);
    await handleFailure(item);
  }
};

//
const handleFailure = async (item: ServiceQueueItem) => {
  if (!item?.id) {
    console.error(`error: handleFailure: no id in ${JSON.stringify(item)}`);
    return;
  }

  // console.log(`handleFailure: ${JSON.stringify(item, null, 2)}`);
  if (item.n_retries_remaining > 0) {
    // console.log(`  handleFailure: reduce retry counter`);
    await serviceClient
      .from("service_queue")
      .update({
        ...item,
        n_retries_remaining: item.n_retries_remaining - 1,
        updated_at: "now()", // force this to be updated. Better way would be to have Supabase do this automatically.
      })
      .eq("id", item.id);
  } else {
    // console.log(`  handleFailure: deleting from service_queue`);
    await serviceClient.from("service_queue").delete().eq("id", item.id);
  }
};

//
const handleSuccess = async (item: ServiceQueueItem) => {
  if (!item?.id) {
    console.error(`error: handleSuccess: no id in ${JSON.stringify(item)}`);
    return;
  }

  // console.log(`handleSuccess: deleting ${JSON.stringify(item, null, 2)}`);
  await serviceClient.from("service_queue").delete().eq("id", item.id);
};
