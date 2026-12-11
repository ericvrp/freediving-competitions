"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useCompetitionCountdown } from "@/hooks/use-competition-countdown";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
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
import { MINUTE } from "@/lib/constants";
import { OfficialTopPicker } from "./official-top-picker";

//
interface CompetitionCountdownRowDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentOfficialTopIndex: number;
}

export function CompetitionCountdownRowDetailsDialog({
  open,
  onOpenChange,
  currentOfficialTopIndex,
}: CompetitionCountdownRowDetailsDialogProps) {
  const { officialTops, setOfficialTops, deleteStart } =
    useCompetitionCountdown();

  const [selectedIndex, setSelectedIndex] = useState(currentOfficialTopIndex);
  const [initialZone, setInitialZone] = useState(officialTops[currentOfficialTopIndex].zone);

  const [name, setName] = useState(officialTops[currentOfficialTopIndex].name);
  const [zone, setZone] = useState(officialTops[currentOfficialTopIndex].zone);
  const [announceStart, setAnnounceStart] = useState(
    officialTops[currentOfficialTopIndex].announceStart !== false
  );
  const [timeOffset, setTimeOffset] = useState("0");
  const [affectSubsequent, setAffectSubsequent] = useState(true);

  const selectedTime = Date.parse(officialTops[selectedIndex].timestamp);
  const offsetMs = Math.round(Number(timeOffset) * MINUTE);
  const adjustedDate = new Date(selectedTime + offsetMs);
  const validDate = Number.isFinite(adjustedDate.getTime());
  const pickerDate = validDate ? adjustedDate : new Date(selectedTime);
  const pickerTime = [pickerDate.getHours(), pickerDate.getMinutes()]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
  const setOfficialTopDate = (date: Date) => {
    setTimeOffset(String((date.getTime() - selectedTime) / MINUTE));
  };
  const movesWithSelectedStart = (index: number, time: number) =>
    index === selectedIndex || (affectSubsequent && time >= selectedTime);
  const canSave =
    validDate &&
    officialTops.every((top, index) => {
      const time = Date.parse(top.timestamp);
      return (
        !movesWithSelectedStart(index, time) ||
        Number.isFinite(new Date(time + offsetMs).getTime())
      );
    });

  // Track if zone was modified
  const [showZoneUpdateDialog, setShowZoneUpdateDialog] = useState(false);

  // Reset initialZone when navigating
  useEffect(() => {
    setInitialZone(officialTops[selectedIndex].zone);
  }, [selectedIndex, officialTops]);

  const handleConfirm = () => {
    // If zone was modified, show dialog
    if (zone !== initialZone) {
      setShowZoneUpdateDialog(true);
      return;
    }

    // Otherwise proceed with single update
    updateStarts(false);
  };

  const updateStarts = (updateAllWithSameZone: boolean) => {
    const updatedOfficalTops = officialTops.map((top) => ({ ...top }));
    const offsetMinutes = offsetMs / MINUTE;
    
    if (updateAllWithSameZone) {
      // Update all starts that had the same initial zone
      updatedOfficalTops.forEach((top, i) => {
        if (top.zone === initialZone) {
          top.zone = zone;
        }
      });
    }

    // Update current start
    updatedOfficalTops[selectedIndex].name = name;
    updatedOfficalTops[selectedIndex].announceStart = announceStart;
    if (!updateAllWithSameZone) {
      updatedOfficalTops[selectedIndex].zone = zone;
    }

    updatedOfficalTops.forEach((top, index) => {
      const time = Date.parse(top.timestamp);
      if (movesWithSelectedStart(index, time)) {
        top.timestamp = new Date(time + offsetMs).toISOString();
        top.timeOffsetMinutesSinceCreation += offsetMinutes;
      }
    });

    setOfficialTops(
      updatedOfficalTops.toSorted(
        (a, b) =>
          new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      )
    );
    toast.success("Start details updated successfully.");
    onOpenChange(false);
  };

  const handlePrevious = () => {
    if (selectedIndex > 0) {
      const newIndex = selectedIndex - 1;
      setSelectedIndex(newIndex);
      setTimeOffset("0");
      setName(officialTops[newIndex].name);
      setZone(officialTops[newIndex].zone);
      setAnnounceStart(officialTops[newIndex].announceStart !== false);
    }
  };

  const handleNext = () => {
    if (selectedIndex < officialTops.length - 1) {
      const newIndex = selectedIndex + 1;
      setSelectedIndex(newIndex);
      setTimeOffset("0");
      setName(officialTops[newIndex].name);
      setZone(officialTops[newIndex].zone);
      setAnnounceStart(officialTops[newIndex].announceStart !== false);
    }
  };

  const handleTimeOffsetDecrease = () => {
    setTimeOffset((prevOffset) =>
      (Number(prevOffset) - 1).toString()
    );
  };

  const handleTimeOffsetIncrease = () => {
    setTimeOffset((prevOffset) =>
      (Number(prevOffset) + 1).toString()
    );
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          onPointerDownOutside={(e) => {
            e.preventDefault();
          }}
          className="max-w-md"
        >
          <DialogHeader>
            <DialogTitle>Edit Official Top Details</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="start-select" className="text-right">
                Official Top
              </Label>
              <div className="col-span-3 flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handlePrevious}
                  disabled={selectedIndex === 0}
                >
                  <ChevronLeftIcon className="h-4 w-4" />
                </Button>
                <OfficialTopPicker
                  id="start-select"
                  className="flex-1"
                  date={pickerDate}
                  time={pickerTime}
                  onDateSelect={(date) => {
                    const updatedDate = new Date(pickerDate);
                    updatedDate.setFullYear(date.getFullYear(), date.getMonth(), date.getDate());
                    setOfficialTopDate(updatedDate);
                  }}
                  onTimeChange={(time) => {
                    if (!time) return;
                    const [hours, minutes] = time.split(":").map(Number);
                    const updatedDate = new Date(pickerDate);
                    updatedDate.setHours(hours, minutes, 0, 0);
                    setOfficialTopDate(updatedDate);
                  }}
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleNext}
                  disabled={selectedIndex === officialTops.length - 1}
                >
                  <ChevronRightIcon className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Name
              </Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="zone" className="text-right">
                Zone
              </Label>
              <Input
                id="zone"
                type="text"
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="time-offset" className="text-right">
                Time Offset (minutes)
              </Label>
              <div className="col-span-3 flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleTimeOffsetDecrease}
                >
                  <ChevronLeftIcon className="h-4 w-4" />
                </Button>
                <Input
                  id="time-offset"
                  type="number"
                  step="any"
                  value={timeOffset}
                  onChange={(e) => setTimeOffset(e.target.value)}
                  className="flex-grow text-center"
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleTimeOffsetIncrease}
                >
                  <ChevronRightIcon className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <div className="col-span-4 flex items-center space-x-2">
                <Label htmlFor="affect-subsequent">
                  Apply offset to this time slot and later starts
                </Label>
                <Checkbox
                  id="affect-subsequent"
                  checked={affectSubsequent}
                  onCheckedChange={(checked) =>
                    setAffectSubsequent(checked as boolean)
                  }
                />
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Label htmlFor="announce-start">Voice announcements and count-up</Label>
              <Checkbox
                id="announce-start"
                checked={announceStart}
                onCheckedChange={(checked) => setAnnounceStart(checked === true)}
              />
            </div>
            {officialTops.some((top, index) =>
              index !== selectedIndex &&
              Date.parse(top.timestamp) === Date.parse(officialTops[selectedIndex].timestamp)
            ) && (
              <p className="text-sm text-muted-foreground">
                Starts at the same time share announcements and a count-up if any athlete has this enabled.
              </p>
            )}
          </div>
          <div className="flex justify-end space-x-2">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">Delete</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Start</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete this start? This action cannot
                    be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => {
                      deleteStart(selectedIndex);
                      onOpenChange(false);
                    }}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Yes, delete this start!
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              disabled={!canSave}
              onClick={handleConfirm}
            >
              OK
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showZoneUpdateDialog} onOpenChange={setShowZoneUpdateDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Update Zone</AlertDialogTitle>
            <AlertDialogDescription>
              Do you want to update the zone for all starts that are currently in zone &quot;{initialZone}&quot;?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => updateStarts(false)}>
              No, only this start
            </AlertDialogCancel>
            <AlertDialogAction onClick={() => updateStarts(true)}>
              Yes, update all similar starts
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
