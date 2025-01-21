// const mailOptions = {
//     from: `${process.env.EMAIL_SERVER_USER} <${process.env.EMAIL_FROM}>`,
//     to: subscription.ownerEmail,
//     subject: `Updates for ${subscription.name}`,
//     text,
//     html,
//   };

//   const newServiceQueueItem: ServiceQueueItem = {
//     type: "email",
//     data: JSON.stringify(mailOptions),
//     n_retries_remaining: MAX_RETRIES,
//   };

// await serviceClient.from("service_queue").insert(newServiceQueueItem);

import { CronjobFunctionParams } from "@/lib/task-handlers/cronjobs";

export const CronjobTestMail = async (params: CronjobFunctionParams) => {
  console.log(`TODO: CronjobTestMail ${JSON.stringify(params)}`);
};
