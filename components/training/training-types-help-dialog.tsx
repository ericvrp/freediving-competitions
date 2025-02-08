import { useState } from "react";
import { CircleHelp } from "lucide-react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { TrainingHelpDialog } from "@/components/training-help-dialog";

//
export const TrainingTypesHelpDialog = () => {
  const [isHelpDialogOpen, setIsHelpDialogOpen] = useState(false);

  return (
    <>
      <Tooltip>
        <TooltipTrigger>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setIsHelpDialogOpen(true)}
          >
            <CircleHelp />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Help about training types</TooltipContent>
      </Tooltip>

      {isHelpDialogOpen && (
        <TrainingHelpDialog
          open={isHelpDialogOpen}
          onOpenChange={setIsHelpDialogOpen}
        />
      )}
    </>
  );
};
