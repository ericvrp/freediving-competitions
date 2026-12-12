"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import {
  Menu,
  Speech,
  Volume2,
  VolumeX,
  PlusCircle,
  CalendarDays,
  FileUp,
  // FilePenLine,
  // MinusCircle,
  Trash2,
  Copy,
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
import {
  countdownDraftSession,
  useCompetitionCountdown,
} from "@/hooks/use-competition-countdown";
import { scheduleSnapshot } from "@/lib/countdown-schedule";
import { CountdownSchedulesDialog } from "@/components/competition-countdown/countdown-schedules-dialog";
import { getVoiceSample } from "@/lib/training-feedback";
import { useSettings } from "@/hooks/use-settings";
import { toast } from "sonner";
import { importOfficialTopsFromCSV } from "@/lib/import-official-tops";
import { CompetitionCountdownAddStartsDialog } from "@/components/competition-countdown/competition-countdown-add-starts-dialog";
import { ConfirmCsvImportDialog } from "@/components/competition-countdown/confirm-csv-import-dialog";
// import { DeleteLastStartAlertDialog } from "@/components/competition-countdown/delete-last-start-alert-dialog";
import { DeleteAllStartsAlertDialog } from "@/components/competition-countdown/delete-all-starts-alert-dialog";
// import { CompetitionCountdownRowDetailsDialog } from "@/components/competition-countdown/competition-countdown-row-details-dialog";

//
type MenuDialog =
  | "none"
  | "add-starts"
  | "import-csv"
  | "confirm-csv-import"
  | "saved-schedules"
  // | "edit-last-start"
  // | "delete-last"
  | "delete-all";

