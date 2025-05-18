import { ServiceQueueItem, Task } from "@/types/ServiceQueueItem";
import { serviceClient } from "@/lib/supabase/service-client";
import { MINUTE } from "../constants"; // Assuming constants file exists
import { handlePush } from "./push"; // Import the single push item handler
import { handleSingleEmailItem } from "./email"; // Import the single email item handler

//
const MAX_SIMULTANEOUS_ITEMS = 10;
const RETRY_INTERVAL_MINUTES_QUEUE = 10;

// Fetches and processes pending email and push notifications from the queue
export const handleTaskProcessQueue = async (
  _dataField: any, // Not used directly here, but matches signature
  _task: Task // Not used directly here, but matches signature
) => {
  /////////////////
  // Fetch pending email and push items
  const { data: queueData, error: queueError } = await serviceClient
    .from("service_queue")
    .select("*")
    .in("type", ["email", "push"])
    .gt("n_retries_remaining", 0)
    .order("created_at", { ascending: true })
    .limit(MAX_SIMULTANEOUS_ITEMS);
  // console.log(`queueData?.length: ${queueData?.length}`);

  if (queueError) {
    console.error("Error fetching items from service_queue:", queueError);
    return;
  }

  // find out which items are ready to be tried again (or for the first time (updated === created))
  const itemsToProcess = (
    (queueData as ServiceQueueItem[] | null) ?? []
  ).filter(
    (item) =>
      !item.updated_at ||
      item.updated_at === item.created_at ||
      Date.now() >=
        new Date(item.updated_at).getTime() +
          RETRY_INTERVAL_MINUTES_QUEUE * MINUTE
  );
  // console.log(`itemsToProcess?.length: ${itemsToProcess?.length}`);

  if (itemsToProcess.length === 0) {
    // console.log("No pending email or push notifications to process.");
    return;
  }

  const emailCount = itemsToProcess.filter(
    (item) => item.type === "email"
  ).length;
  const pushCount = itemsToProcess.filter(
    (item) => item.type === "push"
  ).length;
  console.log(
    `Processing ${itemsToProcess.length} queue items (${emailCount} email, ${pushCount} push)...`
  );

  /////////////////
  // Process each item in the queue
  const processingPromises = itemsToProcess.map((item) => {
    if (item.type === "email") {
      console.log(`Processing email item ${item.id}`);
      return handleSingleEmailItem(item);
    } else if (item.type === "push") {
      console.log(`Processing push item ${item.id}`);
      return handlePush(item);
    }
    console.error(`Unknown notification type: ${item.type}`);
    return Promise.resolve(); // Should not happen
  });

  await Promise.all(processingPromises);
  console.log(`Finished processing batch of ${itemsToProcess.length} items.`);
};
