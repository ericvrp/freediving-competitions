"use client";

/**
 * Filter Subscriptions Client Component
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
import { Competition } from "@/types/Competition";
import Link from "next/link";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function FilterSubscriptionsClient({
  competitions,
}: FilterSubscriptionsClientProps) {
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
    <>
      {!user ? (
        <>
          To save your subscriptions you will need an account.
          <br />
          Please{" "}
          <Link href="/auth/login" className="hover:underline">
            Sign In / Register
          </Link>{" "}
          and re-visit this page.
        </>
      ) : (
        <FilterSubscriptionsTable
          filterSubscriptions={myFilterSubscriptions}
          competitions={competitions}
        />
      )}
    </>
  );
}

interface FilterSubscriptionsClientProps {
  competitions: Competition[];
}
