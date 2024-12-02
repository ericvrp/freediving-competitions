"use client";

import { Button } from "@/components/ui/button";
import { useCalculatorStore } from "@/hooks/use-calculator-store";
import { CalculatorRow } from "./calculator-row";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CalculatorHelpDialog } from "@/components/calculator/calculator-help-dialog";

export function CalculatorTable() {
  const { entries, addEntry } = useCalculatorStore();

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
              <TableHead>STA</TableHead>
              <TableHead>DYN</TableHead>
              <TableHead>DYNB</TableHead>
              <TableHead>DNF</TableHead>
              <TableHead>FIM</TableHead>
              <TableHead>CWT</TableHead>
              <TableHead>CWTB</TableHead>
              <TableHead>CNF</TableHead>
              <TableHead className="text-right">Points</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {entries.map((entry) => (
              <CalculatorRow key={entry.id} id={entry.id} />
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
