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
            Quality+Quantity+Category = Progress
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <section>
            <h3 className="font-semibold mb-2">Quality</h3>
            <div className="text-muted-foreground">
              Increases with breathholds close to your max within a session
            </div>
          </section>
          <section>
            <h3 className="font-semibold mb-2">Quantity</h3>
            <div className="text-muted-foreground">
              Increases with total breathhold duration
              {/* , number of sessions and training duration  */}
            </div>
          </section>
          <section>
            <h3 className="font-semibold mb-2">Categories</h3>
            <div className="text-muted-foreground">
              Increases with number of categories
            </div>
          </section>
          <section>Training phases </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
