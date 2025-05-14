import { CronjobFunctionParams } from "@/lib/task-handlers/cronjobs";
import { createAndQueueNotification } from "@/lib/notify";
import { NotificationType } from "@/types/NotificationType";
import { getUserEmailToIdMap } from "@/lib/db/user-utils";

export const CronjobTestNotification = async (
  params: CronjobFunctionParams
) => {
  const [_from, subject, text, recipients] = params; // _from is not directly used by createAndQueueNotification for sender email

  // console.log(`CronjobTestNotification ${JSON.stringify(params)}`);

  // Fetch all users once to map emails to user IDs efficiently using the utility function
  const userEmailToIdMap = await getUserEmailToIdMap();

  for (const recipientEmail of recipients) {
    const userId = userEmailToIdMap[recipientEmail];

    if (!userId) {
      console.warn(
        `Could not find user ID for email ${recipientEmail}, skipping notification. User not found.`
      );
      continue; // Skip if user ID cannot be found
    }

    const notificationTitle = subject as string;
    const notificationContent = text as string;
    // For a test mail, this is likely an admin type notification
    const notificationType: NotificationType = "FROM_ADMIN";

    const linkTo = process.env.NEXT_PUBLIC_SITE_URL!; // Ensure this is set in your environment

    const result = await createAndQueueNotification(
      userId,
      recipientEmail,
      notificationType,
      notificationTitle,
      notificationContent,
      linkTo
      // textContent will use fallback from content
    );

    if (result.success) {
      console.log(
        `Successfully created and queued notification (ID: ${
          result.notificationId
        }) for ${recipientEmail} (Test Mail). Channels attempted: ${result.channelsAttempted.join(
          ", "
        )}`
      );
    } else {
      console.error(
        `Failed to create/queue notification for ${recipientEmail} (Test Mail). Error: ${result.error}`
      );
    }
  }
};
