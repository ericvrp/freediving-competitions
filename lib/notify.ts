import { createDatabaseUtils } from "@/lib/db";
import { scrapeCompetitions } from "@/scrapers";
import { notifyAboutThisCompetition } from "@/lib/notifyAboutThisCompetition";
import { Competition } from "@/types/Competition";
import {
  ServiceQueueItem,
  ServiceQueueItemType,
  TaskParams,
} from "@/types/ServiceQueueItem";
import { serviceClient } from "@/lib/supabase/service-client";
import { createGoogleMapsUrl } from "@/lib/freediving";
import { FilterSubscription } from "@/types/FilterSubscription";
import { type NotificationType } from "@/types/NotificationType";

export const MAX_RETRIES = 3;

// Define structure for push notification data
export type PushPayload = {
  title: string;
  body: string;
  url?: string; // Optional URL to open on click
  // Add other relevant fields like icon, badge, etc. if needed
};

//
export type MailOptions = {
  from: string;
  to: string;
  subject: string;
  text: string;
  html: string;
};

//
export const getServiceQueueItem = (
  subscription: FilterSubscription,
  competitionsToNotifyAbout: Competition[]
) => {
  // FilterSubscriptionSchema.parse(subscription);

  const siteUrl = "https://freedivingcompetitions.be-water.nl";

  let html = `<main>`;

  html += competitionsToNotifyAbout
    .map(
      (comp) => `
  <section>
    <table>
      <tr><td>Event</td><td><emp>${comp.name}</emp></td></tr>
      <tr><td>Date</td><td>${comp.startDate}${
        comp.endDate !== comp.startDate ? ` > ${comp.endDate}` : ""
      }</td></tr>
        <tr><td>Organization</td><td>${comp.organization}</td></tr>
      <tr><td>Type</td><td>${comp.type}</td></tr>
      <tr><td>Venue</td><td>${
        comp.venue
          ? `<a href="${createGoogleMapsUrl(comp.venue)}">${comp.venue}</a>`
          : "-"
      }</td></tr>
      <tr><td>Location</td><td>${
        comp.location
          ? `<a href="${createGoogleMapsUrl(comp.location)}">${
              comp.location
            }</a>`
          : "-"
      }</td></tr>
      <tr><td>Details</td><td>${`<a href="${comp.url}">${comp.url}</a>`}</td></tr>
    <table>
  </section>
`
    )
    .join("  <hr />");
  html += `
  <hr />
  <br />
  <section>
    More features: 
    <a href="${siteUrl}/calendars">Calendars</a> | 
    <a href="${siteUrl}/points">Points</a> | 
    <a href="${siteUrl}/training">Training</a> | 
    <a href="${siteUrl}/countdown">Countdown</a>
    <br />
    <a href="${siteUrl}/calendars?subscriptionId=${subscription.id}" style="color: gray; font-size: 0.9em; font-weight: 300;">Manage subscription</a>
  </section>
</main>`;
  // console.log(html);

  const text = competitionsToNotifyAbout
    .map(
      (comp) => `
Event         ${comp.name}
Date          ${comp.startDate}${
        comp.endDate !== comp.startDate ? ` > ${comp.endDate}` : ""
      }
Organization  ${comp.organization}
Type          ${comp.type}
Venue         ${comp.venue}
Location      ${comp.location}
Details       ${comp.url}
`
    )
    .join("");

  // console.log(
  //   `getServiceQueueItem for ${JSON.stringify(
  //     competitionsToNotifyAbout,
  //     null,
  //     2
  //   )} -> ${message}`
  // );

  const mailOptions: MailOptions = {
    from: `${process.env.EMAIL_SERVER_USER} <${process.env.EMAIL_FROM}>`,
    to: subscription.ownerEmail,
    subject: `Updates for ${subscription.name}`,
    text,
    html,
  };

  return serviceQueueItem(mailOptions);
};

