"use client";

import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useSettingsStore } from "@/hooks/use-settings-store";
import { TrainingSettings } from "@/components/training-settings";
import { TrainingFeedbackSettings } from "@/components/training-feedback-settings";

export default function SettingsPage() {
  const settings = useSettingsStore();

  const handleReset = () => {
    settings.resetToDefaults();
    toast.success("Settings reset to defaults");
  };

  return (
    <>
      <div className="flex flex-col space-y-4">
        <div className="flex justify-between w-full">
          <Button variant="outline" onClick={handleReset}>
            Reset to Defaults
          </Button>
        </div>

        <TrainingSettings />

        <TrainingFeedbackSettings />
      </div>
    </>
  );
}
