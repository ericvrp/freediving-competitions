import { ServiceQueueItem } from "@/types/ServiceQueueItem";
import { serviceClient } from "@/lib/supabase/service-client";

/**
 * Handles the failure of a task item in the service queue, updating retry counts and error messages.
 * Marks the item as permanently failed if retries are exhausted.
 *
 * @param item The service queue item that failed.
 * @param error The error object or message describing the failure.
 */
export const handleTaskFailure = async (item: ServiceQueueItem, error: any) => {
  if (!item?.id) {
    console.error(
      `Error in handleTaskFailure: no id in ${JSON.stringify(item)}`
    );
    return;
  }

  // Log the error without storing it in the DB
  const errorMessage = error?.message || String(error);
  console.error(
    `Handling failure for item ${item.id} (Type: ${item.type}). Error: ${errorMessage}`
  );

  // Use nullish coalescing for safety, default to 0 if null/undefined before check
  const currentRetries = item.n_retries_remaining ?? 0;

  if (currentRetries > 0) {
    // If retries were > 0 before this failure, decrement the count
    const newRetryCount = currentRetries - 1;
    const { error: updateError } = await serviceClient
      .from("service_queue")
      .update({
        n_retries_remaining: newRetryCount,
        updated_at: "now()", // Update timestamp on failure
      })
      .eq("id", item.id);
    if (updateError) throw updateError;
    console.log(
      `Task item ${item.id} failed, ${newRetryCount} retries remaining.`
    );
  } else {
    // If retries were already 0 or less, delete the item (matching original logic)
    console.log(
      `Task item ${item.id} failed with no retries remaining. Deleting from queue.`
    );
    await handleTaskSuccess(item);
  }
};

/**
 * Handles the successful completion of a task item by deleting it from the queue.
 *
 * @param item The service queue item that succeeded.
 */
export const handleTaskSuccess = async (item: ServiceQueueItem) => {
  if (!item?.id) {
    console.error(
      `Error in handleTaskSuccess: no id in ${JSON.stringify(item)}`
    );
    return;
  }
  // console.log(`Handling success for item ${item.id} (Type: ${item.type}). Deleting.`);
  const { error } = await serviceClient.from("service_queue").delete().eq("id", item.id);
  if (error) throw error;
  console.log(`Task item ${item.id} processed successfully and deleted.`);
};
