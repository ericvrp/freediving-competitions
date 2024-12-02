"use client";

import {
  Discipline,
  calculatePoints,
  useCalculatorStore,
} from "@/hooks/use-calculator-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { TrashIcon } from "@radix-ui/react-icons";
import { useState } from "react";

interface CalculatorRowProps {
  id: string;
}

const disciplines: Discipline[] = [
  "STA",

  "DYN",
  "DYNB",
  "DNF",

  "FIM",

  "CWT",
  "CWTB",
  "CNF",
];

// Convert m:ss format to seconds
const timeToSeconds = (timeStr: string): number | undefined => {
  if (!timeStr) return undefined;
  const match = timeStr.match(/^(\d+):([0-5]\d)$/);
  if (!match) return undefined;
  const [, minutes, seconds] = match;
  return parseInt(minutes) * 60 + parseInt(seconds);
};

// Convert seconds to m:ss format
const secondsToTime = (seconds: number | undefined): string => {
  if (seconds === undefined) return "";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};

export function CalculatorRow({ id }: CalculatorRowProps) {
  const entry = useCalculatorStore((state) =>
    state.entries.find((e) => e.id === id)
  );
  const { updateName, updatePerformance, deleteEntry } = useCalculatorStore();
  const [staInput, setStaInput] = useState(
    secondsToTime(entry?.performances.STA)
  );
  const [editingDiscipline, setEditingDiscipline] = useState<Discipline | null>(
    null
  );

  if (!entry) return null;

  const handleStaBlur = () => {
    const seconds = timeToSeconds(staInput);
    if (seconds !== undefined) {
      updatePerformance(id, "STA", seconds);
    } else {
      setStaInput(secondsToTime(entry.performances.STA));
    }
  };

  const handleStaChange = (value: string) => {
    // Allow empty input or partial input while typing
    if (value === "" || value.match(/^\d*:?\d*$/)) {
      setStaInput(value);
    }
  };

  const handlePerformanceChange = (discipline: Discipline, value: string) => {
    if (discipline === "STA") {
      handleStaChange(value);
    } else {
      const numValue = value === "" ? undefined : parseFloat(value);
      if (numValue !== undefined && isNaN(numValue)) return;
      updatePerformance(id, discipline, numValue);
    }
  };

  const getInputValue = (discipline: Discipline): string => {
    if (discipline === "STA") return staInput;
    const value = entry.performances[discipline];
    if (value === undefined) return "";
    return editingDiscipline === discipline ? value.toString() : `${value} m`;
  };

  const getPlaceholder = (discipline: Discipline): string => {
    return discipline === "STA" ? "0:00" : "0 m";
  };

  const totalPoints = Object.entries(entry.performances).reduce(
    (total, [discipline, value]) => {
      if (value === undefined) return total;
      return total + calculatePoints(discipline as Discipline, value);
    },
    0
  );

  return (
    <tr>
      <td>
        <Input
          value={entry.name}
          onChange={(e) => updateName(id, e.target.value)}
          placeholder="Name"
          className="w-full cursor-pointer"
        />
      </td>
      {disciplines.map((discipline) => (
        <td key={discipline}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Input
                value={getInputValue(discipline)}
                onChange={(e) =>
                  handlePerformanceChange(discipline, e.target.value)
                }
                onFocus={() =>
                  discipline !== "STA" && setEditingDiscipline(discipline)
                }
                onBlur={() => {
                  if (discipline === "STA") {
                    handleStaBlur();
                  }
                  setEditingDiscipline(null);
                }}
                placeholder={getPlaceholder(discipline)}
                className="w-20 cursor-pointer"
                type={
                  discipline === "STA"
                    ? "text"
                    : editingDiscipline === discipline
                    ? "number"
                    : "text"
                }
                min={discipline !== "STA" ? 0 : undefined}
                max={discipline !== "STA" ? 300 : undefined}
                step={discipline !== "STA" ? 1 : undefined}
              />
            </TooltipTrigger>
            {entry.performances[discipline] && (
              <TooltipContent>
                {calculatePoints(
                  discipline,
                  entry.performances[discipline]!
                ).toFixed(1)}{" "}
                points
              </TooltipContent>
            )}
          </Tooltip>
        </td>
      ))}
      <td className="text-right font-medium">{totalPoints.toFixed(1)}</td>
      <td className="pl-2">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" size="icon">
              <TrashIcon className="h-4 w-4" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Performance Entry</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete this performance entry for{" "}
                &quot;{entry.name}&quot;? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deleteEntry(id)}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </td>
    </tr>
  );
}
