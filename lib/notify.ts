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
import { NotificationType } from "@/types/NotificationType";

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
  let pushEnabled = false; // Default: Push disabled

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

  const newServiceQueueItems: ServiceQueueItem[] = [];
  for (const filterSubscription of filterSubscriptions) {
    // 1. Get User ID from email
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
        userError = new Error("User not found in list");
      }
    } catch (err) {
      userError = err;
    }

    if (userError || !userId) {
      console.error(
        `Could not find user ID for email ${filterSubscription.ownerEmail}:`,
        userError?.message || "User not found"
      );
      continue; // Skip if user not found or error occurred
    }
    // userId is now guaranteed to be a string here

    // 2. Check User Preferences using the helper function
    const notificationType: NotificationType = "CALENDAR_UPDATES";
    const { emailEnabled, pushEnabled } =
      await checkUserNotificationPreferences(userId, notificationType);

    // Skip if both email and push are disabled for this notification type
    if (!emailEnabled && !pushEnabled) {
      console.log(
        `Skipping notifications for ${filterSubscription.ownerEmail} (${filterSubscription.name}) as both email and push are disabled for ${notificationType}.`
      );
      continue;
    }

    // Skip disabled filterSubscriptions or unimplemented 'ALL' case
    if (filterSubscription.include === "NOTHING") continue;
    if (filterSubscription.include === "ALL") {
      // TODO #10: Handle 'ALL' case - might need different logic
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
      if (!shouldNotifyAboutThisCompetition) continue;

      competitionsToNotifyAbout.push(changedCompetition);
    } // next changedCompetition

    if (competitionsToNotifyAbout.length === 0) continue;

    // If there are any changes, queue notifications based on preferences
    console.log(
      `> Matches found for (${filterSubscription.ownerEmail}) ${filterSubscription.name}. Prefs: Email=${emailEnabled}, Push=${pushEnabled}`
    );

    // Queue Email if enabled
    if (emailEnabled) {
      newServiceQueueItems.push(
        getServiceQueueItem(filterSubscription, competitionsToNotifyAbout) // Use original function name
      );
    }

    // Queue Push if enabled
    if (pushEnabled) {
      // Queue Push if enabled
      const siteUrl = "https://freedivingcompetitions.be-water.nl"; // Define siteUrl here or pass it down
      const pushPayload: PushPayload = {
        title: `Updates for ${filterSubscription.name}`,
        body: `${competitionsToNotifyAbout.length} competition${
          competitionsToNotifyAbout.length > 1 ? "s" : ""
        } updated.`,
        url: `${siteUrl}/calendars?subscriptionId=${filterSubscription.id}`, // Link back to subscription
      };
      newServiceQueueItems.push(getPushServiceQueueItem(userId, pushPayload));
    }
  } // next filterSubscription

  if (newServiceQueueItems.length > 0) {
    console.log(
      `Adding ${newServiceQueueItems.length} items to the service_queue`
    );
    await serviceClient.from("service_queue").insert(newServiceQueueItems);
  }
};
