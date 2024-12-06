import { useState } from "react";
import { ChartLine } from "lucide-react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Training } from "@/types/Training";

export const TrainingGraph = ({ trainings }: { trainings: Training[] }) => {
  const [isTrainingGraphDialogOpen, setIsTrainingGraphDialogOpen] =
    useState(false);

  //   console.log(trainings);

  return (
    <Tooltip>
      <TooltipTrigger>
        <Button
          variant="outline"
          size="icon"
          onClick={() => setIsTrainingGraphDialogOpen(true)}
        >
          <ChartLine />
        </Button>
      </TooltipTrigger>
      <TooltipContent>Show a graph of the selected trainings</TooltipContent>
    </Tooltip>
  );
};
