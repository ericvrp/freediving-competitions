import FilterSubscriptionsClient from "@/components/filter-subscriptions-client";
import { createDatabaseClient } from "@/lib/db";

/**
 * Home Page Component
 *
 * Central dashboard for managing competition filter subscriptions. This page serves as the main
 * entry point for authenticated users to view and interact with their personalized competition filters.
 *
 * Key Functionalities:
 * - Authenticates and validates user session
 * - Fetches user's filter subscriptions via API
 * - Displays FilterSubscriptionsTable with sorted filter subscriptions
 * - Handles loading and error states for filter subscription data
 *
 * User Experience Flow:
 * - Unauthenticated users see a sign-in/register prompt
 * - Authenticated users can view their filter subscriptions
 * - Filters are sorted alphabetically for easy navigation
 */

export const revalidate = 3600; // 1 hour in seconds

export default async function Home() {
  "use server";

  const db = await createDatabaseClient();
  const competitions = await db.getAllCompetitions();
  console.log(competitions.length, "comps (server-side)");

  return (
    <FilterSubscriptionsClient
      competitions={competitions}
      fetchtime={new Date().toISOString()}
    />
  );
}
