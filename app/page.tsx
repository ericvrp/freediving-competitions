"use client";

/**
 * Home Page Component
 *
 * Demonstrates the NotificationFilterDialog component using a complex filter example
 * from our mock filtersubscriptions. The page shows how to:
 * - Manage dialog open state
 * - Handle filter changes
 * - Display current filter state
 * - Handle authentication state and user information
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
          "Sign In / Register to access you competition filter subscriptions"
        ) : (
          <FilterSubscriptionsTable
            filterSubscriptions={myFilterSubscriptions}
          />
        )}
      </div>
    </main>
  );
}
