"use client";

/**
 * Home Page Component
 *
 * Demonstrates the NotificationFilterDialog component using a complex filter example
 * from our mock notifications data. The page shows how to:
 * - Manage dialog open state
 * - Handle filter changes
 * - Display current filter state
 * - Handle authentication state and user information
 */

import { useState } from "react";
import { useSession } from "next-auth/react";
import { NotificationFilterDialog } from "@/components/notification-filter-dialog";
import { notifications } from "@/mock/notifications";
import { Button } from "@/components/ui/button";
import { type NotificationFilter } from "@/types/Notification";
import { SignInButton } from "@/components/sign-in-button";
import { SignOutButton } from "@/components/sign-out-button";
import Link from "next/link";

export default function Home() {
  const { data: session } = useSession();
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
          {/* {session ? <SignOutButton session={session} /> : <SignInButton />} */}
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
