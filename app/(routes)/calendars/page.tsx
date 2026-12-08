import FilterSubscriptionsClient from "@/components/filter-subscriptions-client";
import { createDatabaseUtils } from "@/lib/db";
import { serviceClient } from "@/lib/supabase/service-client";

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

export const revalidate = 300;

//
export default async function SubscriptionsPage() {
  const db = await createDatabaseUtils(serviceClient);
  const competitions = await db.getAllUpcomingCompetitions();

  return <FilterSubscriptionsClient competitions={competitions} />;
}
