"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { SquarePen, Trash2 } from "lucide-react";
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

import { useAuth } from "@/hooks/use-auth";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { DayScheduleHelpDialog } from "@/components/dayschedule/dayschedule-help-dialog";
import { useDayScheduleTemplates } from "@/hooks/use-dayschedule-templates";
import { Selectable, SelectGeneric } from "@/components/select-generic";
import { useDaySchedules } from "@/hooks/use-dayschedules";
import { DaySchedule } from "@/types/DaySchedule";
import { SECOND } from "@/lib/constants";
import Delay from "@/components/delay";
import { DayScheduleFlow } from "@/components/dayschedule/dayschedule-flow";
import { Button } from "@/components/ui/button";

//
export default function DaySchedulePage() {
  const router = useRouter();
  const pathname = usePathname();
  const { setLastVisitedPageUrl } = useLocalStorage(); // Get the setter function
  const { user, userStateFetched } = useAuth();
  const { dayScheduleTemplates } = useDayScheduleTemplates();
  const daySchedules = useDaySchedules();
  const [selectedDayscheduleIndex, setSelectedDayscheduleIndex] = useState(0);

  useEffect(() => {
    // Set the last visited page URL when the component mounts
    setLastVisitedPageUrl(pathname);
  }, [pathname, setLastVisitedPageUrl]); // Dependencies

  if (!userStateFetched) return null;

  if (!user) {
    router.push(`/auth/login?redirect=${pathname}`);
    return null;
  }

  const dayScheduleSelectables: Selectable[] = daySchedules.daySchedules.map(
    (daySchedule) => ({
      id: daySchedule.id,
      name: daySchedule.name,
    })
  );

  const DayScheduleHeader = () => {
    return (
      <div className="flex items-center gap-2">
        <DayScheduleHelpDialog />

        <SelectGeneric
          placeholder="＋"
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

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              disabled={dayScheduleSelectables.length === 0}
              onClick={() => {
                const schedule =
                  daySchedules.daySchedules[selectedDayscheduleIndex];
                const newName = prompt("Day schedule name", schedule.name);
                if (!newName || newName === schedule.name) return;
                // console.log("newName:", newName);
                const newDaySchedules = { ...daySchedules };
                newDaySchedules.daySchedules[selectedDayscheduleIndex].name =
                  newName;
                daySchedules.set(newDaySchedules);
              }}
            >
              <SquarePen />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Edit day schedule</TooltipContent>
        </Tooltip>

        <AlertDialog>
          <Tooltip>
            <TooltipTrigger asChild>
              <AlertDialogTrigger asChild>
                <Button
                  variant="destructive"
                  size="icon"
                  disabled={dayScheduleSelectables.length === 0}
                >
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
                  // Reset to first item if available
                  setSelectedDayscheduleIndex(0);
                }}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    );
  };

  if (daySchedules.daySchedules.length <= 0) {
    return (
      <>
        <DayScheduleHeader />

        <Delay ms={SECOND / 10}>
          <div className="min-h-[80vh] flex items-center justify-center font-bold text-xl">
            Plan your comp-day and get everywhere in time.
            <br />
            Use the &apos;＋&apos; button above to create a new day schedule.
          </div>
        </Delay>
      </>
    );
  }

  return (
    <>
      <div className="absolute top-12 left-4 -bottom-4 -right-4">
        <DayScheduleFlow
          daySchedule={daySchedules.daySchedules[selectedDayscheduleIndex]}
        >
          <div className="absolute top-4 left-4 z-10">
            <DayScheduleHeader />
          </div>
        </DayScheduleFlow>
      </div>
    </>
  );
}
