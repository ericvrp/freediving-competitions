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
import { TrainingType } from "@/types/Training";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useSettings } from "@/hooks/use-settings";

export type TrainingTypeConfig = {
  type: TrainingType;
  path: string;
  title: string;
  disabled: boolean;
};

interface SelectTrainingTypeForTrainingProps {
  trainingTypes: TrainingTypeConfig[];
}

export function SelectTrainingTypeForTraining({
  trainingTypes,
}: SelectTrainingTypeForTrainingProps) {
  const router = useRouter();
  const settings = useSettings();

  const { lastTrainingType, setLastTrainingType } = useLocalStorage();

  const selectables = trainingTypes.map((type) => ({
    id: type.type,
    name: type.title,
    disabled: type.disabled,
  }));

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="default">Start Training</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Select Training Type</DialogTitle>
        </DialogHeader>
        <SelectGeneric
          placeholder="Select..."
          selectables={selectables}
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
            onClick={() => {
              const trainingTypeConfig = trainingTypes.find(
                (t) => t.type === lastTrainingType
              );
              if (trainingTypeConfig) {
                const msg =
                  lastTrainingType === "minimal recovery"
                    ? `Start training with ${settings.minimalRecoveryDuration} seconds recovery`
                    : `Starting ${trainingTypeConfig.title} training`;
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
