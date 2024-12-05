"use client";

import { useRouter, usePathname } from "next/navigation";

import { useAuth } from "@/hooks/use-auth";
import { DayScheduleHelpDialog } from "@/components/dayschedule/dayschedule-help-dialog";
import { WorkInProgress } from "@/components/work-in-progress";
import { useDayScheduleTemplates } from "@/hooks/use-dayschedule-templates";
import { SelectGeneric } from "@/components/select-generic";
import { useDaySchedules } from "@/hooks/use-dayschedules";
import { DaySchedule } from "@/types/DaySchedule";
import { DayScheduleTable } from "@/components/dayschedule/dayschedule-table";

export default function DaySchedulePage() {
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
        <DayScheduleHelpDialog />

        <SelectGeneric
          placeholder="Add template"
          selectables={dayScheduleTemplates}
          onSelect={(daySchedule) =>
            daySchedules.set({
              ...daySchedules,
              daySchedules: [
                ...daySchedules.daySchedules,
                { ...daySchedule, id: crypto.randomUUID() } as DaySchedule,
              ],
            })
          }
        />
      </div>
      <DayScheduleTable />
    </div>
  );
}
