import { NextResponse } from "next/server";
import { createDatabaseUtils } from "@/lib/db";
import { createClient } from "@supabase/supabase-js";

import { FilterSubscriptionSchema } from "@/types/FilterSubscription";
import { getUser } from "@/lib/supabase/get-user";
import { Database } from "@/lib/db/database.types";

//
const supabaseServiceRole = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

/**
 * API route handler for retrieving user-specific filter subscriptions.
 *
 * This route performs the following key operations:
 * 1. Authenticates the current user
 * 2. Retrieves all filter subscriptions from the database
 * 3. Filters subscriptions specific to the authenticated user
 * 4. Validates each subscription against the FilterSubscriptionSchema
 *
 * @route GET /api/filtersubscriptions
 *
 * @returns {NextResponse}
 * - 200 OK: Array of validated filter subscriptions for the current user
 * - 401 Unauthorized: If no user is authenticated or email is not confirmed
 * - 500 Internal Server Error: If there's an issue fetching or processing subscriptions
 *
 * @throws {Error} Catches and handles any errors during the subscription retrieval process
 */
export async function GET() {
  try {
    const user = await getUser();
    // console.dir(user);

    if (!user?.email || !user?.email_confirmed_at) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get filtersubscriptions from Vercel Postgres
    const db = await createDatabaseUtils(supabaseServiceRole);
    const filterSubscriptions = await db.getAllFilterSubscriptions();

    // Filter subscriptions for current user
    const userFilterSubscriptions = filterSubscriptions.filter(
      (subscription) => subscription.ownerEmail === user.email
    );

    // Validate the data
    const validatedSubscriptions = userFilterSubscriptions.map((subscription) =>
      FilterSubscriptionSchema.parse(subscription)
    );

    return NextResponse.json(validatedSubscriptions);
  } catch (error) {
    // console.error(error);
    return NextResponse.json(
      { error: "Failed to fetch filtersubscriptions" },
      { status: 500 }
    );
  }
}

/**
 * API route handler for creating or updating a filter subscription.
 *
 * This route performs the following key operations:
 * 1. Authenticates the current user
 * 2. Validates the user's email is confirmed
 * 3. Validates the incoming filter subscription data
 * 4. Generates a unique ID (always overriding any provided ID)
 * 5. Upserts the filter subscription for the authenticated user
 *
 * @route POST /api/filtersubscriptions
 *
 * @returns {NextResponse}
 * - 200 OK: Subscription successfully upserted
 * - 400 Bad Request: Invalid subscription data
 * - 401 Unauthorized: If no user is authenticated or email is not confirmed
 * - 500 Internal Server Error: If there's an issue upserting the subscription
 *
 * @throws {Error} Catches and handles any errors during the subscription upsert process
 */
export async function POST(request: Request) {
  try {
    const user = await getUser();

    if (!user?.email || !user?.email_confirmed_at) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Parse the incoming subscription data
    const rawData = await request.json();

    // Always generate a new ID and associate with current user
    const subscriptionData = {
      ...rawData,
      id: crypto.randomUUID(), // Always generate a new ID, ignoring any provided
      ownerEmail: user.email,
    };

    // Validate the subscription data against the schema
    const validatedSubscription =
      FilterSubscriptionSchema.parse(subscriptionData);

    // Upsert the filter subscription in the database
    const db = await createDatabaseUtils(supabaseServiceRole);
    const upsertedSubscription = await db.upsertFilterSubscription(
      validatedSubscription
    );

    if (!upsertedSubscription) {
      return NextResponse.json(
        { error: "Failed to upsert filter subscription" },
        { status: 500 }
      );
    }

    return NextResponse.json(upsertedSubscription, { status: 200 });
  } catch (error) {
    console.error("Error upserting filter subscription:", error);

    // Handle validation errors specifically
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(
      { error: "Failed to upsert filter subscription" },
      { status: 500 }
    );
  }
}

