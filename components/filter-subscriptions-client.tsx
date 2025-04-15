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

import { useEffect } from "react"; // Import useEffect
import { useRouter, usePathname } from "next/navigation";
import useSWR from "swr";

import { FilterSubscription } from "@/types/FilterSubscription";
import { useLocalStorage } from "@/hooks/use-local-storage"; // Import the hook

import { useAuth } from "@/hooks/use-auth";
import { ErrorResponse } from "@/types/ErrorResponse";
import { FilterSubscriptionsTable } from "@/components/filter-subscriptions-table";
import { Competition } from "@/types/Competition";
import Link from "next/link";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

interface FilterSubscriptionsClientProps {
  competitions: Competition[];
}

export default function FilterSubscriptionsClient({
  competitions,
}: FilterSubscriptionsClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { setLastVisitedPageUrl } = useLocalStorage(); // Get the setter function

  const { user, userStateFetched } = useAuth();

  const { data, error, isLoading } = useSWR<FilterSubscription[]>(
    "/api/filtersubscriptions",
    fetcher
  );

  useEffect(() => {
    // Set the last visited page URL when the component mounts
    setLastVisitedPageUrl(pathname);
  }, [pathname, setLastVisitedPageUrl]); // Dependencies

  if (!userStateFetched || isLoading) return null;

  if (!user) {
    router.push(`/auth/login?redirect=${pathname}`);
    return null;
  }

  const myFilterSubscriptions =
    isLoading || error || (data as unknown as ErrorResponse).error
      ? []
      : data
      ? data.sort((a, b) =>
          a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
        )
      : [];
  // console.log(myFilterSubscriptions);

  return (
    <FilterSubscriptionsTable
      filterSubscriptions={myFilterSubscriptions}
      competitions={competitions}
    />
  );
}
