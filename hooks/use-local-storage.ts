"use client";

import { TrainingPhase, TrainingType } from "@/types/Training";
import { create } from "zustand";
import { persist } from "zustand/middleware";

// This file contains state that is homeless

type LocalStorageState = {
  trainingPhase: TrainingPhase;
  lastTrainingType: TrainingType;
};

type LocalStorageActions = {
  setTrainingPhase: (trainingPhase: TrainingPhase) => void;
  setLastTrainingType: (trainingType: TrainingType) => void;
};

export const useLocalStorage = create<
  LocalStorageState & LocalStorageActions
>()(
  persist(
    (set) => ({
      // state defaults
      trainingPhase: "base",
      lastTrainingType: "adaptive recovery",

      // actions
      setTrainingPhase: (trainingPhase: TrainingPhase) =>
        set({ trainingPhase }),

      setLastTrainingType: (lastTrainingType: TrainingType) =>
        set({ lastTrainingType }),
    }),
    {
      name: "freedivingcompetitions-localstorage", // unique name for localStorage
    }
  )
);
