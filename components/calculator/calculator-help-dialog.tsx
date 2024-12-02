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

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Points Calculator Help</DialogTitle>
          <DialogDescription>
            According to AIDA rules and regulations 4.1.22
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <section>
            <h3 className="font-semibold mb-2">Scoring Rules</h3>
            <ul className="list-disc list-inside text-muted-foreground space-y-1">
              <li>Static: 1 second = 0.2 points</li>
              <li>Distance: 1 meter = 0.5 points</li>
              <li>Depth: 1 meter = 1.0 points</li>
            </ul>
          </section>

          <section>
            <h3 className="font-semibold mb-2">How to Use</h3>
            <p className="text-muted-foreground">
              Enter your performance details in the calculator to automatically
              compute the total number of points based on AIDA rules.
            </p>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
