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
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { EMOJI } from "@/lib/constants";

//
export const TrainingTypesHelpDialog = () => {
  const [isTrainingTypesHelpDialogOpen, setIsTrainingTypesHelpDialogOpen] =
    useState(false);

  return (
    <>
      <Tooltip>
        <TooltipTrigger>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setIsTrainingTypesHelpDialogOpen(true)}
          >
            {EMOJI.HELP}
          </Button>
        </TooltipTrigger>
        <TooltipContent>Help about training types</TooltipContent>
      </Tooltip>

      {isTrainingTypesHelpDialogOpen && (
        <Dialog
          open={isTrainingTypesHelpDialogOpen}
          onOpenChange={setIsTrainingTypesHelpDialogOpen}
        >
          <DialogContent
            onPointerDownOutside={(e) => {
              e.preventDefault();
            }}
            className="max-w-screen-lg max-h-[80vh] overflow-y-auto"
          >
            <DialogHeader>
              <DialogTitle>Training Types Help</DialogTitle>
              <DialogDescription>
                {/* Learn about the different types of freediving training available. */}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div>
                <h3 className="font-semibold">Adaptive Recovery Training</h3>
                <p className="text-muted-foreground">
                  Adjusts your recovery time based on your previous breath hold
                  duration. It helps optimize your training by ensuring adequate
                  recovery while maintaining challenge. Ideal for improving both
                  breathhold duration (O2 training) and recovery efficiency.
                  Often used for (FRC) training on your couch or during
                  drywalks.
                </p>
              </div>
              <div>
                <h3 className="font-semibold">Minimal Recovery Training</h3>
                <p className="text-muted-foreground">
                  Uses shorter recovery times between breath holds (preferably a
                  single exhale and inhale). This type of training helps build
                  CO2 tolerance and mental resilience.
                </p>
              </div>
              <div>
                <h3 className="font-semibold">Manual Training Session</h3>
                <p className="text-muted-foreground">
                  Whenever your session is not typical or you didn&apos;t have
                  your phone with you (happens often in the water) you can use
                  this to manually enter your breathhold data.
                </p>
              </div>

              <Accordion type="single" collapsible>
                <AccordionItem value="not-supported-training-types">
                  <AccordionTrigger>
                    Training types you will not find here (currently)
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="pl-8 flex flex-col gap-4">
                      <div>
                        <h3 className="font-semibold">
                          CO2-tables with decreasing recovery
                        </h3>
                        <p className="text-muted-foreground">
                          Not available here because our &quot;Minimal Recovery
                          Training&quot; is more effective and efficient.
                        </p>
                      </div>
                      <div>
                        <h3 className="font-semibold">
                          O2-tables with increasing recovery
                        </h3>
                        <p className="text-muted-foreground">
                          Not available here because our &quot;Adaptive Recovery
                          Training&quot; allows you to better focus and pay less
                          attention to the time.
                        </p>
                      </div>
                      <div>
                        <h3 className="font-semibold">Tables in general</h3>
                        <p className="text-muted-foreground">
                          Not available here because we believe they emphasize
                          too much on time and not enough on quality.
                        </p>
                      </div>
                      <div>
                        <h3 className="font-semibold">Interval Training</h3>
                        <p className="text-muted-foreground">
                          For all your High Intensity Interval Training (HIIT)
                          needs. Currently in development. ETA unknown -
                          don&apos;t hold your breath for it!
                        </p>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
};
