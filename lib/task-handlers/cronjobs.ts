import parser from "cron-parser"; // https://github.com/harrisiirak/cron-parser

import { serviceClient } from "@/lib/supabase/service-client";

import { CronjobLog } from "@/lib/cronjob-handlers/log";
import { CronjobTestNotification } from "@/lib/cronjob-handlers/testnotification";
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
    id: "testnotification-id",
    fn: CronjobTestNotification,
    fnParams: [
      "System status", // from
      "✅ Freediving Competitions", // subject
      "Status: OK", // content
      ["ericvrp@gmail.com"], // recipients
    ],
    cronTime: ALWAYS || "0 0 5 * * *", // every day at 5:00
    // cronTime: ALWAYS || "0 0 * * * *", // TEST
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
    cronTime: ALWAYS || "0 0 6 * * 1", // every monday at 6:00
    // cronTime: ALWAYS || "0 0 * * * *", // TEST
  },
];

//
type CronState = {
  cronjob_updated_at?: Record<string, string>;
};

const readCronState = async (stateId: number) => {
  const { data: row, error } = await serviceClient
    .from("service_queue")
    .select("data")
    .eq("id", stateId)
    .single();
  if (error) throw error;

  return { raw: row.data, state: JSON.parse(row.data) as CronState };
};

export const handleTaskCronjobs = async (stateId: number) => {
  const { state } = await readCronState(stateId);
  const failures: unknown[] = [];
  for (const cronjob of CRONJOBS) {
    if (cronjob.disabled) continue; // oh no

    const next = parser
      .parseExpression(cronjob.cronTime, {
        tz: "Europe/Amsterdam",
        currentDate: new Date(
          state.cronjob_updated_at?.[cronjob.id] ?? 0
        ),
      })
      .next()
      .toISOString();

    if (new Date() < new Date(next)) continue; // not yet

    const startedAt = new Date().toISOString();
    try {
      await cronjob.fn(cronjob.fnParams);

      // Only record successful runs, without overwriting a concurrent change
      // to the task cursor or another job's timestamp.
      for (let attempt = 0; ; attempt++) {
        const { raw, state } = await readCronState(stateId);
        const previous = state.cronjob_updated_at?.[cronjob.id];
        if (previous && previous >= startedAt) break;
        state.cronjob_updated_at = {
          ...state.cronjob_updated_at,
          [cronjob.id]: startedAt,
        };
        const { data, error } = await serviceClient
          .from("service_queue")
          .update({ data: JSON.stringify(state) })
          .eq("id", stateId)
          .eq("data", raw)
          .select("id")
          .maybeSingle();
        if (error) throw error;
        if (data) break;
        if (attempt === 4) throw new Error("Cron state changed while saving job progress");
      }
    } catch (error) {
      failures.push(new Error(`Scheduled job ${cronjob.id} failed`, { cause: error }));
    }
  }
  if (failures.length) {
    throw new AggregateError(failures, "One or more scheduled jobs failed");
  }
};
