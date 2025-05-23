"use client";

import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useSettings } from "@/hooks/use-settings";
import { TrainingSettings } from "@/components/settings/training-settings";
import { TrainingFeedbackSettings } from "@/components/settings/training-feedback-settings";
import { UserNotificationSettings } from "@/components/settings/notification-settings";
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
import { ExperimentalSettings } from "@/components/settings/experimental-settings";
import { UISettings } from "@/components/settings/ui-settings";
import { PartyTimeSettings } from "@/components/settings/partytime-settings";
import { AICoachSettings } from "@/components/settings/ai-coach-settings";

export default function SettingsPage() {
  const settings = useSettings();

  const handleReset = () => {
    settings.resetToDefaults();
    toast.success("Settings reset to defaults");
  };

  return (
    <>
      <div className="flex flex-col space-y-4">
        <div className="flex justify-between w-full">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">Reset to Defaults</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Reset Settings</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to reset all settings to their default
                  values?
                  <br />
                  This action cannot be undone!
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  onClick={handleReset}
                >
                  Reset
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        <UserNotificationSettings />
        <TrainingSettings />
        <TrainingFeedbackSettings />
        <UISettings />
        <PartyTimeSettings />
        <AICoachSettings />
        <ExperimentalSettings />
      </div>
    </>
  );
}
