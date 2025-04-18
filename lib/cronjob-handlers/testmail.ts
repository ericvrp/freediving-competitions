import { CronjobFunctionParams } from "@/lib/task-handlers/cronjobs";
import {
  addToServiceQueue,
  getPushServiceQueueItem, // Import push queue helper
  type MailOptions,
  type PushPayload, // Import PushPayload type
} from "@/lib/notify";
import { serviceClient } from "@/lib/supabase/service-client"; // Import serviceClient

export const CronjobTestMail = async (params: CronjobFunctionParams) => {
  const [from, subject, text, recipients] = params;

  // console.log(`CronjobTestMail ${JSON.stringify(params)}`);

  for (const recipient of recipients) {
    const mailOptions: MailOptions = {
      from: `${from} <${process.env.EMAIL_FROM}>`,
      to: recipient,
      subject: subject as string,
      text: text as string,
      html: text as string,
    };

    // Queue Email
    await addToServiceQueue(mailOptions);

    // Queue Push for ADMIN_ONLY (assuming this cron is ADMIN_ONLY)
    const adminEmail = process.env.ADMIN_EMAIL;
    if (recipient === adminEmail) {
      // Find admin user ID using auth.admin method
      let adminUserId: string | null = null;
      let adminUserError: any = null;

      try {
        const { data: listUserData, error: listUserError } =
          await serviceClient.auth.admin.listUsers({
            page: 1,
            perPage: 100000,
          }); // FIXME! Fetch first 100000, adjust if needed

        if (listUserError) throw listUserError;

        const foundUser = listUserData.users.find(
          (user) => user.email === adminEmail
        );
        if (foundUser) {
          adminUserId = foundUser.id;
        } else {
          adminUserError = new Error("Admin user not found in list");
        }
      } catch (err) {
        adminUserError = err;
      }

      if (adminUserError || !adminUserId) {
        console.error(
          `Could not find admin user ID for email ${adminEmail}:`,
          adminUserError?.message || "Admin user not found"
        );
      } else {
        // adminUserId is valid here
        const pushPayload: PushPayload = {
          title: subject as string,
          body: text as string,
          // url: Optional URL if relevant
        };
        // Use serviceClient directly to insert push item
        await serviceClient
          .from("service_queue")
          .insert(getPushServiceQueueItem(adminUserId, pushPayload));
        console.log(`Queued ADMIN_ONLY push notification for ${adminEmail}`);
      }
    }
  }
};
