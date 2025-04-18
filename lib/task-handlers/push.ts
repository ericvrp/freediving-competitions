import { ServiceQueueItem, Task } from "@/types/ServiceQueueItem";
import { serviceClient } from "@/lib/supabase/service-client";
import { MINUTE } from "../constants";
import { sendNotification } from "@/app/(experimental)/push/actions";
import { handleTaskFailure, handleTaskSuccess } from "./utils"; // Import shared handlers

// Constants for push processing (similar to email)
const MAX_SIMULTANEOUS_PUSH = 10; // Adjust as needed
const RETRY_INTERVAL_MINUTES_PUSH = 10; // Shorter retry for push? Adjust as needed

// Define structure for push notification data stored in the queue
type PushQueueData = {
  userId: string;
  payload: {
    title: string;
    body: string;
    url?: string;
    // Include other payload fields as needed (icon, badge, etc.)
  };
};

// Processes a single push notification item from the queue
export const handlePush = async (item: ServiceQueueItem) => {
  console.log(`Handling push notification item ID: ${item.id}`);
  let data: PushQueueData;

  try {
    data = JSON.parse(item.data);
    if (
      !data.userId ||
      !data.payload ||
      !data.payload.title ||
      !data.payload.body
    ) {
      throw new Error("Invalid push notification data structure");
    }
  } catch (error) {
    console.error(
      `Error parsing push notification data for item ${item.id}:`,
      error
    );
    // Mark as failed permanently or handle error appropriately
    await serviceClient
      .from("service_queue")
      .update({ n_retries_remaining: 0, error_message: "Invalid data format" })
      .eq("id", item.id!);
    return;
  }

  try {
    console.log(`Attempting to send push to user ${data.userId}`);
    // Call the actual sendNotification function, stringifying the payload
    await sendNotification(data.userId, JSON.stringify(data.payload));

    // Remove placeholder log if sendNotification doesn't throw on success
    // console.log(
    //   `Placeholder: Successfully processed push for user ${data.userId}`
    // );

    // Use shared success handler
    await handleTaskSuccess(item);
  } catch (error: any) {
    console.error(
      `Error sending push notification for item ${item.id} to user ${data.userId}:`,
      error
    );

    // Use shared failure handler
    await handleTaskFailure(item, error);
  }
};

// Fetches and processes pending push notifications from the queue
export const handleTaskProcessPushQueue = async (
  _dataField: any, // Not used directly here, but matches signature
  _task: Task // Not used directly here, but matches signature
) => {
  const { data, error } = await serviceClient
    .from("service_queue")
    .select("*")
    .eq("type", "push")
    .order("n_retries_remaining", { ascending: false })
    .limit(MAX_SIMULTANEOUS_PUSH);

  if (error) {
    console.error("Error fetching push items from service_queue:", error);
    return;
  }

  const pushQueue = (data as ServiceQueueItem[]).filter(
    (item) =>
      !item.updated_at || // Process if never updated (never failed)
      Date.now() >=
        new Date(item.updated_at).getTime() +
          RETRY_INTERVAL_MINUTES_PUSH * MINUTE // Or if retry interval passed
  );

  if (pushQueue.length) {
    console.log(
      `Processing ${pushQueue.length} push notification${
        pushQueue.length === 1 ? "" : "s"
      }`
    );
    const processingPromises = pushQueue.map((item) => handlePush(item));
    await Promise.all(processingPromises);
  } else {
    // console.log("No pending push notifications to process.");
  }
};