//
export const CompetitionCountdownMenu = ({ account }: { account: string }) => {
  const competitionCountdown = useCompetitionCountdown();
  const { voice, voiceRate } = useSettings();
  const [openDialog, setOpenDialog] = useState<MenuDialog>("none");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingCsvFile, setPendingCsvFile] = useState<File | null>(null);

  const processCsvFile = useCallback(
    async (file: File, mode: "merge" | "overwrite") => {
      const session = countdownDraftSession();
      try {
        const newOfficialTops = await importOfficialTopsFromCSV(file);
        if (session !== countdownDraftSession()) return;
        if (mode === "merge") {
          // Merge new tops with existing ones
          const existingTops = useCompetitionCountdown.getState().officialTops;
          const mergedTops = [...existingTops, ...newOfficialTops];
          await competitionCountdown.setOfficialTops(mergedTops);
        } else if (mode === "overwrite") {
          // Overwrite existing tops
          competitionCountdown.setOfficialTops(newOfficialTops, true);
        } else {
          throw new Error("Invalid mode for CSV import");
        }
      } catch (error) {
        if (session === countdownDraftSession()) alert("Error processing CSV file: " + error);
      } finally {
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
        setPendingCsvFile(null);
        setOpenDialog("none");
      }
    },
    [competitionCountdown]
  );

  const handleFileSelect = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) {
        setOpenDialog("none");
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
        return;
      }

      if (competitionCountdown.officialTops.length > 0) {
        setPendingCsvFile(file);
        setOpenDialog("confirm-csv-import");
      } else {
        await processCsvFile(file, "overwrite");
      }
    },
    [competitionCountdown.officialTops.length, processCsvFile]
  );

  useEffect(() => {
    if (openDialog === "import-csv") {
      fileInputRef.current?.click();
    }
  }, [openDialog]);

  useEffect(() => {
    const handleFocus = () => {
      if (
        openDialog === "import-csv" &&
        !pendingCsvFile &&
        fileInputRef.current?.files?.length === 0
      ) {
        setOpenDialog("none");
      }
    };
    if (openDialog === "import-csv") {
      window.addEventListener("focus", handleFocus);
    }
    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, [openDialog, pendingCsvFile]);

  const handleImportConfirm = useCallback(
    async (mode: "merge" | "overwrite") => {
      if (pendingCsvFile) {
        await processCsvFile(pendingCsvFile, mode);
      } else {
        setOpenDialog("none");
      }
    },
    [pendingCsvFile, processCsvFile]
  );

  return (
    <>
      <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
        <DropdownMenuTrigger asChild>
          <Button ref={menuButtonRef} variant="outline" size="icon" aria-label="Countdown menu">
            <Menu />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuGroup>
            <DropdownMenuItem
              onClick={() => {
                competitionCountdown.setIsMuted(!competitionCountdown.isMuted);
                setMenuOpen(false);
              }}
            >
              {competitionCountdown.isMuted ? (
                <>
                  <Volume2 /> Unmute Sound
                </>
              ) : (
                <>
                  <VolumeX /> Mute Sound
                </>
              )}
            </DropdownMenuItem>

            <DropdownMenuItem
              disabled={competitionCountdown.isMuted}
              onClick={() => {
                const sample = getVoiceSample("testing123", voice, voiceRate);
                const id = sample.play();
                sample.once("play", () => toast.success("Sound test playing."), id);
                sample.once("playerror", () => toast.error("Sound test could not play."), id);
                setMenuOpen(false);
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
              checked={competitionCountdown.warnWhenOnline}
              onCheckedChange={competitionCountdown.setWarnWhenOnline}
            >
              Warn when online
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={competitionCountdown.fullCountUp}
              onCheckedChange={competitionCountdown.setFullCountUp}
            >
              Full count-up to +30
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={competitionCountdown.lockClock}
              onCheckedChange={competitionCountdown.setLockClock}
            >
              Lock clock and athlete display
            </DropdownMenuCheckboxItem>
            {/* Checkbox items handle their own state, no dialogs */}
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
              Show Official Top Changes
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={competitionCountdown.showBreaks ?? true}
              onCheckedChange={() =>
                competitionCountdown.setShowBreaks(
                  !(competitionCountdown.showBreaks ?? true)
                )
              }
            >
              Show Breaks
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
            <DropdownMenuItem onSelect={() => {
              setMenuOpen(false);
              setOpenDialog("saved-schedules");
            }}>
              <CalendarDays className="mr-2 h-4 w-4" aria-hidden="true" />
              <span>Countdown schedules…</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                setOpenDialog("add-starts");
                setMenuOpen(false);
              }}
            >
              <PlusCircle className="mr-2 h-4 w-4" />
              <span>Add Starts</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                if (fileInputRef.current) {
                  fileInputRef.current.value = "";
                }
                setOpenDialog("import-csv");
                setMenuOpen(false);
              }}
            >
              <FileUp className="mr-2 h-4 w-4" />
              <span>Import from CSV</span>
            </DropdownMenuItem>
            {/* <DropdownMenuItem
              onClick={() => {
                setOpenDialog("edit-last-start");
                setMenuOpen(false);
              }}
              disabled={competitionCountdown.officialTops.length === 0}
            >
              <FilePenLine className="mr-2 h-4 w-4" />
              <span>Edit Last Start</span>
            </DropdownMenuItem> */}
            <DropdownMenuItem
              onClick={async () => {
                const url = new URL("/countdown", window.location.origin);
                url.searchParams.set("new", JSON.stringify(scheduleSnapshot(competitionCountdown)));
                try {
                  await navigator.clipboard.writeText(url.toString());
                  toast.success("Snapshot copied. Anyone with the link can import it after signing in.");
                } catch {
                  toast.error("Could not copy the countdown schedule.");
                }
              }}
              disabled={competitionCountdown.officialTops.length === 0}
            >
              <Copy className="mr-2 h-4 w-4" />
              <span>Copy snapshot link to Clipboard</span>
            </DropdownMenuItem>
          </DropdownMenuGroup>

          <DropdownMenuSeparator />

          <DropdownMenuGroup>
            <DropdownMenuLabel className="text-red-500">
              Danger zone
            </DropdownMenuLabel>
            {/* <DropdownMenuItem
              onClick={() => {
                setOpenDialog("delete-last");
                setMenuOpen(false);
              }}
              disabled={competitionCountdown.officialTops.length === 0}
            >
              <MinusCircle className="mr-2 h-4 w-4" />
              <span>Delete Last Start</span>
            </DropdownMenuItem> */}
            <DropdownMenuItem
              onClick={() => {
                setOpenDialog("delete-all");
                setMenuOpen(false);
              }}
              disabled={competitionCountdown.officialTops.length === 0}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              <span>Delete All Starts</span>
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={handleFileSelect}
      />

      {openDialog === "saved-schedules" && (
        <CountdownSchedulesDialog
          account={account}
          onClose={() => setOpenDialog("none")}
          restoreFocus={() => menuButtonRef.current?.focus()}
        />
      )}

      {openDialog === "add-starts" && (
        <CompetitionCountdownAddStartsDialog
          onOpenChange={() => setOpenDialog("none")}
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

      {openDialog === "confirm-csv-import" && (
        <ConfirmCsvImportDialog
          onOpenChange={(open) => {
            if (!open) {
              setOpenDialog("none");
              setPendingCsvFile(null);
              if (fileInputRef.current) {
                fileInputRef.current.value = "";
              }
            }
          }}
          onConfirm={handleImportConfirm}
        />
      )}

      {/* {openDialog === "edit-last-start" && (
        <CompetitionCountdownRowDetailsDialog
          open={true}
          onOpenChange={() => setOpenDialog("none")}
          currentOfficialTopIndex={competitionCountdown.officialTops.length - 1}
        />
      )} */}

      {/* {openDialog === "delete-last" && (
        <DeleteLastStartAlertDialog
          onOpenChange={() => setOpenDialog("none")}
          onConfirm={() =>
            competitionCountdown.deleteStart(
              competitionCountdown.officialTops.length - 1
            )
          }
        />
      )} */}

      {openDialog === "delete-all" && (
        <DeleteAllStartsAlertDialog
          onOpenChange={() => setOpenDialog("none")}
          onConfirm={() => competitionCountdown.deleteAllStarts()}
        />
      )}
    </>
  );
};
