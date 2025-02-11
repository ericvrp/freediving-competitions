"use client";

import { Button } from "@/components/ui/button";
import { useCalculator } from "@/hooks/use-calculator";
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
import { PointsCalculator } from "@/components/calculator/points-calculator";
import Delay from "../delay";
import { SECOND } from "@/lib/constants";

//
export function CalculatorTable() {
  const {
    entries,
    selectedDisciplines,
    setSelectedDisciplines,
    addEntry,
    isFirstRow,
    isLastRow,
  } = useCalculator();

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <CalculatorHelpDialog />

        <Button onClick={addEntry}>Add Entry</Button>

        <MultipleDisciplinesSelector
          disabled={entries.length === 0}
          selectedDisciplines={selectedDisciplines}
          onSelectedDisciplinesChange={setSelectedDisciplines}
        />

        <PointsCalculator />
      </div>

      {entries.length > 0 ? (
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
      ) : (
        <Delay ms={SECOND / 10}>
          <div className="min-h-[80vh] flex items-center justify-center font-bold text-xl">
            Add entries to begin using this scratchpad for points calculation
            based on AIDA rules and regulations 4.1.22.
          </div>
        </Delay>
      )}
    </div>
  );
}
