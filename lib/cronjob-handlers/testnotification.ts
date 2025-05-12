import { CronjobFunctionParams } from "@/lib/task-handlers/cronjobs";
import { createAndQueueNotification } from "@/lib/notify";
import { serviceClient } from "@/lib/supabase/service-client";
import { NotificationType } from "@/types/NotificationType";

export const CronjobTestNotification = async (
  params: CronjobFunctionParams
) => {
  const [_from, subject, text, recipients] = params; // _from is not directly used by createAndQueueNotification for sender email

  // console.log(`CronjobTestNotification ${JSON.stringify(params)}`);

  for (const recipientEmail of recipients) {
    let userId: string | null = null;
    let userError: any = null;

    try {
      // Attempt to find the user by email to get their ID
      // This part remains similar, as createAndQueueNotification needs userId
      const { data: listUserData, error: listUserError } =
        await serviceClient.auth.admin.listUsers({ page: 1, perPage: 100000 }); // FIXME!

      if (listUserError) throw listUserError;

      const foundUser = listUserData.users.find(
        (user) => user.email === recipientEmail
      );

      if (foundUser) {
        userId = foundUser.id;
      } else {
        userError = new Error(`User not found with email ${recipientEmail}`);
      }
    } catch (err) {
      userError = err;
    }

    if (userError || !userId) {
      console.error(
        `Could not find user ID for email ${recipientEmail}, skipping notification. Error: `,
        userError?.message || "User not found"
      );
      continue; // Skip if user ID cannot be found
    }

    const notificationTitle = subject as string;
    const notificationContent = text as string;
    // For a test mail, this is likely an admin type notification
    const notificationType: NotificationType = "FROM_ADMIN";

    const result = await createAndQueueNotification(
      userId,
      recipientEmail,
      notificationType,
      notificationTitle,
      notificationContent
      // linkTo and pushPayloadOverrides can be omitted for default behavior
      // textContent will use fallback from content
      // respectUserPreferences will default to true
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
