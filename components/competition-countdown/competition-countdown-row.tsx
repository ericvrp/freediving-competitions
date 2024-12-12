"use client";

import { TableRow, TableCell } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { OfficialTop } from "@/types/OfficialTop";
import { toast } from "sonner";

interface CompetitionCountdownRowProps {
  top: OfficialTop;
  index: number;
  isBreak: boolean;
  firstActive: {
    index: number;
  };
}

export function CompetitionCountdownRow({
  top,
  index,
  isBreak,
  firstActive,
}: CompetitionCountdownRowProps) {
  const isActive = new Date() <= new Date(top.timestamp);
  let isFirstActive = false;
  if (isActive && index <= firstActive.index) {
    firstActive.index = index;
    isFirstActive = true;
  }

  const breakRow = (
    <TableRow
      key={`break-${index}`}
      className={cn(new Date() > new Date(top.timestamp) ? "text-muted" : "")}
    >
      <TableCell colSpan={2} className="text-center">
        Break
      </TableCell>
    </TableRow>
  );

  const regularRow = (
    <TableRow
      key={index}
      className={cn(
        !isActive ? "text-muted" : "",
        isFirstActive
          ? "--font-extrabold --text-xl bg-green-300 dark:bg-green-700"
          : ""
      )}
    >
      <TableCell>{top.name}</TableCell>
      <TableCell>{new Date(top.timestamp).toLocaleString()}</TableCell>
    </TableRow>
  );

  return isBreak ? [breakRow, regularRow] : regularRow;
}
