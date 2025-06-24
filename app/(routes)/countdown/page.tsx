"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { FileUp, PlusCircle } from "lucide-react";

import { useAuth } from "@/hooks/use-auth";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useCompetitionCountdown } from "@/hooks/use-competition-countdown";
import { CompetitionCountdownImportButton } from "@/components/competition-countdown/competition-countdown-import-dialog";
import { CompetitionCountdownAnnouncer } from "@/components/competition-countdown/competition-countdown-announcer";
import { CompetitionCountdownTable } from "@/components/competition-countdown/competition-countdown-table";
import { Button } from "@/components/ui/button";
import { CompetitionCountdownAddStartsDialog } from "@/components/competition-countdown/competition-countdown-add-starts-dialog";
import useTimeInSeconds from "@/hooks/use-time-in-seconds";
import { usePreventSleep } from "@/hooks/use-prevent-sleep";
import Delay from "@/components/delay";
import { LockButton } from "@/components/ui/lock-button";
import { useSettings } from "@/hooks/use-settings";

//
export default function CompetitionCountdownPage() {
  const { preventSleep, setPreventSleep } = usePreventSleep();

  const router = useRouter();
  const pathname = usePathname();
  const { setLastVisitedPageUrl } = useLocalStorage(); // Get the setter function
  const { user, userStateFetched } = useAuth();

  const seconds = useTimeInSeconds(); // this updates once per second and makes this table reactive for row coloring and hiliting
  const competitionCountdown = useCompetitionCountdown();

  const { experimental } = useSettings();

  //
  useEffect(() => {
    // Set the last visited page URL when the component mounts
    setLastVisitedPageUrl(pathname);
  }, [pathname, setLastVisitedPageUrl]); // Dependencies

  useEffect(() => {
    let hasUpcomingOfficialTops = false;
    for (const officialTop of competitionCountdown.officialTops) {
      if (new Date(officialTop.timestamp) > new Date()) {
        hasUpcomingOfficialTops = true;
        break;
      }
    }

    if (hasUpcomingOfficialTops) {
      if (!preventSleep) {
        setPreventSleep(true);
      }
    } else {
      if (preventSleep) {
        setPreventSleep(false);
      }
    }
  }, [
    preventSleep,
    setPreventSleep,
    seconds,
    competitionCountdown.officialTops,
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

      {competitionCountdown.officialTops.length > 0 && (
        <>
          <CompetitionCountdownTable />

          {experimental["lock-button-on-countdown-page"] && (
            <div className="fixed bottom-8 right-8">
              <LockButton />
            </div>
          )}
        </>
      )}

      {!hasUpcomingOfficialTops && (
        <div className="text-center">
          <div className="flex gap-2 justify-center">
            <Button
              onClick={() => setIsAddStartsDialogOpen(true)}
              variant="outline"
            >
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Starts
            </Button>
            <CompetitionCountdownImportButton
              setOfficialTops={async (tops) => {
                competitionCountdown.setOfficialTops(tops);
                return Promise.resolve();
              }}
              existingStartsCount={competitionCountdown.officialTops.length}
            />
          </div>

          {isAddStartsDialogOpen && (
            <CompetitionCountdownAddStartsDialog
              onOpenChange={() => setIsAddStartsDialogOpen(false)}
              onAddStarts={competitionCountdown.addStarts}
              lastExistingStart={
                competitionCountdown.officialTops.length > 0
                  ? competitionCountdown.officialTops[
                      competitionCountdown.officialTops.length - 1
                    ].timestamp
                  : undefined
              }
            />
          )}
        </div>
      )}

      {competitionCountdown.officialTops.length === 0 && (
        <Delay>
          <div className="min-h-[80vh] flex items-center justify-center font-bold text-xl">
            Countdown system for competition organizers.
          </div>
        </Delay>
      )}
    </div>
  );
}
