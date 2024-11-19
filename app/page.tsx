"use client";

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

import useSWR from "swr";

import { FilterSubscription } from "@/types/FilterSubscription";

import { useAuth } from "@/hooks/use-auth";
import { ErrorResponse } from "@/types/ErrorResponse";
import { FilterSubscriptionsTable } from "@/components/filter-subscriptions-table";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function Home() {
  const { user, userStateFetched } = useAuth();

  const { data, error, isLoading } = useSWR<FilterSubscription[]>(
    "/api/filtersubscriptions",
    fetcher
  );
  const myFilterSubscriptions =
    isLoading || error || (data as unknown as ErrorResponse).error
      ? []
      : data
      ? data.sort((a, b) =>
          a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
        )
      : [];

  if (!userStateFetched) return null;

  // console.log(myFilterSubscriptions);

  return (
    <main className="p-8 flex-1 flex items-center">
      <div className="max-w-2xl mx-auto --space-y-8">
        {!user ? (
          "Sign In / Register to access your subscriptions to competition updates"
        ) : (
          <FilterSubscriptionsTable
            filterSubscriptions={myFilterSubscriptions}
          />
        )}
      </div>
    </main>
  );
}
