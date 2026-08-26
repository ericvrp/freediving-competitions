"use client";

import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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
import { EMOJI, PUSH_NOTIFICATIONS_DISABLED } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import Link from "next/link";
import { subscribePushNotification } from "@/lib/actions/push-notifications";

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

// Helper function from app/(experimental)/push/page.tsx
function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

//
export function UserNotificationSettings() {
  const { user, userStateFetched } = useAuth(); // Get user and auth loading state (use userStateFetched)
  const isAuthLoading = !userStateFetched; // Derive loading state
  const [preferences, setPreferences] = useState<PreferencesState>({});
  const [isLoading, setIsLoading] = useState(true); // Loading state for preferences specifically
  const [error, setError] = useState<string | null>(null);
  const [isPushSupported, setIsPushSupported] = useState(false);
  const [pushPermissionStatus, setPushPermissionStatus] =
    useState<NotificationPermission>("default"); // 'default', 'granted', 'denied'
  const [isSubscribing, setIsSubscribing] = useState(false); // To disable button during subscription

  // Effect for checking push support and permissions
  useEffect(() => {
    if (PUSH_NOTIFICATIONS_DISABLED) {
      setIsPushSupported(false);
      return;
    }

    if (
      typeof window !== "undefined" &&
      "serviceWorker" in navigator &&
      "PushManager" in window
    ) {
      setIsPushSupported(true);
      // Use .ready to ensure the service worker is active
      navigator.serviceWorker.ready.then(
        (registration) => {
          console.log("Service Worker ready with scope:", registration.scope);
          const currentPermission = Notification.permission;
          setPushPermissionStatus(currentPermission);
          // Log if supported and granted
          if (currentPermission === "granted") {
            console.log(
              "Push notifications are supported and permission is granted."
            );
          }
        },
        (error) => {
          // If .ready fails, try registering again (might happen on first load)
          console.warn(
            "Service worker not ready, attempting registration:",
            error
          );
          navigator.serviceWorker.register("/sw.js", { scope: "/" }).then(
            (reg) => {
              console.log("Service Worker registered with scope:", reg.scope);
              const currentPermission = Notification.permission;
              setPushPermissionStatus(currentPermission);
              // Ensure it becomes ready after registration
              navigator.serviceWorker.ready.then(() => {
                // Log if supported and granted (also after registration)
                if (currentPermission === "granted") {
                  console.log(
                    "Push notifications are supported and permission is granted (after registration)."
                  );
                }
                console.log("Service worker now ready after registration.");
              });
            },
            (regError) => {
              console.error("Service Worker registration failed:", regError);
              setIsPushSupported(false); // Set as unsupported if registration fails
            }
          );
        }
      );
    } else {
      setIsPushSupported(false);
      console.log("Push notifications or Service Workers not supported.");
    }
  }, []);

  // Effect for fetching user preferences - only runs if user is loaded and present
  useEffect(() => {
    const fetchPreferences = async () => {
      // Don't fetch if auth is still loading or user is not logged in
      if (isAuthLoading || !user) {
        setIsLoading(false); // Not loading preferences if no user
        setError(null); // No error state needed here
        setPreferences({}); // Clear any stale preferences
        return;
      }

      setIsLoading(true);
      setError(null);
      const supabase = createClient();
      try {
        // Fetch preferences from Supabase (user is guaranteed to exist here)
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
    // Depend on user object and auth loading state
  }, [user, isAuthLoading]);

  // Function to request push permission and subscribe
  const requestPushPermissionAndSubscribe = async () => {
    if (PUSH_NOTIFICATIONS_DISABLED) {
      toast.error("Push notifications are currently disabled.");
      return false;
    }

    if (!isPushSupported || !process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY) {
      toast.error("Push notifications are not supported or configured.");
      return false; // Indicate failure
    }

    setIsSubscribing(true);
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(
          process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
        ),
      });

      console.log("New push subscription obtained:", subscription);
      setPushPermissionStatus("granted"); // Update status

      // Call server action to save the subscription
      const serializedSub = JSON.parse(JSON.stringify(subscription));
      const result = await subscribePushNotification(serializedSub);

      if (result?.error) {
        toast.error(`Failed to save subscription: ${result.error}`);
        // Attempt to unsubscribe the browser subscription if saving failed critically
        try {
          await subscription.unsubscribe();
          console.log(
            "Browser subscription removed after server save failure."
          );
        } catch (unsubError) {
          console.error(
            "Failed to unsubscribe after server save failure:",
            unsubError
          );
        }
        setPushPermissionStatus("default"); // Revert status
        setIsSubscribing(false);
        return false; // Indicate failure
      } else {
        toast.success("Push notifications enabled!"); // Show success on successful save
        setIsSubscribing(false);
        return true; // Indicate success
      }
    } catch (error: any) {
      console.error("Failed to subscribe to push notifications:", error);
      if (error.name === "NotAllowedError") {
        toast.error("Push notification permission denied.");
        setPushPermissionStatus("denied");
      } else {
        toast.error("Failed to subscribe to push notifications.");
        // Keep status as 'default' if it wasn't explicitly denied
      }
      setIsSubscribing(false);
      return false; // Indicate failure
    }
  };

  const handlePreferenceChange = async (
    typeId: NotificationType,
    channel: NotificationChannel,
    enabled: boolean
  ) => {
    const originalPreferences = { ...preferences }; // Store for potential revert

    // --- Push Notification Permission Handling ---
    if (channel === "push" && enabled) {
      if (PUSH_NOTIFICATIONS_DISABLED) {
        toast.error("Push notifications are currently disabled.");
        return;
      }

      if (!isPushSupported) {
        toast.error("Push notifications are not supported on this browser.");
        return; // Don't proceed
      }

      if (pushPermissionStatus === "denied") {
        toast.error(
          "Push notifications are blocked. Please enable them in your browser settings."
        );
        return; // Don't proceed
      }

      if (pushPermissionStatus === "default") {
        const permissionGranted = await requestPushPermissionAndSubscribe();
        if (!permissionGranted) {
          return; // Stop if permission wasn't granted
        }
        // If permission granted, continue to save preference below
      }
      // If status is already 'granted', proceed directly to saving
    }
    // --- End Push Notification Permission Handling ---

    // Optimistically update UI
    setPreferences((prev) => ({
      ...prev,
      [typeId]: {
        ...(prev[typeId] ?? { email: true, push: false }), // Use correct defaults
        [channel]: enabled,
      },
    }));

    // Save preference to DB (existing logic)
    const supabase = createClient();
    try {
      if (!user) {
        throw new Error("User not authenticated. Cannot update preferences.");
      }
      const updateData = {
        user_id: user.id,
        notification_type: typeId,
        [`${channel}_enabled`]: enabled,
      };
      const { error: upsertError } = await supabase
        .from("user_notification_preferences")
        .upsert(updateData, { onConflict: "user_id, notification_type" });

      if (upsertError) throw upsertError;
      // toast.success("Preference updated"); // Optional success feedback
    } catch (err: any) {
      console.error("Failed to update notification preference:", err);
      toast.error(
        `Failed to update ${channel} preference for ${formatNotificationTypeLabel(
          typeId
        )}.`
      );
      setPreferences(originalPreferences); // Revert optimistic update on failure
    }
  };

  // Calculate if any push notification is enabled
  const anyPushEnabled = useMemo(() => {
    if (isLoading || error) return false;
    return USER_CONFIGURABLE_NOTIFICATION_TYPES.some(
      (type) => preferences[type]?.push === true
    );
  }, [preferences, isLoading, error]);

  // Determine if push checkboxes should be disabled
  const disablePushCheckboxes =
    PUSH_NOTIFICATIONS_DISABLED ||
    !isPushSupported ||
    pushPermissionStatus === "denied";

  return (
    <Accordion type="single" collapsible className="w-full">
      {/* Use AccordionItem like in training-settings */}
      <AccordionItem value="notifications">
        {/* Use EMOJI constant for the trigger */}
        <AccordionTrigger className="text-base">
          {EMOJI.SETTINGS_NOTIFICATIONS} Notifications
        </AccordionTrigger>
        <AccordionContent>
          {/* === Authentication Check === */}
          {isAuthLoading ? ( // Use derived loading state
            <div className="pl-4">
              <Skeleton className="h-6 w-1/2" />
            </div>
          ) : !user ? (
            <p className="text-sm text-muted-foreground pl-4">
              Please{" "}
              <Link href="/auth/login" className="underline hover:text-primary">
                sign in
              </Link>{" "}
              to manage your notification settings.
            </p>
          ) : (
            // === Render settings only if logged in ===
            <div className="grid grid-cols-1 pl-4 space-y-4">
              {/* Push Subscription Button Area */}
              {isPushSupported &&
                pushPermissionStatus === "default" &&
                anyPushEnabled && (
                  <div className="p-3 border rounded-md bg-secondary/50 flex items-center justify-between">
                    <p className="text-sm text-secondary-foreground">
                      Enable push notifications in your browser to receive
                      alerts.
                    </p>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            onClick={requestPushPermissionAndSubscribe}
                            disabled={isSubscribing}
                            size="sm"
                          >
                            {isSubscribing ? "Subscribing..." : "Enable Push"}
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>
                            Click to allow this site to send you push
                            notifications through your browser.
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                )}
              {pushPermissionStatus === "denied" && anyPushEnabled && (
                <div className="p-3 border border-destructive/50 rounded-md bg-destructive/10 flex items-center justify-between">
                  <p className="text-sm text-destructive">
                    Push notifications are blocked by your browser. Please
                    update your browser settings if you wish to receive them.
                  </p>
                </div>
              )}

              {/* Preferences Loading/Error/Display */}
              {isLoading ? (
                // Loading state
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
                          {/* Push Checkbox with Tooltip for disabled state */}
                          <TooltipProvider>
                            <Tooltip delayDuration={100}>
                              <TooltipTrigger asChild>
                                {/* Wrap the div to make Tooltip work with disabled state */}
                                <div className="flex items-center space-x-2">
                                  <Checkbox
                                    id={`push-${type}`}
                                    checked={
                                      !PUSH_NOTIFICATIONS_DISABLED &&
                                      (preferences[type]?.push ?? false)
                                    }
                                    disabled={disablePushCheckboxes} // Use calculated disabled state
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
                                    className={`text-sm font-normal ${
                                      disablePushCheckboxes
                                        ? "text-muted-foreground cursor-not-allowed"
                                        : ""
                                    }`}
                                  >
                                    Push
                                  </Label>
                                </div>
                              </TooltipTrigger>
                              {disablePushCheckboxes && ( // Only show tooltip content if disabled
                                <TooltipContent>
                                  <p>
                                    {PUSH_NOTIFICATIONS_DISABLED
                                      ? "Push notifications are currently disabled."
                                      : pushPermissionStatus === "denied"
                                      ? "Push notifications are blocked in browser settings."
                                      : "Push notifications not supported by this browser."}
                                  </p>
                                </TooltipContent>
                              )}
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                      </div>
                    )
                  )}
                  {/* Descriptive paragraph */}
                  <>
                    <p className="text-sm text-muted-foreground pt-2">
                      * Choose how you want to receive notifications. Push
                      notifications are currently disabled.
                    </p>

                    {/* Message if push is not supported */}
                    {!PUSH_NOTIFICATIONS_DISABLED && !isPushSupported && (
                      <p className="text-sm text-muted-foreground text-red-500">
                        ** Push notifications are not supported by your browser.
                      </p>
                    )}
                  </>
                </>
              )}
            </div>
          )}
          {/* === End Authentication Check === */}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
