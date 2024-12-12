"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { VolumeX, Volume2 } from "lucide-react";
import { useCompetitionCountdown } from "@/hooks/use-competition-countdown";
import { CompetitionCountdownDialog } from "@/components/competition-countdown/competition-countdown-dialog";
import { CompetitionCountdownAnnouncer } from "@/components/competition-countdown/competition-countdown-announcer";
import { toast } from "sonner";
import { CompetitionCountdownHelpDialog } from "@/components/competition-countdown/competition-countdown-help-dialog";
import { cn } from "@/lib/utils";

//
const SECOND = 1000;
const MINUTE = 60 * SECOND;
const BREAK_DETECTION_MINUTES = 4; // note: 5 minute interval will be detected. Time between starts can increase up to 4 minutes, after that they will be considered breaks.

//
export default function CompetitionCountdownPage() {
  // console.log(navigator.userActivation.hasBeenActive);

  const router = useRouter();
  const pathname = usePathname();
  const { user, userStateFetched } = useAuth();

  const competitionCountdown = useCompetitionCountdown();
  const [isDeleteLastDialogOpen, setIsDeleteLastDialogOpen] = useState(false);
  const [isDeleteAllDialogOpen, setIsDeleteAllDialogOpen] = useState(false);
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
    setIsDeleteLastDialogOpen(false);
  };

  const handleDeleteAllStarts = () => {
    competitionCountdown.setOfficialTops([]);
    setIsDeleteAllDialogOpen(false);
  };

  const toggleMute = () => {
    toast(isMuted ? "Announcements will Play" : "Announcements are now Muted");
    setIsMuted(!isMuted);
  };

  const isBreak = (index: number) => {
    return (
      index >= 2 &&
      new Date(competitionCountdown.officialTops[index].timestamp).getTime() -
        new Date(
          competitionCountdown.officialTops[index - 1].timestamp
        ).getTime() >
        new Date(
          competitionCountdown.officialTops[index - 1].timestamp
        ).getTime() -
          new Date(
            competitionCountdown.officialTops[index - 2].timestamp
          ).getTime() +
          BREAK_DETECTION_MINUTES * MINUTE
    );
  };

  if (!userStateFetched) return null;

  if (!user) {
    router.push(`/auth/login?redirect=${pathname}`);
    return null;
  }

  let nActiveStarts = 0; // so we know when to hilite the first one

  return (
    <div className="space-y-4">
      <div className="text-center text-6xl md:text-8xl lg:text-9xl font-extrabold font-mono">
        <CompetitionCountdownAnnouncer isMuted={isMuted} />
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="flex gap-2">
          <CompetitionCountdownHelpDialog />
          <CompetitionCountdownDialog onAddStarts={handleAddStarts} />
        </div>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="icon" onClick={toggleMute}>
                {isMuted ? <VolumeX /> : <Volume2 />}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {isMuted ? "Unmute Announcements" : "Mute Announcements"}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <div className="flex gap-2">
          <AlertDialog
            open={isDeleteLastDialogOpen}
            onOpenChange={setIsDeleteLastDialogOpen}
          >
            <AlertDialogTrigger asChild>
              <Button variant="destructive">Delete Last</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action will permanently remove the last start from the
                  list. This cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDeleteLastStart}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Yes, delete last one!
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <AlertDialog
            open={isDeleteAllDialogOpen}
            onOpenChange={setIsDeleteAllDialogOpen}
          >
            <AlertDialogTrigger asChild>
              <Button variant="destructive">Delete All</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action will permanently remove all starts from the list.
                  This cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDeleteAllStarts}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Yes, delete them all!
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Timestamp</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {competitionCountdown.officialTops.map((top, index) => (
            <>
              {isBreak(index) && (
                <TableRow
                  key={`break-${index}`}
                  className={cn(
                    new Date() > new Date(top.timestamp) ? "text-muted" : ""
                  )}
                >
                  <TableCell colSpan={2} className="text-center">
                    Break
                  </TableCell>
                </TableRow>
              )}
              <TableRow
                key={index}
                className={cn(
                  new Date() > new Date(top.timestamp)
                    ? "text-muted"
                    : nActiveStarts++ === 0
                    ? "--font-extrabold --text-xl bg-green-300 dark:bg-green-700"
                    : ""
                )}
              >
                <TableCell>{top.name}</TableCell>
                <TableCell>
                  {new Date(top.timestamp).toLocaleString()}
                </TableCell>
              </TableRow>
            </>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
