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

//
const SECOND = 1000;
const MINUTE = 60 * SECOND;

//
export default function CompetitionCountdownPage() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, userStateFetched } = useAuth();

  const competitionCountdown = useCompetitionCountdown();

  const [isAddStartsDialogOpen, setIsAddStartsDialogOpen] = useState(false);

  if (!userStateFetched) return null;

  if (!user) {
    router.push(`/auth/login?redirect=${pathname}`);
    return null;
  }

  return (
    <div className="space-y-4">
      <CompetitionCountdownAnnouncer />

      {competitionCountdown.officialTops.length > 0 ? (
        <CompetitionCountdownTable />
      ) : (
        <div className="text-center pt-10">
          <Button
            onClick={() => setIsAddStartsDialogOpen(true)}
            variant="outline"
            className="text-3xl p-8"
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
