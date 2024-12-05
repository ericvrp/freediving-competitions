"use client";

import { useRouter, usePathname } from "next/navigation";

import { useAuth } from "@/hooks/use-auth";
import { CompetitionDayPlannerHelpDialog } from "@/components/compday/compday-help-dialog";
import { WorkInProgress } from "@/components/work-in-progress";
import { useDayScheduleTemplatesStore } from "@/hooks/use-dayschedule-templates";

export default function SchedulePage() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, userStateFetched } = useAuth();
  const { dayScheduleTemplates } = useDayScheduleTemplatesStore();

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
        <div>
          {dayScheduleTemplates.length} day-schedule templates available
        </div>
      </div>

      {/* <pre>{JSON.stringify(dayScheduleTemplates, null, 2)}</pre> */}
    </div>
  );
}
