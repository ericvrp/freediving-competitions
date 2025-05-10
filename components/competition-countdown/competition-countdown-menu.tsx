"use client";

import { useState } from "react";
import {
  Menu,
  Speech,
  Volume2,
  VolumeX,
  PlusCircle,
  FilePenLine,
  MinusCircle,
  Trash2,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useCompetitionCountdown } from "@/hooks/use-competition-countdown";
import { playAudioSampleWithVoice } from "@/lib/training-feedback";
import { useSettings } from "@/hooks/use-settings";
import { toast } from "sonner";
import { CompetitionCountdownAddStartsDialog } from "@/components/competition-countdown/competition-countdown-add-starts-dialog";
import { DeleteLastStartAlertDialog } from "@/components/competition-countdown/delete-last-start-alert-dialog";
import { DeleteAllStartsAlertDialog } from "@/components/competition-countdown/delete-all-starts-alert-dialog";
import { CompetitionCountdownRowDetailsDialog } from "@/components/competition-countdown/competition-countdown-row-details-dialog";

//
type MenuDialog =
  | "none"
  | "add-starts"
  | "edit-last-start"
  | "delete-last"
  | "delete-all";

//
export const CompetitionCountdownMenu = () => {
  const competitionCountdown = useCompetitionCountdown();
  const { voice } = useSettings();
  const [openDialog, setOpenDialog] = useState<MenuDialog>("none");

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon">
            <Menu />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuGroup>
            <DropdownMenuItem
              onClick={() =>
                competitionCountdown.setIsMuted(!competitionCountdown.isMuted)
              }
              className="justify-center"
            >
              <Button variant="ghost">
                {competitionCountdown.isMuted ? <VolumeX /> : <Volume2 />}
              </Button>
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={competitionCountdown.isMuted}
              onClick={() => {
                playAudioSampleWithVoice("testing123", voice);
                toast.info("You should hear a sound sample now.");
              }}
            >
              <Speech />
              Testing 1, 2, 3
            </DropdownMenuItem>
          </DropdownMenuGroup>

          <DropdownMenuSeparator />

          <DropdownMenuGroup>
            <DropdownMenuLabel>Settings</DropdownMenuLabel>

            <DropdownMenuCheckboxItem
              checked={competitionCountdown.hidePastOfficialTops}
              onCheckedChange={() =>
                competitionCountdown.setHidePastOfficialTops(
                  !competitionCountdown.hidePastOfficialTops
                )
              }
            >
              Hide past Official Tops
            </DropdownMenuCheckboxItem>

            <DropdownMenuCheckboxItem
              checked={competitionCountdown.showOfficialTopOffsets}
              onCheckedChange={() =>
                competitionCountdown.setShowOfficialTopOffsets(
                  !competitionCountdown.showOfficialTopOffsets
                )
              }
            >
              Show Official Top Offsets
            </DropdownMenuCheckboxItem>

            <DropdownMenuCheckboxItem
              disabled={!("wakeLock" in navigator)}
              checked={
                competitionCountdown.preventDeviceSleep &&
                "wakeLock" in navigator
              }
              onCheckedChange={() =>
                competitionCountdown.setPreventDeviceSleep(
                  !competitionCountdown.preventDeviceSleep
                )
              }
            >
              Prevent Device Sleep
            </DropdownMenuCheckboxItem>
          </DropdownMenuGroup>

          <DropdownMenuSeparator />

          <DropdownMenuGroup>
            <DropdownMenuLabel>Management</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => setOpenDialog("add-starts")}>
              <PlusCircle className="mr-2 h-4 w-4" />
              <span>Add Starts</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setOpenDialog("edit-last-start")}
              disabled={competitionCountdown.officialTops.length === 0}
            >
              <FilePenLine className="mr-2 h-4 w-4" />
              <span>Edit Last Start</span>
            </DropdownMenuItem>
          </DropdownMenuGroup>

          <DropdownMenuSeparator />

          <DropdownMenuGroup>
            <DropdownMenuLabel className="text-red-500">
              Danger zone
            </DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => setOpenDialog("delete-last")}
              disabled={competitionCountdown.officialTops.length === 0}
            >
              <MinusCircle className="mr-2 h-4 w-4" />
              <span>Delete Last Start</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setOpenDialog("delete-all")}
              disabled={competitionCountdown.officialTops.length === 0}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              <span>Delete All Starts</span>
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      {openDialog === "add-starts" && (
        <CompetitionCountdownAddStartsDialog
          onOpenChange={() => setOpenDialog("none")}
          onAddStarts={competitionCountdown.addStarts}
        />
      )}

      {openDialog === "edit-last-start" && (
        <CompetitionCountdownRowDetailsDialog
          open={true}
          onOpenChange={() => setOpenDialog("none")}
          currentOfficialTopIndex={competitionCountdown.officialTops.length - 1}
        />
      )}

      {openDialog === "delete-last" && (
        <DeleteLastStartAlertDialog
          onOpenChange={() => setOpenDialog("none")}
          onConfirm={() =>
            competitionCountdown.deleteStart(
              competitionCountdown.officialTops.length - 1
            )
          }
        />
      )}

      {openDialog === "delete-all" && (
        <DeleteAllStartsAlertDialog
          onOpenChange={() => setOpenDialog("none")}
          onConfirm={() => competitionCountdown.deleteAllStarts()}
        />
      )}
    </>
  );
};
