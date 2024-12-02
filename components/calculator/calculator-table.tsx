"use client";

import { Button } from "@/components/ui/button";
import { useCalculatorStore } from "@/hooks/use-calculator-store";
import { CalculatorRow } from "./calculator-row";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CalculatorHelpDialog } from "./calculator-help-dialog";

export function CalculatorTable() {
  const { entries, addEntry, isFirstRow, isLastRow } = useCalculatorStore();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <CalculatorHelpDialog />

        <Button onClick={addEntry}>Add Entry</Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead className="text-center">STA</TableHead>
              <TableHead className="text-center">DYN</TableHead>
              <TableHead className="text-center">DYNB</TableHead>
              <TableHead className="text-center">DNF</TableHead>
              <TableHead className="text-center">FIM</TableHead>
              <TableHead className="text-center">CWT</TableHead>
              <TableHead className="text-center">CWTB</TableHead>
              <TableHead className="-text-center">CNF</TableHead>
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
    </div>
  );
}
