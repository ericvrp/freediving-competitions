"use client";

import { useState, useEffect } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { NotificationChannel } from "@/types/NotificationChannel";
import {
  NotificationType,
  USER_CONFIGURABLE_NOTIFICATION_TYPES,
} from "@/types/NotificationType";
import { EMOJI } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

// Helper to format notification type labels
function formatNotificationTypeLabel(type: NotificationType): string {
  return type
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

// Define the structure for preferences state
type PreferencesState = {
  [key in NotificationType]?: {
    email: boolean;
    push: boolean;
  };
};

//
export function UserNotificationSettings() {
  const [preferences, setPreferences] = useState<PreferencesState>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Added useEffect for fetching
    const fetchPreferences = async () => {
      setIsLoading(true);
      setError(null);
      const supabase = createClient();
      try {
        // Get current user
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
          throw new Error("User not authenticated. Cannot fetch preferences.");
        }

        // Fetch preferences from Supabase
        const { data: dbPrefs, error: dbError } = await supabase
          .from("user_notification_preferences") // Assuming table name
          .select("notification_type, email_enabled, push_enabled")
          .eq("user_id", user.id);

        if (dbError) {
          throw dbError;
        }

        // Initialize final preferences with defaults for all types
        const finalPrefs: PreferencesState = {};
        USER_CONFIGURABLE_NOTIFICATION_TYPES.forEach((type) => {
          finalPrefs[type] = { email: true, push: false }; // Start with defaults
        });

        // Override defaults with fetched preferences from the database
        dbPrefs?.forEach((pref) => {
          // Ensure the type is valid before assigning
          if (
            USER_CONFIGURABLE_NOTIFICATION_TYPES.includes(
              pref.notification_type as NotificationType
            )
          ) {
            // Use fetched values, defaulting carefully if DB has nulls (though defaults are set above)
            finalPrefs[pref.notification_type as NotificationType] = {
              email: pref.email_enabled ?? true, // Fallback to default true if DB is null
              push: pref.push_enabled ?? false, // Fallback to default false if DB is null
            };
          }
        });

        setPreferences(finalPrefs); // Set state with fetched data overriding defaults
      } catch (err: any) {
        // Catch any error type
        console.error("Failed to fetch notification preferences:", err);
        // Keep error state more generic for user display
        setError("Failed to load preferences. Please try again later.");
        toast.error("Failed to load notification preferences.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchPreferences();
  }, []);

  const handlePreferenceChange = async (
    // Made async, added optimistic update
    typeId: NotificationType,
    channel: NotificationChannel,
    enabled: boolean
  ) => {
    // Optimistically update UI
    const originalPreferences = { ...preferences };
    setPreferences((prev) => ({
      ...prev,
      [typeId]: {
        ...(prev[typeId] ?? { email: false, push: false }), // Ensure object exists
        [channel]: enabled,
      },
    }));

    const supabase = createClient(); // Instantiate client
    try {
      // Get current user
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        throw new Error("User not authenticated. Cannot update preferences.");
      }

      // Prepare data for upsert
      const updateData = {
        user_id: user.id,
        notification_type: typeId,
        [`${channel}_enabled`]: enabled, // Dynamically set email_enabled or push_enabled
      };

      // Upsert the preference into Supabase
      const { error: upsertError } = await supabase
        .from("user_notification_preferences")
        .upsert(updateData, { onConflict: "user_id, notification_type" }); // Specify conflict target

      if (upsertError) {
        throw upsertError;
      }

      // toast.success("Preference updated"); // Optional: uncomment for success feedback
    } catch (err: any) {
      // Catch any error type
      console.error("Failed to update notification preference:", err);
      // Keep error toast generic for user display
      toast.error(
        `Failed to update ${channel} preference for ${formatNotificationTypeLabel(
          typeId
        )}.`
      );
      // Revert optimistic update on failure
      setPreferences(originalPreferences);
    }
  };

  return (
    <Accordion type="single" collapsible className="w-full">
      {/* Use AccordionItem like in training-settings */}
      <AccordionItem value="notifications">
        {/* Use EMOJI constant for the trigger */}
        <AccordionTrigger className="text-base">
          {" "}
          {/* Ensure consistent font size */}
          {EMOJI.SETTINGS_NOTIFICATIONS} Notifications
        </AccordionTrigger>
        <AccordionContent>
          <div className="grid grid-cols-1 pl-4 space-y-4">
            {isLoading ? (
              // Loading state with Skeletons
              <>
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-6 w-full" />
              </>
            ) : error ? (
              // Error state
              <p className="text-sm text-destructive">{error}</p>
            ) : (
              // Loaded state - Map over actual types
              <>
                {USER_CONFIGURABLE_NOTIFICATION_TYPES.map(
                  (type: NotificationType) => (
                    <div
                      key={type}
                      className="flex items-center justify-between"
                    >
                      <Label htmlFor={`prefs-${type}`} className="flex-1">
                        {formatNotificationTypeLabel(type)}
                      </Label>
                      <div className="flex space-x-4">
                        {/* Email Checkbox */}
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id={`email-${type}`}
                            checked={preferences[type]?.email ?? true} // Corrected: Default checked state to true for email
                            onCheckedChange={(checked) =>
                              handlePreferenceChange(
                                type,
                                "email",
                                Boolean(checked)
                              )
                            }
                          />
                          <Label
                            htmlFor={`email-${type}`}
                            className="text-sm font-normal"
                          >
                            Email
                          </Label>
                        </div>
                        {/* Push Checkbox */}
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id={`push-${type}`}
                            checked={preferences[type]?.push ?? false} // Revert: Checked state reflects the actual state value
                            // TODO: Add disabled logic based on browser push subscription status if needed
                            onCheckedChange={(checked) =>
                              handlePreferenceChange(
                                type,
                                "push",
                                Boolean(checked)
                              )
                            }
                          />
                          <Label
                            htmlFor={`push-${type}`}
                            className="text-sm font-normal"
                          >
                            Push
                          </Label>
                        </div>
                      </div>
                    </div>
                  )
                )}
                {/* Descriptive paragraph */}
                <p className="text-sm text-muted-foreground pt-2">
                  * Choose how you want to receive notifications. Enabling Push
                  Notifications requires separately allowing push notifications
                  in your browser.
                </p>
              </>
            )}
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
