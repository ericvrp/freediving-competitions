"use client";

import { CalculatorTable } from "@/components/calculator/calculator-table";

export default function CalculatorPage() {
  return (
    <div className="container py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Points Calculator</h1>
        <p className="text-muted-foreground mt-2">
          Calculate points for freediving performances based on AIDA rules:
        </p>
        <ul className="list-disc list-inside text-muted-foreground ml-4 mt-2">
          <li>Static apnea (STA): 1 second = 0.2 points</li>
          <li>Dynamic apnea (DYN/DYNB/DNF): 1 meter = 0.5 points</li>
          <li>Depth apnea (CWT/CWTB/CNF/FIM): 1 meter = 1.0 points</li>
        </ul>
      </div>
      <CalculatorTable />
    </div>
  );
}
