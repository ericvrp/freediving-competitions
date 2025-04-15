"use client";

import { TrainingPhase, TrainingType } from "@/types/Training";
import { create } from "zustand";
import { persist } from "zustand/middleware";

// This file contains state that is homeless

type LocalStorageState = {
  trainingPhase: TrainingPhase;
  lastTrainingType: TrainingType;
  lastVisitedPageUrl: string | null; // Added state for last visited page URL
};

type LocalStorageActions = {
  setTrainingPhase: (trainingPhase: TrainingPhase) => void;
  setLastTrainingType: (trainingType: TrainingType) => void;
  setLastVisitedPageUrl: (url: string | null) => void; // Added action setter
};

export const useLocalStorage = create<
  LocalStorageState & LocalStorageActions
>()(
  persist(
    (set) => ({
      // state defaults
      trainingPhase: "base",
      lastTrainingType: "adaptive recovery",
      lastVisitedPageUrl: null, // Default value for the new state

      // actions
      setTrainingPhase: (trainingPhase: TrainingPhase) =>
        set({ trainingPhase }),

      setLastTrainingType: (lastTrainingType: TrainingType) =>
        set({ lastTrainingType }),

      setLastVisitedPageUrl: (
        url: string | null // Implementation for the new action
      ) => set({ lastVisitedPageUrl: url }),
    }),
    {
      name: "freedivingcompetitions-localstorage", // unique name for localStorage
    }
  )
);
