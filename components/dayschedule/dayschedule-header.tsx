"use client";

import { DaySchedule } from "@/types/DaySchedule";
import { DayScheduleHelpDialog } from "@/components/dayschedule/dayschedule-help-dialog";
import { SelectGeneric } from "@/components/select-generic";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DayScheduleEditButton } from "@/components/dayschedule/dayschedule-edit-button";
import { DayScheduleDeleteButton } from "@/components/dayschedule/dayschedule-delete-button";
import { DayScheduleAddEventButton } from "./dayschedule-add-event-button";

interface DayScheduleHeaderProps {
  dayScheduleTemplates: {
    id: string;
    name: string;
  }[];
  daySchedules: {
    daySchedules: DaySchedule[];
    set: (value: { daySchedules: DaySchedule[] }) => void;
  };
  selectedDayscheduleIndex: number;
  setSelectedDayscheduleIndex: (index: number) => void;
}

export function DayScheduleHeader({
  dayScheduleTemplates,
  daySchedules,
  selectedDayscheduleIndex,
  setSelectedDayscheduleIndex,
}: DayScheduleHeaderProps) {
  const dayScheduleSelectables = daySchedules.daySchedules.map(
    (daySchedule) => ({
      id: daySchedule.id,
      name: daySchedule.name,
    })
  );

  return (
    <div className="flex flex-wrap gap-2">
      <DayScheduleHelpDialog />

      <SelectGeneric
        placeholder="Add a day schedule template"
        tooltip="Add a day schedule template"
        selectables={dayScheduleTemplates}
        className="bg-background"
        onSelect={(daySchedule) => {
          daySchedules.set({
            ...daySchedules,
            daySchedules: [
              ...daySchedules.daySchedules,
              { ...daySchedule, id: crypto.randomUUID() } as DaySchedule,
            ],
          });
          setSelectedDayscheduleIndex(daySchedules.daySchedules.length);
        }}
      />

      <SelectGeneric
        placeholder="Select day schedule"
        tooltip={
          dayScheduleSelectables.length === 0 ? "" : "Select day schedule"
        }
        defaultValue={dayScheduleSelectables[selectedDayscheduleIndex]?.id}
        selectables={dayScheduleSelectables}
        className="bg-background"
        disabled={dayScheduleSelectables.length === 0}
        onSelect={(daySchedule) => {
          const index = daySchedules.daySchedules.findIndex(
            (ds) => ds.id === daySchedule.id
          );
          setSelectedDayscheduleIndex(index);
        }}
      />

      <DayScheduleAddEventButton
        disabled={dayScheduleSelectables.length === 0}
        onAddEvent={() => {
          const newDaySchedules = { ...daySchedules };
          newDaySchedules.daySchedules[selectedDayscheduleIndex].events.push({
            id: crypto.randomUUID(),
            name: `Event ${
              newDaySchedules.daySchedules[selectedDayscheduleIndex].events
                .length + 1
            }`,
            comments: "",
            when: { type: "absolute" }, // time undefined
          });
          daySchedules.set(newDaySchedules);
          // console.log(
          //   JSON.stringify(
          //     newDaySchedules.daySchedules[selectedDayscheduleIndex].events,
          //     null,
          //     2
          //   )
          // );
        }}
      />

      <DayScheduleEditButton
        disabled={dayScheduleSelectables.length === 0}
        daySchedules={daySchedules}
        selectedDayscheduleIndex={selectedDayscheduleIndex}
        onEdit={(newName) => {
          const newDaySchedules = { ...daySchedules };
          newDaySchedules.daySchedules[selectedDayscheduleIndex].name = newName;
          daySchedules.set(newDaySchedules);
        }}
      />

      <DayScheduleDeleteButton
        disabled={dayScheduleSelectables.length === 0}
        daySchedules={daySchedules}
        selectedDayscheduleIndex={selectedDayscheduleIndex}
        onDelete={() => setSelectedDayscheduleIndex(0)}
      />
    </div>
  );
}
