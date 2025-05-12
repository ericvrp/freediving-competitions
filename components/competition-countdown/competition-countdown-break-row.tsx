"use client";

import { TableRow, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { PencilIcon } from "lucide-react";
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
        "bg-gray-100 dark:bg-gray-800"
      )}
    >
      <TableCell colSpan={2} className="text-center italic py-3">
        {text}
      </TableCell>
      <TableCell className="text-right py-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={onEdit}
          aria-label="Edit break text"
        >
          <PencilIcon className="h-4 w-4" />
        </Button>
      </TableCell>
    </TableRow>
  );
}
