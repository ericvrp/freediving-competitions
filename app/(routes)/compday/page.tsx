"use client";

import { useRouter, usePathname } from "next/navigation";

import { useAuth } from "@/hooks/use-auth";
import { CompetitionDayPlannerHelpDialog } from "@/components/compday/compday-help-dialog";
import { WorkInProgress } from "@/components/work-in-progress";
import { useDayScheduleTemplates } from "@/hooks/use-dayschedule-templates";
import { SelectGeneric } from "@/components/select-generic";
import { useDaySchedules } from "@/hooks/use-dayschedules";
import { DaySchedule } from "@/types/DaySchedule";

export default function SchedulePage() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, userStateFetched } = useAuth();
  const { dayScheduleTemplates } = useDayScheduleTemplates();
  const daySchedules = useDaySchedules();

  if (!userStateFetched) return null;

  if (!user) {
    router.push(`/auth/login?redirect=${pathname}`);
    return null;
  }

  return (
    <div className="space-y-4">
      <WorkInProgress />

      <div className="flex items-center gap-2">
        <CompetitionDayPlannerHelpDialog />
        {/* <div>
          {dayScheduleTemplates.length} day-schedule templates available
        </div> */}
        <SelectGeneric
          placeholder="Add template"
          selectables={dayScheduleTemplates}
          onSelect={(daySchedule) =>
            daySchedules.set({
              ...daySchedules,
              daySchedules: [
                ...daySchedules.daySchedules,
                daySchedule as DaySchedule,
              ],
            })
          }
        />
      </div>

      <pre>
        {daySchedules.daySchedules.map((daySchedule) => (
          <div key={daySchedule.id}>{daySchedule.name}</div>
        ))}
      </pre>
      {/* <pre>{JSON.stringify(daySchedules.daySchedules, null, 2)}</pre> */}
      {/* <pre>{JSON.stringify(dayScheduleTemplates, null, 2)}</pre> */}
    </div>
  );
}
