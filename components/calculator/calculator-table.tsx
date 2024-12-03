"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useCalculatorStore } from "@/hooks/use-calculator-store";
import { CalculatorRow } from "@/components/calculator/calculator-row";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CalculatorHelpDialog } from "@/components/calculator/calculator-help-dialog";
import MultipleDisciplinesSelector from "@/components/MultipleDisciplinesSelector";

export function CalculatorTable() {
  const {
    entries,
    selectedDisciplines,
    setSelectedDisciplines,
    addEntry,
    isFirstRow,
    isLastRow,
  } = useCalculatorStore();

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <CalculatorHelpDialog />

        <Button onClick={addEntry}>Add Entry</Button>

        <MultipleDisciplinesSelector
          selectedDisciplines={selectedDisciplines}
          onSelectedDisciplinesChange={setSelectedDisciplines}
        />
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            {selectedDisciplines.includes("STA") && (
              <TableHead className="text-center">STA</TableHead>
            )}
            {selectedDisciplines.includes("DYN") && (
              <TableHead className="text-center">DYN</TableHead>
            )}
            {selectedDisciplines.includes("DYNB") && (
              <TableHead className="text-center">DYNB</TableHead>
            )}
            {selectedDisciplines.includes("DNF") && (
              <TableHead className="text-center">DNF</TableHead>
            )}
            {selectedDisciplines.includes("FIM") && (
              <TableHead className="text-center">FIM</TableHead>
            )}
            {selectedDisciplines.includes("CWT") && (
              <TableHead className="text-center">CWT</TableHead>
            )}
            {selectedDisciplines.includes("CWTB") && (
              <TableHead className="text-center">CWTB</TableHead>
            )}
            {selectedDisciplines.includes("CNF") && (
              <TableHead className="text-center">CNF</TableHead>
            )}

            <TableHead className="text-center">Points</TableHead>
            <TableHead className="text-center">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entries.map((entry) => (
            <CalculatorRow
              key={entry.id}
              id={entry.id}
              isFirstRow={isFirstRow(entry.id)}
              isLastRow={isLastRow(entry.id)}
            />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
