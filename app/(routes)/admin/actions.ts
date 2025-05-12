"use server";

import {
  // MailOptions, // No longer needed directly here
  // PushPayload, // No longer needed directly here
  createAndQueueNotification, // Import the central notification function
} from "@/lib/notify";
import { serviceClient } from "@/lib/supabase/service-client";
import { NotificationType } from "@/types/NotificationType";

// Server Action to create and queue notifications, respecting user preferences
export async function queueNotificationAction(data: {
  title: string;
  content: string;
  type: NotificationType;
  emails?: string; // emails are expected to be comma-separated
}): Promise<{ success: boolean; message: string }> {
  const supabase = serviceClient; // Use the imported service client directly
  const { title, content, type, emails } = data;

  let successCount = 0;
  let failureCount = 0;
  const errorMessages: string[] = [];

  try {
    if (!emails) {
      throw new Error("Emails are required for notifications.");
    }

    const emailList = emails
      .split(",")
      .map((email) => email.trim())
      .filter((email) => email);

    if (emailList.length === 0) {
      throw new Error("No valid email addresses provided.");
    }

    // Fetch all users once to map emails to user IDs efficiently
    const { data: allUsersData, error: listUserError } =
      await supabase.auth.admin.listUsers({ page: 1, perPage: 100000 }); // Adjust perPage if necessary

    if (listUserError) {
      throw new Error(`Failed to list users: ${listUserError.message}`);
    }
    const userMap = new Map(
      allUsersData.users.map((user) => [user.email, user.id])
    );

    for (const email of emailList) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        console.warn(`Skipping invalid email format: ${email}`);
        failureCount++;
        errorMessages.push(`Invalid email format: ${email}`);
        continue;
      }

      const userId = userMap.get(email);
      if (!userId) {
        console.warn(`Skipping email, user not found: ${email}`);
        failureCount++;
        errorMessages.push(`User not found for email: ${email}`);
        continue;
      }

      // Call the central notification creation and queuing function
      const result = await createAndQueueNotification(
        userId,
        email,
        type,
        title,
        content
        // linkTo can be null/undefined if not applicable for admin notifications
        // pushPayloadOverrides can be null/undefined
        // textContent will use fallback from content
        // respectUserPreferences will default to true
      );

      if (result.success) {
        successCount++;
        console.log(
          `Successfully created and queued notification (ID: ${
            result.notificationId
          }) for ${email}. Channels attempted: ${result.channelsAttempted?.join(
            ", "
          )}`
        );
      } else {
        failureCount++;
        const errorMessage = `Failed for ${email}: ${
          result.error || "Unknown error"
        }`;
        console.error(errorMessage);
        errorMessages.push(errorMessage);
      }
    }

    let finalMessage = "";
    if (successCount > 0) {
      finalMessage += `${successCount} notification(s) successfully processed. `;
    }
    if (failureCount > 0) {
      finalMessage += `${failureCount} notification(s) failed.`;
      if (errorMessages.length > 0) {
        finalMessage += ` Errors: ${errorMessages.join("; ")}`;
      }
    }
    if (successCount === 0 && failureCount === 0) {
      finalMessage = "No notifications were processed (e.g., no valid emails).";
    }

    return {
      success: successCount > 0 && failureCount === 0, // Overall success if all processed successfully
      message: finalMessage.trim(),
    };
  } catch (error: any) {
    console.error("Error in queueNotificationAction:", error);
    return {
      success: false,
      message: `Critical error: ${error.message}. ${errorMessages.join("; ")}`,
    };
  }
}
