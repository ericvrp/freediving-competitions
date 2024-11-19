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
