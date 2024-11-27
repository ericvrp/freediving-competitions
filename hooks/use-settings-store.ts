"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  DEFAULT_SETTINGS,
  SettingsState,
  SettingsStateWithActions,
} from "@/lib/default-settings";

export const useSettingsStore = create<SettingsStateWithActions>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      resetToDefaults: () => set(DEFAULT_SETTINGS),
      set: (newState: SettingsState) => set(newState),
    }),
    {
      name: "freedivingcompetitions-settings", // unique name for localStorage
    }
  )
);
