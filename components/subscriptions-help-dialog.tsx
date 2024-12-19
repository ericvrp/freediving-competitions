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
      <DialogContent className="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Competition Subscriptions</DialogTitle>
          <DialogDescription>
            {/* Learn about managing your competition notifications */}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold">Filter Subscriptions</h3>
            <p className="text-muted-foreground">
              Filter subscriptions allow you to receive notifications about
              specific types of competitions. You can create filters based on
              various criteria such as location, discipline, or organization.
            </p>
          </div>
          <div>
            <h3 className="font-semibold">Notification Settings</h3>
            <p className="text-muted-foreground">
              Each subscription can be customized with its own notification
              preferences. You can choose to receive alerts for new
              competitions, updates to existing ones, or important deadline
              reminders.
            </p>
          </div>
          <div>
            <h3 className="font-semibold">Managing Subscriptions</h3>
            <p className="text-muted-foreground">
              You can create multiple subscriptions to cover different
              interests. Each subscription can be enabled or disabled
              independently, and you can edit or delete them at any time to keep
              your notifications relevant.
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
