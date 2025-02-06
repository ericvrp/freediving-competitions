"use client";

import { useState } from "react";
import { CircleHelp } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function TrainingStatusHelpDialog() {
  const [isHelpDialogOpen, setIsHelpDialogOpen] = useState(false);

  return (
    <Dialog open={isHelpDialogOpen} onOpenChange={setIsHelpDialogOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setIsHelpDialogOpen(true)}
            >
              <CircleHelp className="h-4 w-4" />
            </Button>
          </DialogTrigger>
        </TooltipTrigger>
        <TooltipContent>Help about Training Status</TooltipContent>
      </Tooltip>

      <DialogContent
        onPointerDownOutside={(e) => {
          e.preventDefault();
        }}
        className="max-w-screen-lg max-h-[80vh] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle>Training Status Help</DialogTitle>
          <DialogDescription>
            Quality+Quantity+Category = Progress
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <h3 className="font-bold mb-2">Phases</h3>
          <div className="px-8 space-y-2">
            <section>
              <h3 className="font-semibold">Base/Foundation Phase</h3>
              <div className="text-muted-foreground">
                Focus on building aerobic capacity and general strength. Higher
                volume, lower intensity workouts. Emphasis on proper form and
                technique development.
              </div>
            </section>
            <section>
              <h3 className="font-semibold">Build Phase</h3>
              <div className="text-muted-foreground">
                Increasing workout intensity while maintaining volume.
                Introduction of sport-specific training. More complex movement
                patterns and exercises.
              </div>
            </section>
            <section>
              <h3 className="font-semibold">Peak/Specialization Phase</h3>
              <div className="text-muted-foreground">
                Highest intensity training. Reduced volume to prevent fatigue.
                Sport-specific skill refinement. Competition preparation.
              </div>
            </section>
            <section>
              <h3 className="font-semibold">Competition Phase</h3>
              <div className="text-muted-foreground">
                Maintenance of peak fitness. Focus on race/game strategy.
                Tapering before key events. Recovery between competitions.
              </div>
            </section>
            <section>
              <h3 className="font-semibold">Tapering Phase</h3>
              <div className="text-muted-foreground">
                Maintain high quality (intense) training. Reduce training
                volume. Focus on race/game strategy categories.
              </div>
            </section>
            <section>
              <h3 className="font-semibold">Recovery/Transition Phase</h3>
              <div className="text-muted-foreground">
                Active rest and light training. Mental refreshment. Injury
                rehabilitation if needed. Planning for next season.
              </div>
            </section>
          </div>
          <h3 className="font-bold mb-2">Indicators</h3>
          <div className="px-8 space-y-2">
            <section>
              <h3 className="font-semibold">Quality</h3>
              <div className="text-muted-foreground">
                Increases with breathholds close to your max within a session
              </div>
            </section>
            <section>
              <h3 className="font-semibold">Quantity</h3>
              <div className="text-muted-foreground">
                Increases with total breathhold duration
                {/* , number of sessions and training duration  */}
              </div>
            </section>
            <section>
              <h3 className="font-semibold">Categories</h3>
              <div className="text-muted-foreground">
                Increases with number of categories
              </div>
            </section>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
