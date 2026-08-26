/**
 * Cron job route for sending notifications about competition changes
 *
 * This route is designed to be triggered by a scheduled job
 * to periodically check and send notifications about updates to competitions.
 *
 * @route GET /api/cron
 * @requires Authorization header with a secret token for security
 * @returns {NextResponse} JSON response with job execution details or error
 *
 * @description
 * The cron job performs the following steps:
 * 1. Authenticates the request using a secret token provided in the Authorization header.
 * 2. Checks for any changes in competitions.
 * 3. Sends notifications about the changes to relevant users.
 * 4. Logs the duration of the job execution.
 */
import { NextRequest, NextResponse } from "next/server";

import {
  DEFAULT_STATE,
  ServiceQueueItem,
  Task,
  TASKS,
} from "@/types/ServiceQueueItem";
import { handleTaskScrape } from "@/lib/task-handlers/scrape";
import { handleTaskProcessQueue } from "@/lib/task-handlers/process-queue";
import { handleRemoveOutdatedCompetitions } from "@/lib/task-handlers/remove-outdated-competitions";
import { handleTaskCronjobs } from "@/lib/task-handlers/cronjobs";
import { serviceClient } from "@/lib/supabase/service-client";

export const runtime = "nodejs";
export const maxDuration = 60;

//
const getDataFieldAndTaskAndUpdateState = async (
  next_task: number
): Promise<{
  dataField: any;
  task: Task;
  row: ServiceQueueItem;
}> => {
  // get our next task from service_queue row where type === "state"
  const result = await serviceClient
    .from("service_queue")
    .select("*")
    .eq("type", "state")
    .single();
  // console.log(JSON.stringify(result?.data, null, 2));

  // note: this prefends infinite type: "state" tasks in case of any errors but it also means we need to have this in the database already!
  if (result.error || !result.data) {
    const message = result.error?.message || "Service queue state is missing";
    console.log(message);
    return {
      dataField: {},
      task: {
        type: "error-message",
        params: { message },
      },
      row: DEFAULT_STATE,
    };
  }

  const row = result.data as ServiceQueueItem;
  // console.log(data);

  const dataField = JSON.parse(row.data);
  const task = TASKS[(next_task || dataField.next_task) % TASKS.length];
  // console.log(JSON.stringify(task));

  // update the service_queue state only when we did not hardcode supply next_state for debugging
  if (!next_task) {
    dataField.next_task++; // increment before upsert to make sure dataField can be used later (for instance in cronjobs.ts)
    await serviceClient.from("service_queue").upsert({
      ...row,
      data: JSON.stringify(dataField),
      // data: JSON.stringify({
      //     ...dataField,
      //   next_task: dataField.next_task + 1,
      // }),
    });
  }

  return { dataField, task, row };
};

//
export async function GET(request: NextRequest) {
  try {
    // Authenticate the cron job request using a secret token
    const authHeader = request.headers.get("authorization");
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const startTime = Date.now();

    const { dataField, task, row } = await getDataFieldAndTaskAndUpdateState(
      Number(request.nextUrl.searchParams.get("next_step"))
    );

    switch (task.type) {
      case "scrape":
        await handleTaskScrape(dataField, task);
        break;

      case "process_queue": // Use combined handler
        await handleTaskProcessQueue(dataField, task);
        break;

      case "remove-outdated":
        await handleRemoveOutdatedCompetitions(dataField, task);
        break;

      case "cronjobs":
        await handleTaskCronjobs(dataField, task, row);
        break;

      default:
        const message = `Error: ${JSON.stringify(task)} (${JSON.stringify(
          dataField
        )})`;
        console.error(message);
        throw new Error(message);
    }

    const message = `${Date.now() - startTime}ms: ${JSON.stringify(task)}`;
    console.log(message);
    return NextResponse.json({ message });
  } catch (error) {
    console.error("Cron job failed:", error);
    return NextResponse.json(
      { error: (error as unknown as Error).message },
      { status: 500 }
    );
  }
}
