"use client";

import { useEffect, useRef, useState } from "react";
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

interface BreathholdDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  breathhold: {
    duration: number;
    comments: string;
  };
  allowBreathholdDelete: boolean;
  onDeleteBreathhold: () => void;
  onDuplicateBreathhold: () => void;
  onSaveBreathhold: (breathhold: {
    duration: number;
    comments: string;
  }) => void;
}

export function BreathholdDetailsDialog({
  open,
  onOpenChange,
  breathhold,
  allowBreathholdDelete,
  onDeleteBreathhold,
  onDuplicateBreathhold,
  onSaveBreathhold,
}: BreathholdDetailsDialogProps) {
  const [editedBreathhold, setEditedBreathhold] = useState({
    ...breathhold,
    duration: formatTime(breathhold.duration),
  });

  //
  const focusRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Focus the textarea when dialog opens
    if (open) {
      // Small delay to ensure dialog is fully mounted
      setTimeout(() => {
        focusRef.current?.focus();
      }, 0);
    }
  }, [open]);

  //
  const getDuration = () => {
    const [minutes, seconds] = editedBreathhold.duration.split(":");
    return (parseInt(minutes) || 0) * 60 + (parseInt(seconds) || 0);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onPointerDownOutside={(e) => {
          e.preventDefault();
        }}
        className="max-w-screen-md max-h-[80vh] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle>Breathhold Details</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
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
              }}
            />
          </div>

          <div>
            <h3 className="font-semibold">Comments</h3>
            <Input
              ref={focusRef}
              value={editedBreathhold.comments}
              onChange={(e) =>
                setEditedBreathhold({
                  ...editedBreathhold,
                  comments: e.target.value,
                })
              }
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
                <Button disabled={getDuration() <= 0} variant="destructive">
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
              disabled={getDuration() <= 0}
              onClick={() => {
                onSaveBreathhold({
                  duration: getDuration(),
                  comments: editedBreathhold.comments,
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
