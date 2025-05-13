"use client";

import { TableRow, TableCell } from "@/components/ui/table";
import { cn } from "@/lib/utils";

interface CompetitionCountdownBreakRowProps {
  text: string;
  officialTopTimestamp: string; // To determine if the break is in the past for styling
  onEdit: () => void;
}

export function CompetitionCountdownBreakRow({
  text,
  officialTopTimestamp,
  onEdit,
}: CompetitionCountdownBreakRowProps) {
  const isPast = new Date() > new Date(officialTopTimestamp);

  return (
    <TableRow
      className={cn(
        isPast ? "text-muted-foreground opacity-70" : "",
        "cursor-pointer"
      )}
      onClick={onEdit}
    >
      <TableCell 
        colSpan={3} 
        className="text-center italic py-3"
      >
        {text}
      </TableCell>
    </TableRow>
  );
}
