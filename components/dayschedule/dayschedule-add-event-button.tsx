"use client";

import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface DayScheduleAddEventButtonProps {
  disabled?: boolean;
  onAddEvent: () => void;
}

export function DayScheduleAddEventButton({
  disabled,
  onAddEvent,
}: DayScheduleAddEventButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          disabled={disabled}
          onClick={onAddEvent}
        >
          <Plus />
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        <p>Add event</p>
      </TooltipContent>
    </Tooltip>
  );
}
