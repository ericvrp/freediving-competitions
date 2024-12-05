"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { supabaseKeyValueStorage } from "@/lib/supabase/zustand-keyvalue-storage";
import { DaySchedule } from "@/types/DaySchedule";

export type DaySchedulesState = {
  daySchedules: DaySchedule[];
};

export type DaySchedulesActions = {
  set: (newState: DaySchedulesState) => void;
  deleteDaySchedule: (id: string) => void;
};

export const useDaySchedules = create<
  DaySchedulesState & DaySchedulesActions
>()(
  persist(
    (set, get) => ({
      daySchedules: [],
      set: (newState: DaySchedulesState) => set(newState),
      deleteDaySchedule: (id: string) => {
        const currentSchedules = get().daySchedules;
        set({
          daySchedules: currentSchedules.filter(
            (schedule) => schedule.id !== id
          ),
        });
      },
    }),
    {
      name: "dayschedules",
      storage: supabaseKeyValueStorage,
    }
  )
);
