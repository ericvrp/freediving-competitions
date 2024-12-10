"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

// This file contains state that is homeless

type LocalStorageState = {
  showBreathingPhaseInTrainingDetails: boolean;
};

type LocalStorageActions = {
  setShowBreathingPhaseInTrainingDetails: (
    showBreathingPhaseInTrainingDetails: boolean
  ) => void;
};

export const useLocalStorage = create<
  LocalStorageState & LocalStorageActions
>()(
  persist(
    (set) => ({
      // state defaults
      showBreathingPhaseInTrainingDetails: false,

      // actions
      setShowBreathingPhaseInTrainingDetails: (
        showBreathingPhaseInTrainingDetails: boolean
      ) => set({ showBreathingPhaseInTrainingDetails }),
    }),
    {
      name: "freedivingcompetitions-localstorage", // unique name for localStorage
    }
  )
);
