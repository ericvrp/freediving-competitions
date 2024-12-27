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

      <DialogContent className="max-w-screen-lg max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Training Status Help</DialogTitle>
          <DialogDescription>
            Quality+Quantity+Variance = Progress
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <section>
            <h3 className="font-semibold mb-2">Quality</h3>
            <div className="text-muted-foreground">
              Increases the closer your breathholds are to your max within a
              session
            </div>
          </section>
          <section>
            <h3 className="font-semibold mb-2">Quantity</h3>
            <div className="text-muted-foreground">
              Increases with number of sessions, training duration and
              breathhold durations
            </div>
          </section>
          <section>
            <h3 className="font-semibold mb-2">Variance</h3>
            <div className="text-muted-foreground">
              Increases with number of session types
            </div>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
