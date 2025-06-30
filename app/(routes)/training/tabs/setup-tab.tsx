"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useState, useEffect } from "react";

import { SelectGeneric } from "@/components/select-generic";
import { Button } from "@/components/ui/button";
import {
  AdaptiveRecoveryTraining,
  Training,
  TRAINING_VERSION,
} from "@/types/Training";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useSettings } from "@/hooks/use-settings";
import { TRAINING_TYPES } from "@/lib/training-types"; // Import TRAINING_TYPES
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { TrainingTypesHelpDialog } from "@/components/training/training-types-help-dialog";
import { TrainingExampleSessionGraph } from "@/components/training/training-example-session-graph";
import { createClient } from "@/lib/supabase/client";

//
const DEFAULT_NUMBER_OF_BREATHHOLDS = 10;

//
const supabase = createClient();

//
export default function TrainingSetupPage() {
  const router = useRouter();
  const settings = useSettings();
  const [numberOfManualBreathholds, setNumberOfManualBreathholds] = useState(
    DEFAULT_NUMBER_OF_BREATHHOLDS
  );

  const { lastTrainingType, setLastTrainingType } = useLocalStorage();

  // Find the initial selected training type from localStorage or default to the first available type
  const initialSelectedTrainingType =
    lastTrainingType ||
    (TRAINING_TYPES.length > 0 ? TRAINING_TYPES[0].type : "");

  // Initialize state with the initial value
  const [selectedTrainingType, setSelectedTrainingType] = useState(
    initialSelectedTrainingType
  );

  // Update localStorage when the selected training type changes
  useEffect(() => {
    if (selectedTrainingType !== lastTrainingType) {
      setLastTrainingType(selectedTrainingType);
    }
  }, [selectedTrainingType, lastTrainingType, setLastTrainingType]);

  const selectableTrainingTypes = TRAINING_TYPES.map((type) => ({
    id: type.type,
    name: type.title,
    disabled: type.disabled,
  }));

  const handleLetsGo = async () => {
    const trainingTypeConfig = TRAINING_TYPES.find(
      (t) => t.type === selectedTrainingType
    );

    if (!trainingTypeConfig) {
      toast.error(`Invalid training type selected: ${selectedTrainingType}`);
      return;
    }

    if (selectedTrainingType === "manual") {
      const training: AdaptiveRecoveryTraining = {
        initialTimerSetting: 0,
        breathholdInfo: Array(numberOfManualBreathholds)
          .fill(null)
          .map(() => ({
            duration: 60,
            recovery: settings.minimalRecoveryDuration, // Use setting for default recovery
            comments: "",
            samples: [],
          })),
      };

      const newManualTraining: Training = {
        type: "manual",
        category: "",
        comments: "",
        dataVersion: TRAINING_VERSION,
        data: JSON.stringify(training, null, 2),
      };

      const { data } = await supabase
        .from("training")
        .insert([newManualTraining])
        .select("*")
        .single();

      if (!data) {
        toast.error("Failed to add manual training session");
        return;
      }

      toast.success("Manual session added");
      router.push(`${trainingTypeConfig.path}?action=edit&id=${data.id}`);
      window.location.reload(); // XXX a bit of a hack to refresh the page and show the new training in the history tab
    } else {
      toast.success(
        selectedTrainingType === "minimal recovery"
          ? `Train with ${settings.minimalRecoveryDuration} seconds recovery`
          : `Train with ${trainingTypeConfig.title}`
      );
      router.push(trainingTypeConfig.path);
    }
  };

  return (
    <>
      <h1 className="text-2xl font-bold mb-4 flex items-center gap-2">
        <TrainingTypesHelpDialog />
        Select Training Type
      </h1>
      <div className="mb-4">
        <SelectGeneric
          placeholder="Select..."
          selectables={selectableTrainingTypes}
          defaultValue={selectedTrainingType}
          onSelect={(selectable) => {
            const selectedType = TRAINING_TYPES.find(
              (t) => t.type === selectable.id
            );
            if (selectedType) {
              setSelectedTrainingType(selectedType.type);
            }
          }}
        />
      </div>

      {selectedTrainingType === "manual" ? (
        <div className="flex items-center justify-between mb-4">
          <Label htmlFor="numberOfBreathholds">Number of breathholds</Label>
          <div className="flex items-center space-x-2">
            <Slider
              id="numberOfBreathholds"
              min={1}
              max={20}
              step={1}
              className="w-32"
              value={[numberOfManualBreathholds]}
              onValueChange={(value) => {
                setNumberOfManualBreathholds(value[0]);
              }}
            />
            <Input
              type="number"
              min="1"
              max="50"
              step="1"
              className="w-16"
              value={numberOfManualBreathholds}
              onChange={(e) => {
                setNumberOfManualBreathholds(Number(e.target.value));
              }}
            />
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between mb-4">
          <Label htmlFor="initialRecoveryTime">
            Initial Recovery time (in seconds)
          </Label>
          <div className="flex items-center space-x-2">
            <Slider
              id="initialRecoveryTime"
              min={0}
              max={300}
              step={1}
              className="w-32"
              value={[settings.initialTimerSetting]}
              onValueChange={(value) => {
                settings.set({
                  ...settings,
                  initialTimerSetting: value[0],
                });
              }}
            />
            <Input
              type="number"
              min="0"
              max="300"
              step="1"
              className="w-16"
              value={settings.initialTimerSetting}
              onChange={(e) => {
                settings.set({
                  ...settings,
                  initialTimerSetting: Number(e.target.value),
                });
              }}
            />
          </div>
        </div>
      )}

      {selectedTrainingType === "adaptive recovery" && (
        <div className="flex items-center justify-between mb-4">
          <Label htmlFor="adaptiveRecoveryFactor">
            Adaptive Recovery (factor)
          </Label>
          <div className="flex items-center space-x-2">
            <Slider
              id="adaptiveRecoveryFactor"
              min={0.1}
              max={2}
              step={0.1}
              className="w-32"
              value={[settings.adaptiveRecoveryFactor]}
              onValueChange={(value) => {
                settings.set({
                  ...settings,
                  adaptiveRecoveryFactor: value[0],
                });
              }}
            />
            <Input
              type="number"
              min="0.1"
              max="2"
              step="0.1"
              className="w-16"
              value={settings.adaptiveRecoveryFactor.toFixed(1)}
              onChange={(e) => {
                settings.set({
                  ...settings,
                  adaptiveRecoveryFactor: parseFloat(e.target.value),
                });
              }}
            />
          </div>
        </div>
      )}

      {selectedTrainingType === "minimal recovery" && (
        <div className="flex items-center justify-between mb-4">
          <Label htmlFor="minimalRecoveryDuration">
            Recovery time (in seconds)
          </Label>
          <div className="flex items-center space-x-2">
            <Slider
              id="minimalRecoveryDuration"
              min={0}
              max={5 * 60}
              step={1}
              className="w-32"
              value={[settings.minimalRecoveryDuration]}
              onValueChange={(value) => {
                settings.set({
                  ...settings,
                  minimalRecoveryDuration: value[0],
                });
              }}
            />
            <Input
              type="number"
              min="0"
              max="300"
              step="1"
              className="w-16"
              value={settings.minimalRecoveryDuration}
              onChange={(e) => {
                settings.set({
                  ...settings,
                  minimalRecoveryDuration: Number(e.target.value),
                });
              }}
            />
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <Button variant="default" onClick={handleLetsGo}>
          Let&apos;s go!
        </Button>
      </div>

      {selectedTrainingType !== "manual" && (
        <div className="max-w-screen-md">
          <TrainingExampleSessionGraph />
        </div>
      )}
    </>
  );
}
