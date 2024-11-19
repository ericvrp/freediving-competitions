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

import { useState } from "react";
import useSWR from "swr";

import { NotificationFilterDialog } from "@/components/notification-filter-dialog";
import { mockedFilterSubscriptions } from "@/mock/filtersubscriptions";
import { Button } from "@/components/ui/button";
import { FilterSubscription, type Filter } from "@/types/FilterSubscription";

import Link from "next/link";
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
      : data || [];

  const [isOpen, setIsOpen] = useState(false);
  const [currentFilters, setCurrentFilters] = useState<Filter>(
    mockedFilterSubscriptions[0].filters // Using the Dutch/Belgium/German POOL competitions filter for demonstration purposes
  );

  const handleSaveFilters = (filters: Filter) => {
    setCurrentFilters(filters);
  };

  if (!userStateFetched) return null;

  // console.log(myFilterSubscriptions);

  return (
    <main className="p-8 flex-1 flex items-center">
      <div className="max-w-2xl mx-auto space-y-8">
        <FilterSubscriptionsTable filterSubscriptions={myFilterSubscriptions} />
        <div className="flex justify-center items-center space-x-2">
          {!user ? (
            "Sign In / Register to access you competition filter subscriptions"
          ) : (
            <>
              <Button onClick={() => setIsOpen(true)}>
                Set Competition Filters
              </Button>
              <Link
                href={`/api/competitions/${encodeURIComponent(
                  JSON.stringify(currentFilters)
                )}`}
              >
                <Button>See Competitions</Button>
              </Link>
              <Link
                href={`/api/competitions.ics/${encodeURIComponent(
                  JSON.stringify(currentFilters)
                )}`}
              >
                <Button>Calendar Link</Button>
              </Link>
            </>
          )}{" "}
        </div>
        <NotificationFilterDialog
          open={isOpen}
          onOpenChange={setIsOpen}
          initialFilters={currentFilters}
          saveFilters={handleSaveFilters}
        />
      </div>
    </main>
  );
}
