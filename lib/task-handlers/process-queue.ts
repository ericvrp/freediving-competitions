import { ServiceQueueItem, Task } from "@/types/ServiceQueueItem";
import { serviceClient } from "@/lib/supabase/service-client";
import { MINUTE } from "../constants"; // Assuming constants file exists
import { handlePush } from "./push"; // Import the single push item handler
import { handleSingleEmailItem } from "./email"; // Import the single email item handler

// Constants for processing (can be shared or specific)
const MAX_SIMULTANEOUS_ITEMS = 10; // Max items (email + push) to process per run
const MAX_RETRIES_QUEUE = 3;
const RETRY_INTERVAL_MINUTES_QUEUE = 10;

// Fetches and processes pending email and push notifications from the queue
export const handleTaskProcessQueue = async (
  _dataField: any, // Not used directly here, but matches signature
  _task: Task // Not used directly here, but matches signature
) => {
  // Fetch pending email items
  const { data: emailData, error: emailError } = await serviceClient
    .from("service_queue")
    .select("*")
    .eq("type", "email")
    .gt("n_retries_remaining", 0)
    .order("created_at", { ascending: true })
    .limit(MAX_SIMULTANEOUS_ITEMS);
  // console.log(`emailData?.length: ${emailData?.length}`);

  if (emailError) {
    console.error("Error fetching email items from service_queue:", emailError);
    // Decide if we should stop or continue processing push items
  }

  // Fetch pending push items
  const { data: pushData, error: pushError } = await serviceClient
    .from("service_queue")
    .select("*")
    .eq("type", "push")
    .gt("n_retries_remaining", 0)
    .order("created_at", { ascending: true })
    .limit(MAX_SIMULTANEOUS_ITEMS); // Use same limit or adjust
  // console.log(`pushData?.length: ${pushData?.length}`);

  if (pushError) {
    console.error("Error fetching push items from service_queue:", pushError);
    // Decide if we should stop or continue processing email items
  }

  const emailQueue = ((emailData as ServiceQueueItem[] | null) ?? [])
    .filter(
      (item) =>
        !item.updated_at ||
        Date.now() >=
          new Date(item.updated_at).getTime() +
            RETRY_INTERVAL_MINUTES_QUEUE * MINUTE
    )
    .slice(0, MAX_SIMULTANEOUS_ITEMS); // Ensure total doesn't exceed limit if fetched separately
  // console.log(`emailQueue?.length: ${emailQueue?.length}`);

  const pushQueue = ((pushData as ServiceQueueItem[] | null) ?? [])
    .filter(
      (item) =>
        !item.updated_at ||
        Date.now() >=
          new Date(item.updated_at).getTime() +
            RETRY_INTERVAL_MINUTES_QUEUE * MINUTE
    )
    .slice(0, MAX_SIMULTANEOUS_ITEMS - emailQueue.length); // Adjust limit based on emails fetched
  // console.log(`pushQueue?.length: ${pushQueue?.length}`);

  const itemsToProcess = [...emailQueue, ...pushQueue];

  if (itemsToProcess.length > 0) {
    console.log(
      `Processing ${itemsToProcess.length} queue items (${emailQueue.length} email, ${pushQueue.length} push)...`
    );

    const processingPromises = itemsToProcess.map((item) => {
      if (item.type === "email") {
        // Use the refactored single item handler
        // console.log(`Processing email item ${item.id}`); // Logging is inside the handler
        return handleSingleEmailItem(item);
      } else if (item.type === "push") {
        // console.log(`Processing push item ${item.id}`); // Logging is inside the handler
        return handlePush(item);
      }
      console.log(`Unknown notification type: ${item.type}`);
      return Promise.resolve(); // Should not happen
    });

    await Promise.all(processingPromises);
    console.log(`Finished processing batch of ${itemsToProcess.length} items.`);
  } else {
    // console.log("No pending email or push notifications to process.");
  }
};

// TODO: Refactor handleTaskEmail in email.ts to handle a single item,
// similar to handlePush, or create a new handleSingleEmail function.
// The current handleTaskEmail fetches its own batch.
