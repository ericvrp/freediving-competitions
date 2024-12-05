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
};

export const useDaySchedules = create<
  DaySchedulesState & DaySchedulesActions
>()(
  persist(
    (set) => ({
      daySchedules: [],
      set: (newState: DaySchedulesState) => set(newState),
    }),
    {
      name: "dayschedules",
      storage: supabaseKeyValueStorage,
    }
  )
);
