import { NextResponse } from "next/server";
import { createDatabaseClient } from "@/lib/db";
import { FilterSubscriptionSchema } from "@/types/FilterSubscription";
import { getUser } from "@/lib/supabase/supabase";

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
    const db = await createDatabaseClient();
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
    return NextResponse.json(
      { error: "Failed to fetch filtersubscriptions" },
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
    const db = await createDatabaseClient();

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
