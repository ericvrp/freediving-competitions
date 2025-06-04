"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DaySchedule } from "@/types/DaySchedule";

interface DayScheduleDeleteButtonProps {
  disabled: boolean;
  daySchedules: {
    daySchedules: DaySchedule[];
    set: (value: { daySchedules: DaySchedule[] }) => void;
  };
  selectedDayscheduleIndex: number;
  onDelete: () => void;
}

export function DayScheduleDeleteButton({
  disabled,
  daySchedules,
  selectedDayscheduleIndex,
  onDelete,
}: DayScheduleDeleteButtonProps) {
  return (
    <AlertDialog>
      <Tooltip>
        <TooltipTrigger asChild>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" size="icon" disabled={disabled}>
              <Trash2 />
            </Button>
          </AlertDialogTrigger>
        </TooltipTrigger>
        <TooltipContent>Delete day schedule</TooltipContent>
      </Tooltip>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Day Schedule</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete this day schedule?
            <br />
            This action cannot be undone!
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => {
              daySchedules.set({
                ...daySchedules,
                daySchedules: daySchedules.daySchedules.filter(
                  (_, index) => index !== selectedDayscheduleIndex
                ),
              });
              onDelete();
            }}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
