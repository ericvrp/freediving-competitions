"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";

import { useAuth } from "@/hooks/use-auth";
import { useCompetitionCountdown } from "@/hooks/use-competition-countdown";
// import { CompetitionCountdownAddStartsDialog } from "@/components/competition-countdown/competition-countdown-add-starts-dialog";
import { CompetitionCountdownAnnouncer } from "@/components/competition-countdown/competition-countdown-announcer";
import { CompetitionCountdownTable } from "@/components/competition-countdown/competition-countdown-table";
import { Button } from "@/components/ui/button";
import { CompetitionCountdownAddStartsDialog } from "@/components/competition-countdown/competition-countdown-add-starts-dialog";
import useTimeInSeconds from "@/hooks/use-time-in-seconds";

//
const SECOND = 1000;
const MINUTE = 60 * SECOND;

//
export default function CompetitionCountdownPage() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, userStateFetched } = useAuth();
  const _ = useTimeInSeconds(); // this updates once per second and makes this table reactive for row coloring and hiliting

  const competitionCountdown = useCompetitionCountdown();

  const [isAddStartsDialogOpen, setIsAddStartsDialogOpen] = useState(false);

  if (!userStateFetched) return null;

  if (!user) {
    router.push(`/auth/login?redirect=${pathname}`);
    return null;
  }

  let hasUpcomingOfficialTops = false;
  for (const officialTop of competitionCountdown.officialTops) {
    if (new Date(officialTop.timestamp) > new Date()) {
      hasUpcomingOfficialTops = true;
      break;
    }
  }

  return (
    <div className="space-y-4">
      <CompetitionCountdownAnnouncer />

      <CompetitionCountdownTable />

      {!hasUpcomingOfficialTops && (
        <div className="text-center">
          <Button
            onClick={() => setIsAddStartsDialogOpen(true)}
            variant="outline"
          >
            Add Starts
          </Button>

          {isAddStartsDialogOpen && (
            <CompetitionCountdownAddStartsDialog
              onOpenChange={() => setIsAddStartsDialogOpen(false)}
              onAddStarts={competitionCountdown.addStarts}
            />
          )}
        </div>
      )}
    </div>
  );
}
