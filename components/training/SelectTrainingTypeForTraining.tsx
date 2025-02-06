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
import { Training, TRAINING_VERSION } from "@/types/Training";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useSettings } from "@/hooks/use-settings";
import { TrainingTypeConfig } from "@/lib/training-types";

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
        <Button variant="default">💪🏻 Train</Button>
      </DialogTrigger>
      <DialogContent
        onPointerDownOutside={(e) => {
          e.preventDefault();
        }}
      >
        <DialogHeader>
          <DialogTitle>Select Training Type</DialogTitle>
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
                  const newManualTraining: Training = {
                    type: "manual",
                    category: "",
                    comments: "",
                    dataVersion: TRAINING_VERSION,
                    data: JSON.stringify(
                      { breathholdInfo: [{ duration: 1, comments: "" }] }, // minimal duration to keep everyone happy
                      null,
                      2
                    ),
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
