"use client";

import { TrainingPhase, TrainingType } from "@/types/Training";
import { ViewMode } from "@/types/ViewMode";
import { create } from "zustand";
import { persist } from "zustand/middleware";

// This file contains state that is homeless

type LocalStorageState = {
  trainingPhase: TrainingPhase;
  lastTrainingType: TrainingType;
  lastVisitedPageUrl: string | null;
  viewMode: ViewMode;
};

type LocalStorageActions = {
  setTrainingPhase: (trainingPhase: TrainingPhase) => void;
  setLastTrainingType: (trainingType: TrainingType) => void;
  setLastVisitedPageUrl: (url: string | null) => void;
  setViewMode: (viewMode: ViewMode) => void;
};

export const useLocalStorage = create<
  LocalStorageState & LocalStorageActions
>()(
  persist(
    (set) => ({
      // state defaults
      trainingPhase: "base",
      lastTrainingType: "adaptive recovery",
      lastVisitedPageUrl: null,
      viewMode: "Chart",

      // actions
      setTrainingPhase: (trainingPhase: TrainingPhase) =>
        set({ trainingPhase }),

      setLastTrainingType: (lastTrainingType: TrainingType) =>
        set({ lastTrainingType }),

      setLastVisitedPageUrl: (
        url: string | null // Implementation for the new action
      ) => set({ lastVisitedPageUrl: url }),

      setViewMode: (viewMode: ViewMode) => set({ viewMode }),
    }),
    {
      name: "freedivingcompetitions-localstorage", // unique name for localStorage
    }
  )
);
