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
 *
 * @queryParam {string} [dry] - If set to "true", the job will run in dry mode and not send actual notifications.
 * @queryParam {string} [limitToOwnerEmails] - A comma-separated list of owner emails to limit notifications to.
 */
import { NextRequest, NextResponse } from "next/server";

import {
  DEFAULT_STATE,
  ServiceQueueItem,
  Task,
  TASKS,
} from "@/types/ServiceQueueItem";
import { handleTaskScrape } from "./task-handlers/scrape";
import { handleTaskEmail } from "./task-handlers/email";
import { handleRemoveOutdatedCompetitions } from "./task-handlers/remove-outdated-competitions";
import { serviceClient } from "@/lib/supabase/service-client";

//
const getTaskAndUpdateState = async (): Promise<Task> => {
  // get our next task from service_queue row where type === "state"
  const result = await serviceClient
    .from("service_queue")
    .select("*")
    .eq("type", "state")
    .single();
  // console.log(JSON.stringify(result?.data, null, 2));

  const data: ServiceQueueItem =
    (result?.data as ServiceQueueItem) || DEFAULT_STATE;
  // console.log(data);

  const { next_task } = JSON.parse(data.data);
  // const next_task = TASKS.length - 1;
  const task = TASKS[next_task % TASKS.length];
  // console.log(JSON.stringify(task));

  await serviceClient.from("service_queue").upsert({
    ...data,
    data: JSON.stringify({ next_task: next_task + 1 }),
  });

  return task;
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

    const url = new URL(request.url);
    const dry = url.searchParams.get("dry") === "true";
    const limitToOwnerEmails =
      url.searchParams
        .get("limitToOwnerEmails")
        ?.split(",")
        .map((email) => email.trim()) || [];

    const task = await getTaskAndUpdateState();
    switch (task.type) {
      case "scrape":
        await handleTaskScrape(task, dry, limitToOwnerEmails);
        break;

      case "email":
        await handleTaskEmail(task);
        break;

      case "remove-outdated":
        await handleRemoveOutdatedCompetitions(task);
        break;

      default:
        const message = `Error: unknown task type "${task.type}"`;
        console.error(message);
        throw new Error(message);
    }

    const message = `Cronjob took ${Date.now() - startTime}ms to run.`;
    console.log(message);
    return NextResponse.json({ message });
  } catch (error) {
    return NextResponse.json({ error: (error as unknown as Error).message });
  }
}