//
export const serviceQueueItem = (
  mailOptions: MailOptions,
  type: ServiceQueueItemType = "email"
) => {
  const item: ServiceQueueItem = {
    type,
    data: JSON.stringify(mailOptions),
    n_retries_remaining: MAX_RETRIES,
  };

  return item;
};

// Helper function to create a push notification service queue item
export const getPushServiceQueueItem = (
  userId: string,
  payload: PushPayload
): ServiceQueueItem => {
  const item: ServiceQueueItem = {
    type: "push", // Set type to 'push'
    data: JSON.stringify({ userId, payload }), // Store userId and payload
    n_retries_remaining: MAX_RETRIES, // Use same retry logic for now
  };
  return item;
};

// Helper function to check user notification preferences
export const checkUserNotificationPreferences = async (
  userId: string,
  notificationType: NotificationType
): Promise<{ emailEnabled: boolean; pushEnabled: boolean }> => {
  let emailEnabled = true; // Default: Email enabled
  let pushEnabled = notificationType === "FROM_ADMIN"; // Default: Push disabled unless FROM_ADMIN

  try {
    const { data: prefData, error: prefError } = await serviceClient
      .from("user_notification_preferences")
      .select("email_enabled, push_enabled")
      .eq("user_id", userId)
      .eq("notification_type", notificationType)
      .single();

    if (prefError && prefError.code !== "PGRST116") {
      // PGRST116: 'The result contains 0 rows' - means no preference set, use defaults
      console.error(
        `Error fetching preferences for user ${userId}, type ${notificationType}:`,
        prefError.message
      );
      // Proceed with defaults in case of error fetching preferences
    } else if (prefData) {
      // If preferences are found, update the defaults
      emailEnabled = prefData.email_enabled;
      pushEnabled = prefData.push_enabled;
    }
    // If no preferences are found (PGRST116), defaults are used.
  } catch (error) {
    console.error(
      `Unexpected error fetching preferences for user ${userId}, type ${notificationType}:`,
      error instanceof Error ? error.message : String(error)
    );
    // Proceed with defaults in case of unexpected errors
  }

  return { emailEnabled, pushEnabled };
};

// New helper function to queue notifications for a single user based on preferences
export const queueNotificationsForUser = async (
  userId: string,
  email: string, // User's email address
  notificationType: NotificationType,
  title: string,
  content: string,
  pushPayloadOverrides?: Partial<PushPayload> // Optional overrides for push payload
): Promise<ServiceQueueItem[]> => {
  const itemsToQueue: ServiceQueueItem[] = [];

  try {
    const { emailEnabled, pushEnabled } =
      await checkUserNotificationPreferences(userId, notificationType);

    console.log(
      `Prefs for ${email} (User ${userId}), Type ${notificationType}: Email=${emailEnabled}, Push=${pushEnabled}`
    );

    // Queue email if enabled
    if (emailEnabled) {
      const mailOptions: MailOptions = {
        from: `${process.env.EMAIL_SERVER_USER} <${process.env.EMAIL_FROM}>`,
        to: email,
        subject: title, // Use the provided title directly
        text: content,
        html: `<p>${content.replace(/\n/g, "<br>")}</p>`,
      };
      itemsToQueue.push(serviceQueueItem(mailOptions));
      console.log(`Queuing email for ${email}`);
    }

    // Queue push notification if enabled
    if (pushEnabled) {
      // Construct base push payload
      const basePushPayload: PushPayload = {
        title: title, // Use the provided title
        body: content.substring(0, 100) + (content.length > 100 ? "..." : ""), // Truncate body
        // url: Optional - Add a relevant URL if applicable
      };
      // Apply overrides if provided
      const finalPushPayload = { ...basePushPayload, ...pushPayloadOverrides };

      itemsToQueue.push(getPushServiceQueueItem(userId, finalPushPayload));
      console.log(`Queuing push notification for User ID: ${userId}`);
    }

    if (!emailEnabled && !pushEnabled) {
      console.log(
        `Skipping notifications for ${email} (User ${userId}) as both are disabled for type ${notificationType}.`
      );
    }
  } catch (error) {
    console.error(
      `Error preparing notifications for user ${userId} (${email}), type ${notificationType}:`,
      error instanceof Error ? error.message : String(error)
    );
    // Decide if you want to throw, return empty, or handle differently
  }

  return itemsToQueue;
};

