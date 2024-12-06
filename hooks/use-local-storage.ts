"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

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
      showBreathingPhaseInTrainingDetails: false,
      setShowBreathingPhaseInTrainingDetails: (
        showBreathingPhaseInTrainingDetails: boolean
      ) => set({ showBreathingPhaseInTrainingDetails }),
    }),
    {
      name: "freedivingcompetitions-localstorage", // unique name for localStorage
    }
  )
);
