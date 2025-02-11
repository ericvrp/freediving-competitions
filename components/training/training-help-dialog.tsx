import { useState } from "react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
// import {
//   Accordion,
//   AccordionContent,
//   AccordionItem,
//   AccordionTrigger,
// } from "@/components/ui/accordion";
import { EMOJI } from "@/lib/constants";

//
export const TrainingHelpDialog = () => {
  const [isTrainingHelpDialogOpen, setIsTrainingHelpDialogOpen] =
    useState(false);

  return (
    <>
      <Tooltip>
        <TooltipTrigger>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setIsTrainingHelpDialogOpen(true)}
          >
            {EMOJI.HELP}
          </Button>
        </TooltipTrigger>
        <TooltipContent>Help about training features</TooltipContent>
      </Tooltip>

      {isTrainingHelpDialogOpen && (
        <Dialog
          open={isTrainingHelpDialogOpen}
          onOpenChange={setIsTrainingHelpDialogOpen}
        >
          <DialogContent
            onPointerDownOutside={(e) => {
              e.preventDefault();
            }}
            className="max-w-screen-lg max-h-[80vh] overflow-y-auto"
          >
            <DialogHeader>
              <DialogTitle>Training Features Help</DialogTitle>
              <DialogDescription>
                {/* Learn about the different types of freediving training available. */}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div>
                <h3 className="font-semibold flex flex-row gap-2 text-center">
                  {EMOJI.HELP} Help
                </h3>
                <p className="text-muted-foreground">You are looking at it.</p>
              </div>
              <div>
                <h3 className="font-semibold">
                  {EMOJI.TRAINING_STATUS} Status
                </h3>
                <p className="text-muted-foreground">
                  How are you doing in your curent training phase?
                </p>
              </div>
              <div>
                <h3 className="font-semibold">
                  {EMOJI.TRAINING_PROGRESS} Progress
                </h3>
                <p className="text-muted-foreground">
                  How is your progress in the selected training sessions?
                </p>
              </div>
              <div>
                <h3 className="font-semibold">
                  {EMOJI.TRAINING_AI_COACH} AI Coach
                </h3>
                <p className="text-muted-foreground">
                  Chat with your AI Coach about your selected training sessions.
                </p>
              </div>
              <div>
                <h3 className="font-semibold">{EMOJI.TRAINING_START} Train</h3>
                <p className="text-muted-foreground">Let&apos;s go!</p>
              </div>
              <div>
                <h3 className="font-semibold">{EMOJI.FILTER} Filters</h3>
                <p className="text-muted-foreground">
                  Quickly find relevant training sessions.
                </p>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
};
