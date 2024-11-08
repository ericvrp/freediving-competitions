/**
 * Confirmed Users API Route
 *
 * This route handler retrieves a list of email addresses for users with confirmed email addresses.
 *
 * @route GET /api/confirmed-users
 * @returns {string[]} An array of email addresses for users with confirmed emails
 *
 * @description
 * - Uses Supabase service role key to list all users
 * - Filters out users without confirmed email addresses
 * - Returns only the email addresses of confirmed users
 * - Requires authentication via CRON_SECRET to prevent unauthorized access
 *
 * @authentication
 * - Validates request using CRON_SECRET environment variable
 * - Rejects requests without a matching Bearer token
 * - Provides an additional layer of security for this administrative endpoint
 *
 * @error
 * - Returns 401 status if CRON_SECRET authentication fails
 * - Returns 500 status with error details if user listing fails
 * - Logs unexpected errors to the console
 */
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET(request: NextRequest) {
  // Authenticate the cron job request using a secret token
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Directly use environment variables for Supabase client
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // List users using the service role key
    const { data, error } = await supabase.auth.admin.listUsers({
      perPage: 999999, // everything at once
    });

    if (error) {
      return NextResponse.json(
        {
          error: "Failed to list users",
          details: error.message,
        },
        { status: 500 }
      );
    }

    const users = data.users
      .filter((user) => !!user.email_confirmed_at) // Filter out users without confirmed email
      .map((user) => user.email);

    return NextResponse.json(users, { status: 200 });
  } catch (err) {
    console.error("Unexpected error in users route:", err);
    return NextResponse.json(
      {
        error: "Internal server error",
        details: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
