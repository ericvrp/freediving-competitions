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

export function CalculatorHelpDialog() {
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
        <TooltipContent>Help about Points Calculator</TooltipContent>
      </Tooltip>

      <DialogContent
        onPointerDownOutside={(e) => {
          e.preventDefault();
        }}
        className="max-w-screen-lg max-h-[80vh] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle>Points Calculator Help</DialogTitle>
          <DialogDescription>
            Points calculation based on AIDA rules and regulations 4.1.22
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <section>
            <h3 className="font-semibold mb-2">Scoring Rules</h3>
            <ul className="list-disc list-inside text-muted-foreground space-y-2">
              <li>
                <strong>Static Apnea (STA):</strong> 1 second = 0.2 points
                <p className="text-xs text-muted-foreground pl-4">
                  Maximum points for breath-hold time
                </p>
              </li>
              <li>
                <strong>Dynamic Disciplines (DYN, DYNB, DNF):</strong> 1 meter =
                0.5 points
                <p className="text-xs text-muted-foreground pl-4">
                  Horizontal distance swimming with or without fins
                </p>
              </li>
              <li>
                <strong>Constant Weight Disciplines (CWT, CWTB, CNF):</strong> 1
                meter = 1.0 points
                <p className="text-xs text-muted-foreground pl-4">
                  Vertical depth disciplines with different equipment
                </p>
              </li>
              <li>
                <strong>Free Immersion (FIM):</strong> 1 meter = 1.0 points
                <p className="text-xs text-muted-foreground pl-4">
                  Vertical depth discipline using only the rope
                </p>
              </li>
            </ul>
          </section>

          <section>
            <h3 className="font-semibold mb-2">How to Use</h3>
            <ol className="list-decimal list-inside text-muted-foreground space-y-1">
              <li>Click on any cell to edit performance details</li>
              <li>
                Enter time for Static Apnea in minutes:seconds format (e.g.,
                3:45)
              </li>
              <li>Enter distance or depth in meters for other disciplines</li>
              <li>
                Points are automatically calculated based on AIDA scoring rules
              </li>
            </ol>
          </section>

          <section>
            <h3 className="font-semibold mb-2">Notes</h3>
            <p className="text-xs text-muted-foreground">
              Points are calculated individually for each discipline. Total
              points represent the sum of points across all entered disciplines.
            </p>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
