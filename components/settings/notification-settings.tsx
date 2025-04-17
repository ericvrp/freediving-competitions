"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { NotificationChannel } from "@/types/NotificationChannel";
import { EMOJI } from "@/lib/constants"; // Import EMOJI

// Placeholder data - replace with actual fetching and types
const notificationTypes = [
  { id: "CALENDAR_UPDATES", label: "Calendar Updates" },
  { id: "TRAINING_SESSION_COACHING", label: "Training Session Coaching" },
  { id: "ADMIN_BROADCAST", label: "Announcements" },
];

export function UserNotificationSettings() {
  // Placeholder state and handlers - replace with actual logic using server actions
  const handlePreferenceChange = (
    typeId: string,
    channel: NotificationChannel,
    enabled: boolean
  ) => {
    console.log(
      `TODO: Update preference for ${typeId} - ${channel}: ${enabled}`
    );
    // Call server action here
  };

  return (
    <Accordion type="single" collapsible className="w-full">
      {/* Use AccordionItem like in training-settings */}
      <AccordionItem value="notifications">
        {/* Use EMOJI constant for the trigger */}
        <AccordionTrigger>
          {EMOJI.SETTINGS_NOTIFICATIONS} Notifications
        </AccordionTrigger>
        <AccordionContent>
          {/* Use pl-4 grid structure like in training-settings */}
          <div className="grid grid-cols-1 pl-4 space-y-4">
            {/* Map directly within the grid, applying flex layout to each row */}
            {notificationTypes.map((type) => (
              <div
                key={type.id}
                className="flex items-center justify-between" // Style similar to training-settings rows
              >
                <Label htmlFor={`prefs-${type.id}`}>{type.label}</Label>
                <div className="flex space-x-4">
                  {/* Email Checkbox */}
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id={`email-${type.id}`}
                      // checked={/* Get preference from fetched data */}
                      onCheckedChange={(checked) =>
                        handlePreferenceChange(
                          type.id,
                          "email",
                          Boolean(checked)
                        )
                      }
                    />
                    <Label
                      htmlFor={`email-${type.id}`}
                      className="text-sm font-normal"
                    >
                      Email
                    </Label>
                  </div>
                  {/* Push Checkbox - Corrected */}
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id={`push-${type.id}`}
                      // checked={/* Get preference from fetched data */}
                      // disabled={/* Check if push is supported/subscribed */}
                      onCheckedChange={(checked) =>
                        handlePreferenceChange(
                          type.id,
                          "push",
                          Boolean(checked)
                        )
                      }
                    />
                    <Label
                      htmlFor={`push-${type.id}`}
                      className="text-sm font-normal"
                    >
                      Push Notifications
                    </Label>
                  </div>
                </div>
              </div>
            ))}
            {/* Moved the descriptive paragraph here */}
            <p className="text-sm text-muted-foreground col-span-1">
              * Choose which notifications you want to receive and how. Enabling
              &apos;Push&apos; requires you to separately allow push
              notifications in your browser when prompted or via browser
              settings.
            </p>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
