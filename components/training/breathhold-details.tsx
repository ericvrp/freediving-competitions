"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface BreathholdDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  breathhold: {
    duration: number;
    comments: string;
  };
}

export function BreathholdDetailsDialog({
  open,
  onOpenChange,
  breathhold,
}: BreathholdDetailsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-screen-md max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Breathhold Details</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <h3 className="font-semibold">Duration</h3>
            <p className="text-muted-foreground">
              {formatTime(breathhold.duration)}
            </p>
          </div>

          {breathhold.comments && (
            <div>
              <h3 className="font-semibold">Comments</h3>
              <p className="text-muted-foreground whitespace-pre-wrap">
                {breathhold.comments}
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${minutes}:${secs.toString().padStart(2, "0")}`;
}
