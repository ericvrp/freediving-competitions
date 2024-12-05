"use client";

import { DaySchedule } from "@/types/DaySchedule";
import { TableCell, TableRow } from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { useDaySchedules } from "@/hooks/use-dayschedules";

interface DayScheduleRowProps {
  daySchedule: DaySchedule;
}

export const DayScheduleRow = ({ daySchedule }: DayScheduleRowProps) => {
  const { deleteDaySchedule } = useDaySchedules();

  const renderEventTimes = () => {
    return daySchedule.events.map((event) => {
      const timeDisplay =
        event.when.type === "absolute"
          ? event.when.time || "No specific time"
          : `Relative to event ${event.when.relativeToEvent} (${event.when.offsetMinutes} mins)`;

      return (
        <div key={event.id} className="text-sm text-muted-foreground">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>{event.name}</TooltipTrigger>
              <TooltipContent>
                <p>{timeDisplay}</p>
                {event.comments && <p className="text-xs">{event.comments}</p>}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      );
    });
  };

  return (
    <TableRow>
      <TableCell>{daySchedule.name}</TableCell>
      <TableCell>{daySchedule.events.length} Events</TableCell>
      <TableCell>{renderEventTimes()}</TableCell>
      <TableCell className="text-muted-foreground text-xs">
        {daySchedule.comments}
      </TableCell>
      <TableCell>
        <AlertDialog>
          <Tooltip>
            <TooltipTrigger asChild>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="icon" className="h-8 w-8">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
            </TooltipTrigger>
            <TooltipContent>Delete day schedule</TooltipContent>
          </Tooltip>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Day Schedule</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete the day schedule &quot;
                {daySchedule.name}&quot;? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deleteDaySchedule(daySchedule.id)}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </TableCell>
    </TableRow>
  );
};
