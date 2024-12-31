"use client";

import {
  Discipline,
  calculatePoints,
  useCalculator,
} from "@/hooks/use-calculator";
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
import { TableRow, TableCell } from "@/components/ui/table";
import { Trash2, ArrowUp, ArrowDown } from "lucide-react";
import { useState, KeyboardEvent } from "react";

interface CalculatorRowProps {
  id: string;
  isFirstRow: boolean;
  isLastRow: boolean;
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

export function CalculatorRow({
  id,
  isFirstRow,
  isLastRow,
}: CalculatorRowProps) {
  const {
    entries,
    selectedDisciplines,
    updateName,
    updatePerformance,
    deleteEntry,
    moveRowUp,
    moveRowDown,
  } = useCalculator();
  const entry = entries.find((e) => e.id === id);

  const [staInput, setStaInput] = useState(
    secondsToTime(entry?.performances.STA)
  );
  const [editingDiscipline, setEditingDiscipline] = useState<Discipline | null>(
    null
  );
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(entry?.name || "");

  if (!entry) return null;

  const filteredDisciplines = disciplines.filter((discipline) =>
    selectedDisciplines.includes(discipline)
  );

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

  const handleNameKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      updateName(id, nameInput);
      setEditingName(false);
    } else if (e.key === "Escape") {
      setNameInput(entry.name || "");
      setEditingName(false);
    }
  };

  const handleDisciplineKeyDown = (
    e: KeyboardEvent<HTMLInputElement>,
    discipline: Discipline
  ) => {
    if (e.key === "Enter") {
      if (discipline === "STA") {
        handleStaBlur();
      } else {
        const numValue =
          e.currentTarget.value === ""
            ? undefined
            : parseFloat(e.currentTarget.value);
        updatePerformance(id, discipline, numValue);
      }
      setEditingDiscipline(null);
    } else if (e.key === "Escape") {
      // Reset input to original value
      if (discipline === "STA") {
        setStaInput(secondsToTime(entry.performances.STA));
      }
      setEditingDiscipline(null);
    }
  };

  const totalPoints = Object.entries(entry.performances).reduce(
    (total, [discipline, value]) => {
      if (value === undefined || !selectedDisciplines.includes(discipline))
        return total;
      return total + calculatePoints(discipline as Discipline, value);
    },
    0
  );

  const totalPointsTop = Object.entries(entries[0].performances).reduce(
    (total, [discipline, value]) => {
      if (value === undefined || !selectedDisciplines.includes(discipline))
        return total;
      return total + calculatePoints(discipline as Discipline, value);
    },
    0
  );

  return (
    <TableRow>
      <TableCell className="cursor-pointer">
        <Tooltip>
          <TooltipTrigger asChild>
            {editingName ? (
              <Input
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onBlur={() => {
                  updateName(id, nameInput);
                  setEditingName(false);
                }}
                onKeyDown={handleNameKeyDown}
                placeholder="Name"
                autoFocus
              />
            ) : (
              <div
                onClick={() => {
                  setNameInput(entry.name || "");
                  setEditingName(true);
                }}
                className="p-2 hover:bg-accent truncate w-40"
              >
                {entry.name || "..."}
              </div>
            )}
          </TooltipTrigger>
          <TooltipContent>
            {editingName ? "Save name" : "Edit athlete name"}
          </TooltipContent>
        </Tooltip>
      </TableCell>
      {filteredDisciplines.map((discipline) => (
        <TableCell key={discipline}>
          <Tooltip>
            <TooltipTrigger asChild className="w-20 cursor-pointer text-right">
              {editingDiscipline === discipline ? (
                <Input
                  value={getInputValue(discipline)}
                  onChange={(e) =>
                    handlePerformanceChange(discipline, e.target.value)
                  }
                  onBlur={() => {
                    if (discipline === "STA") {
                      handleStaBlur();
                    }
                    setEditingDiscipline(null);
                  }}
                  onKeyDown={(e) => handleDisciplineKeyDown(e, discipline)}
                  placeholder={getPlaceholder(discipline)}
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
                  autoFocus
                />
              ) : (
                <div
                  onClick={() => setEditingDiscipline(discipline)}
                  className="p-2 hover:bg-accent"
                >
                  {getInputValue(discipline) || getPlaceholder(discipline)}
                </div>
              )}
            </TooltipTrigger>
            <TooltipContent>
              {editingDiscipline === discipline
                ? `Enter ${discipline} performance`
                : Number(entry.performances[discipline]) > 0
                ? `${calculatePoints(
                    discipline,
                    entry.performances[discipline]!
                  ).toFixed(1)} points`
                : `Edit ${discipline} performance`}
            </TooltipContent>
          </Tooltip>
        </TableCell>
      ))}
      <TableCell className="text-right font-medium">
        {totalPoints.toFixed(1)}
        {totalPoints > 0.0 && totalPoints !== totalPointsTop
          ? ` (${(totalPoints - totalPointsTop).toFixed(1)})`
          : ""}
      </TableCell>
      <TableCell className="pl-2 text-center flex items-center space-x-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              disabled={isFirstRow}
              onClick={() => moveRowUp(id)}
            >
              <ArrowUp className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {isFirstRow ? "Cannot move up" : "Move row up"}
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              disabled={isLastRow}
              onClick={() => moveRowDown(id)}
            >
              <ArrowDown className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {isLastRow ? "Cannot move down" : "Move row down"}
          </TooltipContent>
        </Tooltip>
        <AlertDialog>
          <Tooltip>
            <TooltipTrigger asChild>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="icon">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
            </TooltipTrigger>
            <TooltipContent>Delete performance entry</TooltipContent>
          </Tooltip>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Performance Entry</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete this performance entry for{" "}
                &quot;{entry.name}&quot;?
                <br />
                This action cannot be undone!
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
      </TableCell>
    </TableRow>
  );
}
