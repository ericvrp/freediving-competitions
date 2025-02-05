import { TrainingType } from "@/types/Training";

export type TrainingTypeConfig = {
  type: TrainingType;
  path: string;
  title: string;
  disabled: boolean;
};

export const TRAINING_TYPES: TrainingTypeConfig[] = [
  {
    type: "adaptive recovery",
    path: "/training/adaptive-recovery",
    title: "Adaptive Recovery",
    disabled: false,
  },
  {
    type: "minimal recovery",
    path: "/training/minimal-recovery",
    title: "Minimal Recovery",
    disabled: false,
  },
  {
    type: "manual",
    path: "/training",
    title: "Manual Session",
    disabled: false,
  },
];
