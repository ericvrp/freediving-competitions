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
import { NotificationFilterDialog } from "@/components/notification-filter-dialog";
import { mockedFilterSubscriptions } from "@/mock/filtersubscriptions";
import { Button } from "@/components/ui/button";
import { type Filter } from "@/types/FilterSubscription";

import Link from "next/link";

export default function Home() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentFilters, setCurrentFilters] = useState<Filter>(
    mockedFilterSubscriptions[0].filters // Using the Dutch/Belgium/German POOL competitions filter for demonstration purposes
  );

  const handleSaveFilters = (filters: Filter) => {
    setCurrentFilters(filters);
  };

  return (
    <main className="p-8 flex-1 flex items-center">
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="flex justify-center items-center space-x-2">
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
