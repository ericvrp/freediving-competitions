"use client";

import { Suspense, useState, useEffect, useLayoutEffect, useRef } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { z } from "zod";
import {
  AIDA_ANNOUNCEMENTS_END_SECONDS,
  SHORT_COUNTUP_LAST_SECOND,
} from "@/data/countdown-protocols";
import { SECOND } from "@/lib/constants";
import { OfficialTopSchema } from "@/types/OfficialTop";
import { PlusCircle } from "lucide-react";

import { useAuth } from "@/hooks/use-auth";
import { useClientSideState } from "@/hooks/use-client-side-state";
import { useLocalStorage } from "@/hooks/use-local-storage";
import {
  activateCountdownDraft,
  countdownDraftSession,
  replaceCountdownDraft,
  useCompetitionCountdown,
} from "@/hooks/use-competition-countdown";
import { CompetitionCountdownImportButton } from "@/components/competition-countdown/competition-countdown-import-dialog";
import { CompetitionCountdownAnnouncer } from "@/components/competition-countdown/competition-countdown-announcer";
import { CompetitionCountdownTable } from "@/components/competition-countdown/competition-countdown-table";
import { Button } from "@/components/ui/button";
import { CompetitionCountdownAddStartsDialog } from "@/components/competition-countdown/competition-countdown-add-starts-dialog";
import useTimeInSeconds from "@/hooks/use-time-in-seconds";
import { usePreventSleep } from "@/hooks/use-prevent-sleep";
import Delay from "@/components/delay";
import { LockButton } from "@/components/ui/lock-button";
import { cn } from "@/lib/utils";

const sharedScheduleSchema = z.object({
  isMuted: z.boolean().optional(),
  warnWhenOnline: z.boolean().optional(),
  fullCountUp: z.boolean().optional(),
  lockClock: z.boolean().optional(),
  hidePastOfficialTops: z.boolean().optional(),
  showOfficialTopOffsets: z.boolean().optional(),
  preventDeviceSleep: z.boolean().optional(),
  showBreaks: z.boolean().optional(),
  officialTops: z.array(
    OfficialTopSchema.extend({
      followingBreakText: z.string().default(""),
    })
  ),
});

function HandleScheduleLink({ loggedIn }: { loggedIn: boolean }) {
  const query = useSearchParams().toString();
  const router = useRouter();
  const pathname = usePathname();
  const handled = useRef<string>();

  useEffect(() => {
    if (!loggedIn) {
      const destination = query ? `${pathname}?${query}` : pathname;
      router.replace(
        `/auth/login?${new URLSearchParams({ redirect: destination })}`
      );
      return;
    }
    const params = new URLSearchParams(query);
    const incoming = params.get("new");
    if (incoming === null || handled.current === incoming) return;
    handled.current = incoming;
    try {
      const schedule = sharedScheduleSchema.parse(JSON.parse(incoming));
      const store = useCompetitionCountdown.getState();
      if (
        !store.officialTops.length ||
        window.confirm("Replace the current schedule with the shared schedule?")
      ) {
        replaceCountdownDraft(schedule);
        toast.success("Shared countdown schedule loaded.");
      }
    } catch {
      toast.error("This countdown schedule link is invalid.");
    }
    params.delete("new");
    router.replace(params.size ? `${pathname}?${params}` : pathname);
  }, [loggedIn, pathname, query, router]);

  return null;
}

