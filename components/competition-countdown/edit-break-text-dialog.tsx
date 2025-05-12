"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCompetitionCountdown } from "@/hooks/use-competition-countdown";
import { OfficialTop } from "@/types/OfficialTop";

interface EditBreakTextDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  officialTopIndex: number | null; // Index of the OfficialTop whose break text is being edited
}

export function EditBreakTextDialog({
  open,
  onOpenChange,
  officialTopIndex,
}: EditBreakTextDialogProps) {
  const { officialTops, updateFollowingBreakText } = useCompetitionCountdown();
  const [breakText, setBreakText] = useState("");

  const targetOfficialTop =
    officialTopIndex !== null ? officialTops[officialTopIndex] : null;

  useEffect(() => {
    if (targetOfficialTop) {
      setBreakText(targetOfficialTop.followingBreakText);
    }
  }, [targetOfficialTop]);

  const handleSubmit = () => {
    if (officialTopIndex !== null && targetOfficialTop) {
      updateFollowingBreakText(officialTopIndex, breakText);
      onOpenChange(false); // Close dialog on submit
    }
  };

  if (!targetOfficialTop) {
    return null; // Or some loading/error state if index is unexpectedly null
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Break Text</DialogTitle>
          <DialogDescription>
            Modify the text displayed for the break following the start for{" "}
            {targetOfficialTop.name} at{" "}
            {new Date(targetOfficialTop.timestamp).toLocaleTimeString()}.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="breakText" className="text-right">
              Break Text
            </Label>
            <Input
              id="breakText"
              value={breakText}
              onChange={(e) => setBreakText(e.target.value)}
              className="col-span-3"
              placeholder='e.g., "Lunch Break", "Technical Pause"'
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button type="submit" onClick={handleSubmit}>
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
