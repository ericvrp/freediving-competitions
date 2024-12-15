"use client";

import { TableRow, TableCell } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { OfficialTop } from "@/types/OfficialTop";
import { formatDistance, subDays } from "date-fns";

interface CompetitionCountdownRowProps {
  top: OfficialTop;
  index: number;
  isBreak: boolean;
  firstActive: {
    index: number;
  };
  onRowClick: (top: OfficialTop) => void;
}

export function CompetitionCountdownRow({
  top,
  index,
  isBreak,
  firstActive,
  onRowClick,
}: CompetitionCountdownRowProps) {
  const isActive = new Date() <= new Date(top.timestamp);
  let isFirstActive = false;
  if (isActive && index <= firstActive.index) {
    firstActive.index = index;
    isFirstActive = true;
  }

  const handleRowClick = () => {
    onRowClick(top);
  };

  const breakRow = (
    <TableRow
      key={`break-${index}`}
      className={cn(new Date() > new Date(top.timestamp) ? "text-muted" : "")}
    >
      <TableCell colSpan={3} className="text-center">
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
          : "",
        "cursor-pointer"
      )}
      onClick={handleRowClick}
    >
      <TableCell>{index + 1}</TableCell>
      <TableCell>{top.name}</TableCell>
      <TableCell>{new Date(top.timestamp).toLocaleString()}</TableCell>
      {/* <TableCell>{timeToOfficialTop(top.timestamp)}</TableCell> */}
    </TableRow>
  );

  return isBreak ? [breakRow, regularRow] : regularRow;
}