export default function CompetitionCountdownPage() {
  const { setPreventSleep } = usePreventSleep();
  const isLocked = useClientSideState((state) => state.isLocked);

  const pathname = usePathname();
  const { setLastVisitedPageUrl } = useLocalStorage(); // Get the setter function
  const { user, userStateFetched } = useAuth();
  const account = user?.id ?? null;
  const [draftAccount, setDraftAccount] = useState<string | null>(null);
  const [isAddStartsDialogOpen, setIsAddStartsDialogOpen] = useState(false);

  useLayoutEffect(() => {
    activateCountdownDraft(account);
    setDraftAccount(account);
    setIsAddStartsDialogOpen(false);
    return () => {
      activateCountdownDraft(null);
      useClientSideState.getState().setIsLocked(false);
    };
  }, [account]);

  useTimeInSeconds();
  const competitionCountdown = useCompetitionCountdown();

  //
  useEffect(() => {
    // Set the last visited page URL when the component mounts
    setLastVisitedPageUrl(pathname);
  }, [pathname, setLastVisitedPageUrl]); // Dependencies

  const now = Date.now();
  const hasUpcomingOfficialTops = competitionCountdown.officialTops.some(
    (top) => Date.parse(top.timestamp) > now
  );
  const announcementsEndSeconds = competitionCountdown.fullCountUp
    ? AIDA_ANNOUNCEMENTS_END_SECONDS
    : SHORT_COUNTUP_LAST_SECOND + 1;
  const needsWakeLock =
    Boolean(account && draftAccount === account) &&
    competitionCountdown.officialTops.some(
      (top) =>
        Date.parse(top.timestamp) +
          (top.announceStart === false ? 0 : announcementsEndSeconds * SECOND) >
        now
    );
  useEffect(() => {
    setPreventSleep(needsWakeLock);
  }, [setPreventSleep, needsWakeLock]);

  const hasStarts = competitionCountdown.officialTops.length > 0;
  const lockClock = hasStarts && competitionCountdown.lockClock;
  const scrollWhileLocked = lockClock && isLocked;

  useEffect(() => {
    if (!user || !lockClock) return;
    const compactScreen = window.matchMedia(
      "(width < 768px), (pointer: coarse) and (orientation: landscape)"
    );
    const resetPageScroll = () => {
      if (compactScreen.matches) window.scrollTo(0, 0);
    };
    resetPageScroll();
    compactScreen.addEventListener("change", resetPageScroll);
    return () => compactScreen.removeEventListener("change", resetPageScroll);
  }, [user, lockClock]);

  if (!userStateFetched) return null;
  if (!user)
    return (
      <Suspense>
        <HandleScheduleLink loggedIn={false} />
      </Suspense>
    );
  if (draftAccount !== account) return null;
  const session = countdownDraftSession();

  return (
    <div
      key={account}
      data-countdown-clock-locked={lockClock ? "" : undefined}
      data-countdown-screen-locked={isLocked ? "" : undefined}
      className={cn(
        "countdown-page",
        lockClock
          ? "-mt-3 flex h-[calc(100dvh-3.75rem)] flex-col gap-1 md:mt-0 md:h-[calc(100dvh-4rem)] md:gap-4"
          : "-mt-3 space-y-1 md:mt-0 md:space-y-4"
      )}
    >
      {/* This component now handles the side-effect, wrapped in Suspense */}
      <Suspense>
        <HandleScheduleLink loggedIn />
      </Suspense>

      <div className="shrink-0 space-y-2 md:space-y-4">
        <CompetitionCountdownAnnouncer account={user.id} />
      </div>

      {hasStarts && (
        <>
          <div
            className={cn(
              "countdown-schedule",
              lockClock && "min-h-0 flex-1 overflow-y-auto overscroll-y-contain md:min-h-24",
              // Keep the scroll container above the lock overlay, below the unlock button.
              scrollWhileLocked && "relative z-[41]"
            )}
            role={lockClock ? "region" : undefined}
            aria-label={lockClock ? "Scheduled starts" : undefined}
            tabIndex={lockClock ? 0 : undefined}
          >
            <div className={scrollWhileLocked ? "pointer-events-none" : undefined}>
              <CompetitionCountdownTable />
            </div>
          </div>

          <LockButton className="fixed bottom-4 right-4" />
        </>
      )}

      {!hasUpcomingOfficialTops && (
        <div className="shrink-0 text-center">
          <div className="flex gap-2 justify-center">
            <Button
              onClick={() => setIsAddStartsDialogOpen(true)}
              variant="outline"
            >
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Starts
            </Button>
            <CompetitionCountdownImportButton
              setOfficialTops={async (tops, mode) => {
                if (session !== countdownDraftSession()) return;
                const store = useCompetitionCountdown.getState();
                store.setOfficialTops(
                  mode === "merge" ? [...store.officialTops, ...tops] : tops,
                  mode === "overwrite"
                );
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

      {!hasStarts && (
        <Delay>
          <div className="min-h-[80vh] flex items-center justify-center font-bold text-xl">
            Countdown system for competition organizers.
          </div>
        </Delay>
      )}
    </div>
  );
}