//
// Central function to create a notification record and queue tasks for delivery channels
export const createAndQueueNotification = async (
  userId: string,
  email: string, // User's email, primarily for logging or if email channel is directly constructed here
  notificationType: NotificationType,
  title: string,
  content: string, // Primarily intended for HTML or rich content
  linkTo?: string | null,
  pushPayloadOverrides?: Partial<PushPayload>,
  textContent?: string, // Optional plain text version
  respectUserPreferences: boolean = true // New flag, default true
): Promise<{
  success: boolean;
  notificationId?: string;
  channelsAttempted: string[];
  error?: string;
}> => {
  let notificationId: string | undefined;
  const channelsAttempted: string[] = [];
  const itemsToQueue: ServiceQueueItem[] = [];
  let emailEnabled = false; // Initialize flags
  let pushEnabled = false;

  try {
    // 1. Insert into notifications table
    const { data: notificationData, error: notificationError } =
      await serviceClient
        .from("notifications")
        .insert({
          user_id: userId,
          notification_type: notificationType,
          title,
          content,
          link_to: linkTo,
          channels_attempted: [], // Initially empty, will be updated
        })
        .select("id")
        .single();

    if (notificationError) {
      console.error(
        "Error creating notification record:",
        notificationError.message
      );
      return {
        success: false,
        channelsAttempted,
        error: `Failed to create notification record: ${notificationError.message}`,
      };
    }
    notificationId = notificationData.id;

    // 2. Check preferences OR assume enabled if not respecting
    if (respectUserPreferences) {
      const prefs = await checkUserNotificationPreferences(
        userId,
        notificationType
      );
      emailEnabled = prefs.emailEnabled;
      pushEnabled = prefs.pushEnabled;
      console.log(
        `Notification ${notificationId}: Respecting prefs for User ${userId} (${notificationType}) - Email: ${emailEnabled}, Push: ${pushEnabled}`
      );
    } else {
      // If not respecting preferences, assume we intend to try both channels
      // The actual sending will depend on whether the user has subscriptions/tokens,
      // but we attempt to queue for both based on this flag.
      emailEnabled = true;
      pushEnabled = true;
      console.log(
        `Notification ${notificationId}: Overriding prefs for User ${userId} (${notificationType}) - Attempting Email & Push`
      );
    }

    // 3. Determine Channels based on the outcome of step 2
    if (emailEnabled) channelsAttempted.push("email");
    if (pushEnabled) channelsAttempted.push("push");

    // 4. Update channels_attempted in the notifications record
    if (notificationId && channelsAttempted.length > 0) {
      const { error: updateError } = await serviceClient
        .from("notifications")
        .update({ channels_attempted: channelsAttempted })
        .eq("id", notificationId);

      if (updateError) {
        // Log error but proceed with queueing if possible, as notification record exists
        console.error(
          `Error updating channels_attempted for notification ${notificationId}:`,
          updateError.message
        );
      }
    }

    // 5. Prepare & Insert service_queue Items
    if (emailEnabled) {
      const mailOptions: MailOptions = {
        from: `${process.env.EMAIL_SERVER_USER} <${process.env.EMAIL_FROM}>`,
        to: email, // Assuming email parameter is the user's actual email for this channel
        subject: title,
        text: textContent || content, // Use textContent if provided, otherwise fallback to content
        html: `<p>${content.replace(/\n/g, "<br>")}</p>${
          // Keep using content for HTML base
          linkTo ? `<p><a href="${linkTo}">View details</a></p>` : ""
        }`,
      };
      itemsToQueue.push(serviceQueueItem(mailOptions));
      console.log(
        `Preparing email for ${email} for notification ${notificationId}`
      );
    }

    if (pushEnabled) {
      // Use textContent for push body if available, otherwise fallback to main content
      const pushBodyContent = textContent || content;
      const basePushPayload: PushPayload = {
        title: title,
        body:
          pushBodyContent.substring(0, 100) +
          (pushBodyContent.length > 100 ? "..." : ""),
        url: linkTo || undefined, // Use linkTo if provided
      };
      const finalPushPayload = { ...basePushPayload, ...pushPayloadOverrides };
      itemsToQueue.push(getPushServiceQueueItem(userId, finalPushPayload));
      console.log(
        `Preparing push notification for User ID: ${userId} for notification ${notificationId}`
      );
    }

    if (itemsToQueue.length > 0) {
      const { error: queueError } = await serviceClient
        .from("service_queue")
        .insert(itemsToQueue);
      if (queueError) {
        console.error(
          `Error inserting into service_queue for notification ${notificationId}:`,
          queueError.message
        );
        // Partial success: notification created, channels updated, but queueing failed
        return {
          success: false,
          notificationId,
          channelsAttempted,
          error: `Failed to queue tasks: ${queueError.message}`,
        };
      }
      console.log(
        `${itemsToQueue.length} tasks queued for notification ${notificationId}`
      );
    } else {
      console.log(
        `No channels enabled for notification type ${notificationType} for user ${userId}. Notification ${notificationId} created but no tasks queued.`
      );
    }

    return { success: true, notificationId, channelsAttempted };
  } catch (error) {
    console.error(
      `Unexpected error in createAndQueueNotification for user ${userId}, type ${notificationType}:`,
      error instanceof Error ? error.message : String(error)
    );
    return {
      success: false,
      notificationId,
      channelsAttempted,
      error: `Unexpected error: ${
        error instanceof Error ? error.message : String(error)
      }`,
    };
  }
};