/**
 * API route handler for updating a specific filter subscription.
 *
 * This route performs the following key operations:
 * 1. Authenticates the current user
 * 2. Validates the user's email is confirmed
 * 3. Validates the incoming filter subscription update data
 * 4. Ensures the subscription belongs to the current user
 * 5. Updates the specific filter subscription
 *
 * @route PATCH /api/filtersubscriptions
 *
 * @returns {NextResponse}
 * - 200 OK: Subscription successfully updated
 * - 400 Bad Request: Invalid subscription data
 * - 401 Unauthorized: If no user is authenticated or email is not confirmed
 * - 403 Forbidden: If the subscription does not belong to the current user
 * - 404 Not Found: If the subscription does not exist
 * - 500 Internal Server Error: If there's an issue updating the subscription
 *
 * @throws {Error} Catches and handles any errors during the subscription update process
 */
export async function PATCH(request: Request) {
  try {
    const user = await getUser();

    if (!user?.email || !user?.email_confirmed_at) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Parse the incoming subscription update data
    const rawData = await request.json();

    // Validate that an ID is provided
    if (!rawData.id) {
      return NextResponse.json(
        { error: "Subscription ID is required" },
        { status: 400 }
      );
    }

    // Get database client
    const db = await createDatabaseUtils(supabaseServiceRole);

    // First, verify the subscription exists and belongs to the current user
    const existingSubscription = await db.getFilterSubscription(rawData.id);

    if (!existingSubscription) {
      return NextResponse.json(
        { error: "Subscription not found" },
        { status: 404 }
      );
    }

    if (existingSubscription.ownerEmail !== user.email) {
      return NextResponse.json(
        { error: "Not authorized to update this subscription" },
        { status: 403 }
      );
    }

    // Prepare updated subscription data
    const updatedSubscriptionData = {
      ...existingSubscription,
      ...rawData,
      ownerEmail: user.email, // Ensure owner email remains unchanged
    };

    // Validate the updated subscription data against the schema
    const validatedSubscription = FilterSubscriptionSchema.parse(
      updatedSubscriptionData
    );

    // Update the filter subscription in the database
    const updatedSubscription = await db.upsertFilterSubscription(
      validatedSubscription
    );

    if (!updatedSubscription) {
      return NextResponse.json(
        { error: "Failed to update filter subscription" },
        { status: 500 }
      );
    }

    return NextResponse.json(updatedSubscription, { status: 200 });
  } catch (error) {
    console.error("Error updating filter subscription:", error);

    // Handle validation errors specifically
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(
      { error: "Failed to update filter subscription" },
      { status: 500 }
    );
  }
}

/**
 * API route handler for deleting a specific filter subscription.
 *
 * This route performs the following key operations:
 * 1. Authenticates the current user
 * 2. Validates the user's email is confirmed
 * 3. Deletes a specific filter subscription for the authenticated user
 *
 * @route DELETE /api/filtersubscriptions
 *
 * @returns {NextResponse}
 * - 200 OK: Subscription successfully deleted
 * - 400 Bad Request: Missing or invalid subscription ID
 * - 401 Unauthorized: If no user is authenticated or email is not confirmed
 * - 403 Forbidden: If the subscription does not belong to the current user
 * - 500 Internal Server Error: If there's an issue deleting the subscription
 *
 * @throws {Error} Catches and handles any errors during the subscription deletion process
 */
export async function DELETE(request: Request) {
  try {
    const user = await getUser();

    if (!user?.email || !user?.email_confirmed_at) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await request.json();

    if (!id) {
      return NextResponse.json(
        { error: "Subscription ID is required" },
        { status: 400 }
      );
    }

    // Get filtersubscriptions from Vercel Postgres
    const db = await createDatabaseUtils(supabaseServiceRole);

    // First, verify the subscription belongs to the current user
    const subscription = await db.getFilterSubscription(id);

    if (!subscription) {
      return NextResponse.json(
        { error: "Subscription not found" },
        { status: 404 }
      );
    }

    if (subscription.ownerEmail !== user.email) {
      return NextResponse.json(
        { error: "Not authorized to delete this subscription" },
        { status: 403 }
      );
    }

    // Delete the subscription
    const deleteResult = await db.deleteFilterSubscription(id);

    if (!deleteResult) {
      return NextResponse.json(
        { error: "Failed to delete subscription" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: "Subscription successfully deleted" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting filter subscription:", error);
    return NextResponse.json(
      { error: "Failed to delete filter subscription" },
      { status: 500 }
    );
  }
}
