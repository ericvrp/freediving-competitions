"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";

import { useAuth } from "@/hooks/use-auth";
import { useCompetitionCountdown } from "@/hooks/use-competition-countdown";
import { CompetitionCountdownDialog } from "@/components/competition-countdown/competition-countdown-dialog";
import { CompetitionCountdownAnnouncer } from "@/components/competition-countdown/competition-countdown-announcer";
import { CompetitionCountdownHelpDialog } from "@/components/competition-countdown/competition-countdown-help-dialog";
import { MuteToggle } from "@/components/competition-countdown/mute-toggle";
import { DeleteLastStartButton } from "@/components/competition-countdown/delete-last-start-button";
import { DeleteAllStartsButton } from "@/components/competition-countdown/delete-all-starts-button";
import { CompetitionCountdownTable } from "@/components/competition-countdown/competition-countdown-table";

//
const SECOND = 1000;
const MINUTE = 60 * SECOND;

//
export default function CompetitionCountdownPage() {
  // console.log(navigator.userActivation.hasBeenActive);

  const router = useRouter();
  const pathname = usePathname();
  const { user, userStateFetched } = useAuth();

  const competitionCountdown = useCompetitionCountdown();
  const [isMuted, setIsMuted] = useState(false);

  const handleAddStarts = (
    firstOfficialTop: string,
    nStarts: number,
    intervalMinutes: number,
    breakAfterEveryXStarts: number,
    breakMinutes: number
  ) => {
    const officialTops = [...competitionCountdown.officialTops];
    let timestamp = new Date(firstOfficialTop).getTime();

    for (let n = 0; n < nStarts; n++) {
      officialTops.push({
        timestamp: new Date(timestamp).toISOString(),
        name: `Start #${officialTops.length + 1}`,
      });
      timestamp += intervalMinutes * MINUTE;
      if ((n + 1) % breakAfterEveryXStarts === 0) {
        timestamp += breakMinutes * MINUTE;
      }
    }

    competitionCountdown.setOfficialTops(
      officialTops.toSorted(
        (a, b) =>
          new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      )
    );
  }; // end of handleAddStarts(...)

  const handleDeleteLastStart = () => {
    competitionCountdown.setOfficialTops(
      competitionCountdown.officialTops.slice(
        0,
        competitionCountdown.officialTops.length - 1
      )
    );
  };

  const handleDeleteAllStarts = () => {
    competitionCountdown.setOfficialTops([]);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  if (!userStateFetched) return null;

  if (!user) {
    router.push(`/auth/login?redirect=${pathname}`);
    return null;
  }

  return (
    <div className="space-y-4">
      {/* <div className="text-center text-6xl md:text-8xl lg:text-9xl font-extrabold font-mono"> */}
      <CompetitionCountdownAnnouncer isMuted={isMuted} />
      {/* </div> */}

      <div className="flex items-center justify-between gap-4">
        <div className="flex gap-2">
          {/* <CompetitionCountdownHelpDialog /> */}
          <CompetitionCountdownDialog onAddStarts={handleAddStarts} />
        </div>

        <MuteToggle isMuted={isMuted} onToggleMute={toggleMute} />

        <div className="flex gap-2">
          <DeleteLastStartButton
            onDeleteLastStart={handleDeleteLastStart}
            disabled={competitionCountdown.officialTops.length === 0}
          />
          <DeleteAllStartsButton
            onDeleteAllStarts={handleDeleteAllStarts}
            disabled={competitionCountdown.officialTops.length === 0}
          />
        </div>
      </div>

      {competitionCountdown.officialTops.length > 0 && (
        <CompetitionCountdownTable />
      )}
    </div>
  );
}
