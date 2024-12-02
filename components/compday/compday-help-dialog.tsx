"use client";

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
import { CircleHelp } from "lucide-react";
import { useState } from "react";

export function CompetitionDayPlannerHelpDialog() {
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
        <TooltipContent>Help about Competition Day Planner</TooltipContent>
      </Tooltip>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Competition Day Planner</DialogTitle>
          <DialogDescription>
            Help you get everywhere in time for your competition.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <section>
            <h3 className="font-semibold mb-2">Notes</h3>
            <p className="text-xs text-muted-foreground">
              This is work in progress
            </p>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
