import { ServiceQueueItem } from "@/types/ServiceQueueItem";
import { serviceClient } from "@/lib/supabase/service-client";
import { sendPushNotificationToUser } from "@/lib/webpush-sender";
import { handleTaskFailure, handleTaskSuccess } from "./utils";
import type { PushPayload } from "@/lib/notify";
import { PUSH_NOTIFICATIONS_DISABLED } from "@/lib/constants";

// Define structure for push notification data stored in the queue - Ensure this matches PushPayload
type PushQueueData = {
  userId: string;
  payload: PushPayload; // Use the imported PushPayload type
};

// Processes a single push notification item from the queue
export const handlePush = async (item: ServiceQueueItem) => {
  console.log(`Handling push notification item ID: ${item.id}`);

  if (PUSH_NOTIFICATIONS_DISABLED) {
    console.log(`Removing disabled push notification item ${item.id}`);
    await handleTaskSuccess(item);
    return;
  }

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
    await sendPushNotificationToUser(data.userId, data.payload);

    // Remove placeholder log if sendPushNotificationToUser doesn't throw on success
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
