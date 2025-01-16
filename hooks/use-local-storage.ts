"use client";

import { TrainingPhase } from "@/types/Training";
import { create } from "zustand";
import { persist } from "zustand/middleware";

// This file contains state that is homeless

type LocalStorageState = {
  showBreathingPhaseInTrainingDetails: boolean;
  trainingPhase: TrainingPhase;
};

type LocalStorageActions = {
  setShowBreathingPhaseInTrainingDetails: (
    showBreathingPhaseInTrainingDetails: boolean
  ) => void;
  setTrainingPhase: (trainingPhase: TrainingPhase) => void;
};

export const useLocalStorage = create<
  LocalStorageState & LocalStorageActions
>()(
  persist(
    (set) => ({
      // state defaults
      showBreathingPhaseInTrainingDetails: false,
      trainingPhase: "base",

      // actions
      setShowBreathingPhaseInTrainingDetails: (
        showBreathingPhaseInTrainingDetails: boolean
      ) => set({ showBreathingPhaseInTrainingDetails }),
      setTrainingPhase: (trainingPhase: TrainingPhase) =>
        set({ trainingPhase }),
    }),
    {
      name: "freedivingcompetitions-localstorage", // unique name for localStorage
    }
  )
);