//
export const addToServiceQueue = async (
  mailOptions: MailOptions,
  type: ServiceQueueItemType = "email"
) => {
  await serviceClient
    .from("service_queue")
    .insert(serviceQueueItem(mailOptions, type));
};

//
export const addCompetitionChangeEmailsToTheServiceQueue = async (
  params: TaskParams
) => {
  const db = await createDatabaseUtils(serviceClient);
  const [allExistingCompetitions, competitions] = await Promise.all([
    db.getAllCompetitions(),
    scrapeCompetitions(params),
  ]);

  const existingCompetitions = allExistingCompetitions.reduce(
    (acc: Record<string, Competition>, item) => {
      acc[item.url] = item;
      return acc;
    },
    {}
  );
  // console.log(JSON.stringify(existingCompetitions, null, 2));

  // update update_at for all scraped competitions
  if (!competitions.length) return;

  // console.log(
  //   competitions.length,
  //   "x: ",
  //   JSON.stringify(competitions[0], null, 2)
  // );

  const upsertCompetitions = competitions.map((competition) => ({
    url: competition.url,
    data: JSON.stringify(competition),
    updated_at: "now()",
  }));
  // console.log(JSON.stringify(upsertCompetitions, null, 2));

  await serviceClient.from("competitions").upsert(upsertCompetitions);

  //
  const changedCompetitions: Competition[] = [];

  for (const competition of competitions) {
    const existingCompetition = existingCompetitions[competition.url]; // await db.getCompetition(competition.url);

    const hasCompetitionChanged =
      !existingCompetition ||
      JSON.stringify(existingCompetition) !== JSON.stringify(competition);

    if (!hasCompetitionChanged) continue;

    changedCompetitions.push(competition);
  }

  // TODO #10: Handle notification.include === "ALL" (early exit here maybe not possible in that case)

  if (!changedCompetitions.length) return;

  // console.log(
  //   `DEBUG changedCompetitions: ${JSON.stringify(changedCompetitions, null, 2)}`
  // );

  //
  const filterSubscriptions = await db.getAllFilterSubscriptions();
  const siteUrl = "https://freedivingcompetitions.be-water.nl";

  for (const filterSubscription of filterSubscriptions) {
    let userId: string | null = null;
    let userError: any = null;

    try {
      const { data: listUserData, error: listUserError } =
        await serviceClient.auth.admin.listUsers({ page: 1, perPage: 100000 }); // FIXME! Fetch first 100000, adjust if needed

      if (listUserError) throw listUserError;
      const foundUser = listUserData.users.find(
        (user) => user.email === filterSubscription.ownerEmail
      );
      if (foundUser) {
        userId = foundUser.id;
      } else {
        userError = new Error(
          `User not found with email ${filterSubscription.ownerEmail}`
        );
      }
    } catch (err) {
      userError = err;
    }

    if (userError || !userId) {
      console.error(
        `Could not find user ID for email ${filterSubscription.ownerEmail}:`,
        userError?.message || "User not found"
      );
      continue;
    }

    // Skip disabled filterSubscriptions or unimplemented 'ALL' case
    if (filterSubscription.include === "NOTHING") continue;
    if (filterSubscription.include === "ALL") {
      console.warn(
        `Warning: notification.include === "ALL" not implemented yet for ${filterSubscription.name}`
      );
      continue;
    }

    const competitionsToNotifyAbout = [];
    for (const changedCompetition of changedCompetitions) {
      const shouldNotifyAboutThisCompetition = await notifyAboutThisCompetition(
        changedCompetition,
        filterSubscription.filters
      );
      if (shouldNotifyAboutThisCompetition) {
        competitionsToNotifyAbout.push(changedCompetition);
      }
    }

    if (competitionsToNotifyAbout.length === 0) continue;

    // Construct common notification details
    const notificationType: NotificationType = "CALENDAR_UPDATES";
    const title = `Updates for your subscription: ${filterSubscription.name}`;
    const competitionLinks = competitionsToNotifyAbout
      .map(
        (comp) =>
          `<li><a href="${comp.url}">${comp.name}</a> (${comp.startDate})</li>`
      )
      .join("");
    const contentHtml = `
      <p>The following competitions matching your subscription "${filterSubscription.name}" have been updated:</p>
      <ul>${competitionLinks}</ul>
      <p>View your subscription details and all matching competitions <a href="${siteUrl}/calendars?subscriptionId=${filterSubscription.id}">here</a>.</p>
    `;
    const linkTo = `${siteUrl}/calendars?subscriptionId=${filterSubscription.id}`;

    // Generate plain text version
    const textCompetitionList = competitionsToNotifyAbout
      .map((comp) => `* ${comp.name} (${comp.startDate}) - ${comp.url}`)
      .join("\n");
    const contentText = `The following competitions matching your subscription "${filterSubscription.name}" have been updated:\n\n${textCompetitionList}\n\nView your subscription details and all matching competitions here: ${linkTo}`;

    // Call the new central notification function
    const result = await createAndQueueNotification(
      userId,
      filterSubscription.ownerEmail,
      notificationType,
      title,
      contentHtml, // Pass HTML content
      linkTo,
      undefined, // No pushPayloadOverrides
      contentText // Pass plain text content
    );

    if (result.success) {
      console.log(
        `Successfully created and queued notification (ID: ${
          result.notificationId
        }) for ${filterSubscription.ownerEmail} regarding subscription "${
          filterSubscription.name
        }". Channels attempted: ${result.channelsAttempted.join(", ")}`
      );
    } else {
      console.error(
        `Failed to create/queue notification for ${filterSubscription.ownerEmail} (Subscription: "${filterSubscription.name}"). Error: ${result.error}`
      );
    }
  } // next filterSubscription
};
