"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface SubscriptionsHelpDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SubscriptionsHelpDialog({
  open,
  onOpenChange,
}: SubscriptionsHelpDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onPointerDownOutside={(e) => {
          e.preventDefault();
        }}
        className="max-w-screen-lg max-h-[80vh] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle>Competition Subscriptions Help</DialogTitle>
          <DialogDescription>
            {/* Learn about managing your competition notifications */}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold">Filter Subscriptions</h3>
            <p className="text-muted-foreground">
              Filter subscriptions allow you to receive (email) notifications
              about specific types of competitions. You can create filters based
              on various criteria such as location, discipline, or organization.
            </p>
          </div>

          <div>
            <h3 className="font-semibold">Actions</h3>
            <p className="text-muted-foreground">
              - Edit/customize filters.
              <br />
              - Show a list of competitions matching the current filters.
              <br />
              - Copy the .ics link so you can add this automaticly updated
              calendar to (for instance) Google Calendar!
              <br />- Delete the current subscription.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
