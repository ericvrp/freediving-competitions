"use client";

import { SquarePen } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DaySchedule } from "@/types/DaySchedule";
import { useDaySchedules } from "@/hooks/use-dayschedules";

interface DayScheduleEditButtonProps {
  disabled: boolean;
  daySchedules: {
    daySchedules: DaySchedule[];
    set: (value: { daySchedules: DaySchedule[] }) => void;
  };
  selectedDayscheduleIndex: number;
  onEdit: (newName: string) => void;
}

export function DayScheduleEditButton({
  disabled,
  daySchedules,
  selectedDayscheduleIndex,
  onEdit,
}: DayScheduleEditButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          disabled={disabled}
          onClick={() => {
            const schedule =
              daySchedules.daySchedules[selectedDayscheduleIndex];
            const newName = prompt("Day schedule name", schedule.name);
            if (!newName || newName === schedule.name) return;
            onEdit(newName);
          }}
        >
          <SquarePen />
        </Button>
      </TooltipTrigger>
      <TooltipContent>Edit day schedule name</TooltipContent>
    </Tooltip>
  );
}
