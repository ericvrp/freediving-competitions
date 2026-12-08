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

import { TASKS } from "@/types/ServiceQueueItem";
import { handleTaskScrape } from "@/lib/task-handlers/scrape";
import { handleTaskProcessQueue } from "@/lib/task-handlers/process-queue";
import { handleRemoveOutdatedCompetitions } from "@/lib/task-handlers/remove-outdated-competitions";
import { handleTaskCronjobs } from "@/lib/task-handlers/cronjobs";
import { serviceClient } from "@/lib/supabase/service-client";

export const runtime = "nodejs";
export const maxDuration = 60;
export const dynamic = "force-dynamic";

//
const getNextTask = async (override: number | null) => {
  const { data: row, error } = await serviceClient
    .from("service_queue")
    .select("*")
    .eq("type", "state")
    .single();
  if (error) throw error;

  const dataField = JSON.parse(row.data);
  const step = override ?? dataField.next_task;
  if (!Number.isSafeInteger(step) || step < 0) {
    throw new Error("Invalid cron task cursor");
  }
  const task = TASKS[step % TASKS.length];

  if (override === null) {
    dataField.next_task = step + 1;
    const { data: claimed, error } = await serviceClient
      .from("service_queue")
      .update({ data: JSON.stringify(dataField) })
      .eq("id", row.id)
      .eq("data", row.data)
      .select("id")
      .maybeSingle();
    if (error) throw error;
    if (!claimed) return null;
  }

  return { dataField, task, stateId: row.id };
};

//
export async function GET(request: NextRequest) {
  try {
    // Authenticate the cron job request using a secret token
    const secret = process.env.CRON_SECRET;
    if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const startTime = Date.now();

    const nextStep = request.nextUrl.searchParams.get("next_step");
    const override = nextStep === null ? null : Number(nextStep);
    if (
      override !== null &&
      (!nextStep?.trim() || !Number.isSafeInteger(override) || override < 0)
    ) {
      return NextResponse.json({ error: "Invalid next_step" }, { status: 400 });
    }

    const nextTask = await getNextTask(override);
    if (!nextTask) {
      return NextResponse.json({ message: "Cron task already claimed" });
    }
    const { dataField, task, stateId } = nextTask;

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
        await handleTaskCronjobs(stateId);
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
      { error: "Cron job failed" },
      { status: 500 }
    );
  }
}
