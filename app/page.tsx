"use client";

/**
 * Home Page Component
 *
 * Demonstrates the NotificationFilterDialog component using a complex filter example
 * from our mock notifications data. The page shows how to:
 * - Manage dialog open state
 * - Handle filter changes
 * - Display current filter state
 */

import { useState } from "react";
import { NotificationFilterDialog } from "@/components/notification-filter-dialog";
import { notifications } from "@/mock/notifications";
import { Button } from "@/components/ui/button";
import { type NotificationFilter } from "@/types/Notification";
import Link from "next/link";

export default function Home() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentFilters, setCurrentFilters] = useState<NotificationFilter>(
    notifications[0].filters // Using the Dutch/Belgium/German POOL competitions filter for demonstration purposes
  );

  const handleSaveFilters = (filters: NotificationFilter) => {
    setCurrentFilters(filters);
  };

  return (
    <main className="p-8">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* <div className="space-y-4">
          <h1 className="text-2xl font-bold">Notification Filter Demo</h1>
          <p className="text-muted-foreground">
            This demo uses the complex filter for Dutch/Belgium/German POOL
            competitions
          </p>
        </div> */}

        <div className="space-y-4 space-x-2">
          <>
            <Button onClick={() => setIsOpen(true)}>Open Filter Dialog</Button>
            <Link
              href={`/api/competitions/${encodeURIComponent(
                JSON.stringify(currentFilters)
              )}`}
            >
              <Button>See matching competitions</Button>
            </Link>
            <Link
              href={`/api/competitions.ics/${encodeURIComponent(
                JSON.stringify(currentFilters)
              )}`}
            >
              <Button>Calendar with matching competitions</Button>
            </Link>
          </>

          <div className="space-y-2">
            <h2 className="text-lg font-semibold">
              Current Filter Configuration:
            </h2>
            <pre className="p-4 bg-muted rounded-lg overflow-auto">
              {JSON.stringify(currentFilters, null, 2)}
            </pre>
          </div>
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
