import { ServiceQueueItem, Task } from "@/types/ServiceQueueItem";
import { serviceClient } from "@/lib/supabase/service-client";
import { MINUTE } from "../constants";
import { handlePush } from "./push";
import { handleSingleEmailItem } from "./email";

//
const MAX_SIMULTANEOUS_ITEMS = 5;
const RETRY_INTERVAL_MINUTES_QUEUE = 10;

// Fetches and processes pending email and push notifications from the queue
export const handleTaskProcessQueue = async (
  _dataField: any, // Not used directly here, but matches signature
  _task: Task // Not used directly here, but matches signature
) => {
  const itemsToProcess: ServiceQueueItem[] = [];
  let lastId: number | undefined;

  while (itemsToProcess.length < MAX_SIMULTANEOUS_ITEMS) {
    const query = serviceClient
      .from("service_queue")
      .select("*")
      .in("type", ["email", "push"])
      .gt("n_retries_remaining", 0)
      .order("id")
      .limit(50);
    if (lastId !== undefined) query.gt("id", lastId);

    const { data, error } = await query;
    if (error) throw error;
    if (!data.length) break;

    for (const item of data) {
      const lastAttempt = new Date(item.updated_at).getTime();
      const now = Date.now();
      if (
        item.updated_at &&
        item.updated_at !== item.created_at &&
        now - lastAttempt < RETRY_INTERVAL_MINUTES_QUEUE * MINUTE
      ) {
        continue;
      }

      // Move the row into its retry window only if another worker hasn't
      // changed it since we read it. An interrupted worker's claim expires.
      const claimTime = new Date(Math.max(now, (lastAttempt || 0) + 1));
      const claim = serviceClient
        .from("service_queue")
        .update({ updated_at: claimTime.toISOString() })
        .eq("id", item.id)
        .eq("n_retries_remaining", item.n_retries_remaining);
      if (item.updated_at === null) claim.is("updated_at", null);
      else claim.eq("updated_at", item.updated_at);

      const { data: claimed, error: claimError } = await claim
        .select("*")
        .maybeSingle();
      if (claimError) throw claimError;
      if (claimed) itemsToProcess.push(claimed as ServiceQueueItem);
      if (itemsToProcess.length === MAX_SIMULTANEOUS_ITEMS) break;
    }
    lastId = data[data.length - 1].id;
  }

  const results = await Promise.allSettled(
    itemsToProcess.map((item) =>
      item.type === "email" ? handleSingleEmailItem(item) : handlePush(item)
    )
  );
  const failures = results.flatMap((result) =>
    result.status === "rejected" ? [result.reason] : []
  );
  if (failures.length) {
    throw new AggregateError(failures, "Could not finish processing the notification queue");
  }
};
