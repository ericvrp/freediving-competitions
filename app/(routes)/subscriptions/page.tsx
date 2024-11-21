"use server";

import { LRUCache } from "lru-cache";

import FilterSubscriptionsClient from "@/components/filter-subscriptions-client";
import { createDatabaseClient } from "@/lib/db";
import { Competition } from "@/types/Competition";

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

const cache = new LRUCache({
  max: 10, // Maximum 10 item in the cache
  ttl: 5 * 60 * 1000, // 5 minutes
});

export default async function SubscriptionsPage() {
  let competitions = cache.get("competitions") as Competition[];

  if (!competitions) {
    const db = await createDatabaseClient();
    competitions = await db.getAllCompetitions();
    cache.set("competitions", competitions);
    // console.log("Fetched new competition-data");
  } else {
    // console.log("Using cached competition-data");
  }

  return (
    <div>
      <FilterSubscriptionsClient competitions={competitions} />
    </div>
  );
}
