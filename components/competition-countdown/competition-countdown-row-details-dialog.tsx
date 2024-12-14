"use client";

import { useState } from "react";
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

const SECOND = 1000;
const MINUTE = 60 * SECOND;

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
  const { officialTops, setOfficialTops } = useCompetitionCountdown();

  const [selectedIndex, setSelectedIndex] = useState(currentOfficialTopIndex);

  const [name, setName] = useState(officialTops[currentOfficialTopIndex].name);
  const [timeOffset, setTimeOffset] = useState(0);
  const [affectSubsequent, setAffectSubsequent] = useState(false);

  const handleConfirm = () => {
    // console.log("handleConfirm selectedIndex:", selectedIndex);

    const updatedOfficalTops = [...officialTops];
    updatedOfficalTops[selectedIndex].name = name; // set the name on the selected one only

    for (
      let topIndex = selectedIndex;
      topIndex < officialTops.length;
      topIndex++
    ) {
      const originalDate = new Date(
        updatedOfficalTops[topIndex].timestamp
      ).getTime();
      updatedOfficalTops[topIndex].timestamp = new Date(
        originalDate + timeOffset * MINUTE
      ).toISOString();

      if (!affectSubsequent) break;
    }

    setOfficialTops(
      updatedOfficalTops.toSorted(
        (a, b) =>
          new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      )
    );
    onOpenChange(false);
  };

  const handlePrevious = () => {
    if (selectedIndex > 0) {
      const newIndex = selectedIndex - 1;
      setSelectedIndex(newIndex);
      setName(officialTops[newIndex].name);
    }
  };

  const handleNext = () => {
    if (selectedIndex < officialTops.length - 1) {
      const newIndex = selectedIndex + 1;
      setSelectedIndex(newIndex);
      setName(officialTops[newIndex].name);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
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
              <span className="flex-grow text-center">
                {`${new Date(
                  officialTops[selectedIndex].timestamp
                ).toLocaleString()}`}
              </span>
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
            <Label htmlFor="time-offset" className="text-right">
              Time Offset (minutes)
            </Label>
            <Input
              id="time-offset"
              type="number"
              min={-1400}
              max={1400}
              value={timeOffset}
              onChange={(e) => setTimeOffset(Number(e.target.value))}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <div className="col-span-4 flex items-center space-x-2">
              <Label htmlFor="affect-subsequent">
                Apply offset to subsequent starts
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
        </div>
        <div className="flex justify-end space-x-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleConfirm}>OK</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
