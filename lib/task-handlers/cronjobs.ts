import parser from "cron-parser"; // https://github.com/harrisiirak/cron-parser

import { serviceClient } from "@/lib/supabase/service-client";
import { ServiceQueueItem, Task } from "@/types/ServiceQueueItem";

import { CronjobLog } from "@/lib/cronjob-handlers/log";
import { CronjobTestMail } from "@/lib/cronjob-handlers/testmail";
import { CronjobFilmladder } from "@/lib/cronjob-handlers/filmladder";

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
export type CronjobFunctionParams = (string | string[])[];

//
type Cronjob = {
  disabled: boolean;
  id: string;
  fn: (params: CronjobFunctionParams) => Promise<void>;
  fnParams: CronjobFunctionParams;
  cronTime: string;
};

const ALWAYS =
  process.env.NODE_ENV === "development" ? "* * * * * *" : undefined;

const CRONJOBS: Cronjob[] = [
  {
    disabled: true,
    id: "log-hourly-id",
    fn: CronjobLog,
    fnParams: ["Another hour has passed!"],
    cronTime: ALWAYS || "0 0 * * * *", // every hour
  },
  {
    disabled: true,
    id: "log-midnight-id",
    fn: CronjobLog,
    fnParams: ["It's midnight and all is well!"],
    cronTime: ALWAYS || "0 0 0 * * *", // every midnight
  },
  {
    disabled: false,
    id: "testmail-id",
    fn: CronjobTestMail,
    fnParams: [
      "System status", // from
      "✅ Freediving Competitions", // subject
      "Status: OK", // content
      ["ericvrp@gmail.com"], // recipients
    ],
    // cronTime: ALWAYS || "0 0 5 * * *", // every day at 5:00
    cronTime: ALWAYS || "0 40 * * * *", // every day at 40 minutes past the hour
  },
  {
    disabled: false,
    id: "filmladder-id",
    fn: CronjobFilmladder,
    fnParams: [
      "Movie Night", // from
      "🍿 Popcorn time in Utrecht", // subject
      "Utrecht", // city
      "7.5", // minimum score
      "19:00", // earliest screening
      ["ericvrp@gmail.com"], // recipients
    ],
    // cronTime: ALWAYS || "0 0 6 * * 1", // every monday at 6:00
    cronTime: ALWAYS || "0 40 * * * *", // every day at 40 minutes past the hour
  },
];

//
export const handleTaskCronjobs = async (
  dataField: any,
  _task: Task,
  row: ServiceQueueItem
) => {
  // console.log(`BEFORE dataField: ${JSON.stringify(dataField)}`);
  // console.log(`BEFORE task: ${JSON.stringify(task)}`);

  for (const cronjob of CRONJOBS) {
    if (cronjob.disabled) continue; // oh no

    const next = parser
      .parseExpression(cronjob.cronTime, {
        tz: "Europe/Amsterdam",
        currentDate: new Date(
          dataField?.cronjob_updated_at[cronjob.id] || null
        ),
      })
      .next()
      .toISOString();

    if (new Date() < new Date(next)) continue; // not yet

    // console.log(
    //   `Run cronjob ${cronjob.id} ${JSON.stringify(cronjob.fnParams)}`
    // );

    // remember that we run the cronjob now
    dataField.cronjob_updated_at = {
      ...dataField?.cronjob_updated_at,
      [cronjob.id]: new Date().toISOString(),
    };
    await serviceClient.from("service_queue").upsert({
      ...row,
      data: JSON.stringify(dataField),
    });

    await cronjob.fn(cronjob.fnParams); // actually run the cronjob
  }
};
