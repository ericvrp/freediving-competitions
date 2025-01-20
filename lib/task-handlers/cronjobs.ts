import parser from "cron-parser"; // https://github.com/harrisiirak/cron-parser
import { serviceClient } from "@/lib/supabase/service-client";

import { ServiceQueueItem, Task } from "@/types/ServiceQueueItem";

// *    *    *    *    *    *
// ┬    ┬    ┬    ┬    ┬    ┬
// │    │    │    │    │    |
// │    │    │    │    │    └ day of week (0 - 7, 1L - 7L) (0 or 7 is Sun)
// │    │    │    │    └───── month (1 - 12)
// │    │    │    └────────── day of month (1 - 31, L)
// │    │    └─────────────── hour (0 - 23)
// │    └──────────────────── minute (0 - 59)
// └───────────────────────── second (0 - 59, optional)

//
type CronjobFunctionName = "ping" | "testmail" | "filmladder";

//
type Cronjob = {
  id: string;
  functionName: CronjobFunctionName;
  functionParams: (string | string[])[];
  cronTime: string;
};

const CRONJOBS: Cronjob[] = [
  {
    id: "ping-id",
    functionName: "ping",
    functionParams: [],
    cronTime: "0 0 8 * * *", // every dat at 8:00
  },
  {
    id: "testmail-id",
    functionName: "testmail",
    functionParams: [
      "Freediving Competitions test email",
      "Status: email system is working",
      ["ericvrp@gmail.com"],
    ],
    // cronTime: "0 0 9 * * 6", // every saturday at 9:00
    cronTime: "0 */30 * * * *", // every 30 minutes
  },
  {
    id: "filmladder-id",
    functionName: "filmladder",
    functionParams: ["utrecht", ["ericvrp@gmail.com"]],
    cronTime: "0 0 10 * * 1", // every monday at 10:00
  },
];

//
export const handleTaskCronjobs = async (
  dataField: any,
  task: Task,
  row: ServiceQueueItem
) => {
  // console.log(`BEFORE dataField: ${JSON.stringify(dataField)}`);
  // console.log(`BEFORE task: ${JSON.stringify(task)}`);

  for (const cronjob of CRONJOBS) {
    const next = parser
      .parseExpression(cronjob.cronTime, {
        currentDate: new Date(
          dataField?.cronjob_updated_at[cronjob.id] || null
        ),
      })
      .next()
      .toISOString();

    // console.log(
    //   `TEST ${next} ${cronjob.id} ${
    //     cronjob.functionName
    //   }([${cronjob.functionParams.join(",")}])`
    // );

    if (new Date() >= new Date(next)) {
      console.log(
        `${next} : RUN ${cronjob.id}: ${
          cronjob.functionName
        }([${cronjob.functionParams.join(",")}])`
      );

      dataField.cronjob_updated_at = {
        ...dataField?.cronjob_updated_at,
        [cronjob.id]: new Date().toISOString(),
      };
      // console.log(`AFTER  dataField: ${JSON.stringify(dataField)}`);

      await serviceClient.from("service_queue").upsert({
        ...row,
        data: JSON.stringify(dataField),
      });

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
    }
  }
};
