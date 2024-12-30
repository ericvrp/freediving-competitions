"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useWakeLock } from "react-screen-wake-lock";
import { toast } from "sonner";

import { useAuth } from "@/hooks/use-auth";
import { useCompetitionCountdown } from "@/hooks/use-competition-countdown";
// import { CompetitionCountdownAddStartsDialog } from "@/components/competition-countdown/competition-countdown-add-starts-dialog";
import { CompetitionCountdownAnnouncer } from "@/components/competition-countdown/competition-countdown-announcer";
import { CompetitionCountdownTable } from "@/components/competition-countdown/competition-countdown-table";
import { Button } from "@/components/ui/button";
import { CompetitionCountdownAddStartsDialog } from "@/components/competition-countdown/competition-countdown-add-starts-dialog";
import useTimeInSeconds from "@/hooks/use-time-in-seconds";
import { useIsClient } from "@/hooks/use-is-client";

//
const SECOND = 1000;
const MINUTE = 60 * SECOND;

//
export default function CompetitionCountdownPage() {
  const [isPreventingSleep, setIsPreventingSleep] = useState(false);
  const { isSupported, released, request, release } = useWakeLock();

  const router = useRouter();
  const pathname = usePathname();
  const { user, userStateFetched } = useAuth();

  const seconds = useTimeInSeconds(); // this updates once per second and makes this table reactive for row coloring and hiliting
  const competitionCountdown = useCompetitionCountdown();

  useEffect(() => {
    if (!isSupported) return;

    let hasUpcomingOfficialTops = false;
    for (const officialTop of competitionCountdown.officialTops) {
      if (new Date(officialTop.timestamp) > new Date()) {
        hasUpcomingOfficialTops = true;
        break;
      }
    }

    if (hasUpcomingOfficialTops) {
      if (!isPreventingSleep) {
        request();
        toast.info("Preventing device sleep");
        setIsPreventingSleep(true);
      }
    } else {
      if (isPreventingSleep) {
        release();
        toast.info("Allowing device sleep");
        setIsPreventingSleep(false);
      }
    }
  }, [
    isPreventingSleep,
    seconds,
    competitionCountdown.officialTops,
    isSupported,
    released,
    request,
    release,
  ]);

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
