"use client";

import { useDaySchedules } from "@/hooks/use-dayschedules";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DayScheduleRow } from "./dayschedule-row";

export const DayScheduleTable = () => {
  const { daySchedules } = useDaySchedules();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Events</TableHead>
          <TableHead>Event Details</TableHead>
          <TableHead>Comments</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {daySchedules.map((daySchedule) => (
          <DayScheduleRow key={daySchedule.id} daySchedule={daySchedule} />
        ))}
      </TableBody>
    </Table>
  );
};
