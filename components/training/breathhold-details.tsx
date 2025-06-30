"use client";

import { useState } from "react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatTime } from "../Timer";
import { DEFAULT_SETTINGS } from "@/lib/default-settings";
import { BreathholdInfo } from "@/types/BreathholdInfo";
import { OximeterSamplesGraph } from "@/components/training/OximeterSamplesGraph";
import { ChevronLeft, ChevronRight } from "lucide-react";

//
interface BreathholdDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  breathholdInfo: BreathholdInfo;
  breathholdIndex: number;
  breathholdCount: number;
  setSelectedBreathholdIndex: (index: number) => void;
  allowBreathholdDelete: boolean;
  onDeleteBreathhold: () => void;
  onDuplicateBreathhold: () => void;
  onSaveBreathhold: (breathhold: BreathholdInfo) => void;
}

//
export function BreathholdDetailsDialog({
  open,
  onOpenChange,
  breathholdInfo,
  breathholdIndex,
  breathholdCount,
  setSelectedBreathholdIndex,
  allowBreathholdDelete,
  onDeleteBreathhold,
  onDuplicateBreathhold,
  onSaveBreathhold,
}: BreathholdDetailsDialogProps) {
  const [editedBreathhold, setEditedBreathhold] = useState({
    ...breathholdInfo,
    duration: formatTime(breathholdInfo.duration),
    recovery: formatTime(
      typeof breathholdInfo.recovery === "undefined"
        ? DEFAULT_SETTINGS.minimalRecoveryDuration
        : breathholdInfo.recovery
    ),
  });
  const [isEdited, setIsEdited] = useState(false);

  //
  const timeStringToSeconds = (timeString: string) => {
    const [minutes, seconds] = timeString.split(":");
    return (parseInt(minutes) || 0) * 60 + (parseInt(seconds) || 0);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onOpenAutoFocus={(e) => e.preventDefault()} // Prevents auto-focus
        onPointerDownOutside={(e) => {
          e.preventDefault();
        }}
        className="max-w-screen-md max-h-[80vh] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle className="flex justify-between pr-6">
            <span>Breathhold Details</span>
            <span className="flex gap-2 text-center items-center">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setSelectedBreathholdIndex(breathholdIndex - 1)}
                disabled={breathholdIndex === 0 || isEdited}
              >
                <ChevronLeft />
              </Button>
              {breathholdIndex + 1}/{breathholdCount}{" "}
              <Button
                variant="outline"
                size="icon"
                onClick={() => setSelectedBreathholdIndex(breathholdIndex + 1)}
                disabled={breathholdIndex + 1 === breathholdCount || isEdited}
              >
                <ChevronRight />
              </Button>
            </span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <OximeterSamplesGraph
            samples={breathholdInfo.samples}
            duration={breathholdInfo.duration}
          />

          <div>
            <h3 className="font-semibold">Duration</h3>
            <Input
              type="text"
              value={editedBreathhold.duration}
              onChange={(e) => {
                setEditedBreathhold({
                  ...editedBreathhold,
                  duration: e.target.value,
                });
                setIsEdited(true);
              }}
            />
          </div>

          <div>
            <h3 className="font-semibold">Recovery</h3>
            <Input
              type="text"
              value={editedBreathhold.recovery}
              onChange={(e) => {
                setEditedBreathhold({
                  ...editedBreathhold,
                  recovery: e.target.value,
                });
                setIsEdited(true);
              }}
            />
          </div>

          <div>
            <h3 className="font-semibold">Comments</h3>
            <Input
              value={editedBreathhold.comments}
              onChange={(e) => {
                setEditedBreathhold({
                  ...editedBreathhold,
                  comments: e.target.value,
                });
                setIsEdited(true);
              }}
            />
          </div>
        </div>

        <DialogFooter className="mt-4">
          <>
            <Button
              variant="outline"
              onClick={() => {
                onDuplicateBreathhold();
                onOpenChange(false);
              }}
            >
              Duplicate
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  disabled={timeStringToSeconds(editedBreathhold.duration) <= 0}
                  variant="destructive"
                >
                  Delete Breathhold
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Breathhold</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete this breathhold?
                    <br />
                    This action cannot be undone!
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    onClick={() => {
                      if (!allowBreathholdDelete) {
                        toast.warning(
                          "Can't delete the last training of this session. Delete the entire training session instead!"
                        );
                        return;
                      }
                      onDeleteBreathhold();
                      onOpenChange(false);
                    }}
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </>

          <>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              disabled={
                timeStringToSeconds(editedBreathhold.duration) <= 0 || !isEdited
              }
              onClick={() => {
                onSaveBreathhold({
                  ...editedBreathhold,
                  duration: timeStringToSeconds(editedBreathhold.duration),
                  recovery: timeStringToSeconds(editedBreathhold.recovery),
                });
                onOpenChange(false);
              }}
            >
              Save Breathhold
            </Button>
          </>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
