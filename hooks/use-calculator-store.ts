"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

// Points calculation constants based on AIDA rules
const POINTS = {
  STA: 0.2, // 1 second = 0.2 points
  DYN: 0.5, // 1 meter = 0.5 points
  DYNB: 0.5,
  DNF: 0.5,
  CWT: 1.0, // 1 meter = 1.0 points
  CWTB: 1.0,
  CNF: 1.0,
  FIM: 1.0,
} as const;

export type Discipline = keyof typeof POINTS;

export interface Entry {
  id: string;
  name: string;
  performances: Partial<Record<Discipline, number>>;
}

interface CalculatorState {
  entries: Entry[];
  addEntry: () => void;
  deleteEntry: (id: string) => void;
  updateName: (id: string, name: string) => void;
  updatePerformance: (
    id: string,
    discipline: Discipline,
    value: number | undefined
  ) => void;
}

export const useCalculatorStore = create<CalculatorState>()(
  persist(
    (set) => ({
      entries: [],
      addEntry: () =>
        set((state) => ({
          entries: [
            ...state.entries,
            {
              id: crypto.randomUUID(),
              name: "",
              performances: {},
            },
          ],
        })),
      deleteEntry: (id) =>
        set((state) => ({
          entries: state.entries.filter((entry) => entry.id !== id),
        })),
      updateName: (id, name) =>
        set((state) => ({
          entries: state.entries.map((entry) =>
            entry.id === id ? { ...entry, name } : entry
          ),
        })),
      updatePerformance: (id, discipline, value) =>
        set((state) => ({
          entries: state.entries.map((entry) =>
            entry.id === id
              ? {
                  ...entry,
                  performances: {
                    ...entry.performances,
                    [discipline]: value,
                  },
                }
              : entry
          ),
        })),
    }),
    {
      name: "freedivingcompetitions-calculator",
    }
  )
);

// Helper function to calculate points for a specific performance
export const calculatePoints = (
  discipline: Discipline,
  value: number
): number => {
  return value * POINTS[discipline];
};

// Helper function to calculate total points for an entry
export const calculateTotalPoints = (
  performances: Entry["performances"]
): number => {
  return Object.entries(performances).reduce((total, [discipline, value]) => {
    if (value === undefined) return total;
    return total + calculatePoints(discipline as Discipline, value);
  }, 0);
};
