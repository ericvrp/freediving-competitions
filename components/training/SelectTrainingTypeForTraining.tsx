"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { SelectGeneric } from "@/components/select-generic";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AdaptiveRecoveryTraining,
  Training,
  TRAINING_VERSION,
} from "@/types/Training";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useSettings } from "@/hooks/use-settings";
import { TrainingTypeConfig } from "@/lib/training-types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { TrainingTypesHelpDialog } from "@/components/training/training-types-help-dialog";
import { EMOJI } from "@/lib/constants";
import { TrainingExampleASessionGraph } from "./training-example-session-graph";
import { DEFAULT_SETTINGS } from "@/lib/default-settings";

interface SelectTrainingTypeForTrainingProps {
  trainingTypes: TrainingTypeConfig[];
  onAdd: (newTraining: Training) => void;
}

//
export function SelectTrainingTypeForTraining({
  trainingTypes,
  onAdd,
}: SelectTrainingTypeForTrainingProps) {
  const router = useRouter();
  const settings = useSettings();

  const { lastTrainingType, setLastTrainingType } = useLocalStorage();

  const selectableTrainingTypes = trainingTypes.map((type) => ({
    id: type.type,
    name: type.title,
    disabled: type.disabled,
  }));

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">{EMOJI.TRAINING_START} Train</Button>
      </DialogTrigger>
      <DialogContent
        onPointerDownOutside={(e) => {
          e.preventDefault();
        }}
      >
        <DialogHeader>
          <DialogTitle>
            <div className="flex items-center gap-2">
              <TrainingTypesHelpDialog />
              Select Training Type
            </div>
          </DialogTitle>
        </DialogHeader>
        <SelectGeneric
          placeholder="Select..."
          selectables={selectableTrainingTypes}
          defaultValue={lastTrainingType}
          onSelect={(selectable) => {
            // console.log("selectable", selectable);
            const selectedType = trainingTypes.find(
              (t) => t.type === selectable.id
            );
            if (selectedType) {
              // console.log("new selectedType.type", selectedType.type);
              setLastTrainingType(selectedType.type);
            }
          }}
        />

        {lastTrainingType !== "manual" && <TrainingExampleASessionGraph />}

        {lastTrainingType !== "manual" && (
          <div className="flex items-center justify-between">
            <Label>Initial Recovery time (in seconds)</Label>
            <div className="flex items-center space-x-2">
              <Slider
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

        {lastTrainingType === "adaptive recovery" && (
          <div className="flex items-center justify-between">
            <Label>Adaptive Recovery (factor)</Label>
            <div className="flex items-center space-x-2">
              <Slider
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

        {lastTrainingType === "minimal recovery" && (
          <div className="flex items-center justify-between">
            <Label>Recovery time (in seconds)</Label>
            <div className="flex items-center space-x-2">
              <Slider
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

        <DialogFooter className="flex gap-2">
          <Button
            variant="secondary"
            onClick={() =>
              document.dispatchEvent(
                new KeyboardEvent("keydown", { key: "Escape" })
              )
            }
          >
            Cancel
          </Button>
          <Button
            variant="default"
            onClick={async () => {
              const trainingTypeConfig = trainingTypes.find(
                (t) => t.type === lastTrainingType
              );
              if (trainingTypeConfig) {
                if (lastTrainingType === "manual") {
                  const training: AdaptiveRecoveryTraining = {
                    initialTimerSetting: 0,
                    breathholdInfo: [
                      {
                        duration: 60, // minimal duration to keep everyone happy
                        recovery: DEFAULT_SETTINGS.minimalRecoveryDuration,
                        comments: "",
                        samples: [],
                      },
                    ],
                  };

                  const newManualTraining: Training = {
                    type: "manual",
                    category: "",
                    comments: "",
                    dataVersion: TRAINING_VERSION,
                    data: JSON.stringify(training, null, 2),
                  };
                  onAdd(newManualTraining);
                  document.dispatchEvent(
                    new KeyboardEvent("keydown", { key: "Escape" })
                  ); // close this dialog
                  return;
                }

                const msg =
                  lastTrainingType === "minimal recovery"
                    ? `Train with ${settings.minimalRecoveryDuration} seconds recovery`
                    : `Train with ${trainingTypeConfig.title}`;
                router.push(trainingTypeConfig.path);
                toast.success(msg);
              }
            }}
          >
            Let&apos;s go!
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
