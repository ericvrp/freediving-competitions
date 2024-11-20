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
  max: 1, // Maximum 1 item in the cache
  ttl: 5 * 60 * 1000, // 5 minutes
});

type CachedData = {
  competitions: Competition[];
  fetchtime: string;
};

export default async function Home() {
  let cached = cache.get("info") as CachedData;

  if (!cached) {
    const db = await createDatabaseClient();
    cached = {
      competitions: await db.getAllCompetitions(),
      fetchtime: new Date().toISOString(),
    };

    cache.set("info", cached);
    // console.log("Fetched new data at", cached.fetchtime);
  } else {
    // console.log("Using cached data from", cached.fetchtime);
  }

  return (
    <FilterSubscriptionsClient
      competitions={cached.competitions}
      fetchtime={cached.fetchtime}
    />
  );
}
