"use client";

import { TableRow, TableCell } from "@/components/ui/table";
import {
  officialTopString,
  officialTopWithOffsetString,
} from "@/lib/freediving";
import { cn } from "@/lib/utils";
import { OfficialTop } from "@/types/OfficialTop";

interface CompetitionCountdownRowProps {
  top: OfficialTop;
  index: number;
  isBreak: boolean;
  firstActive: {
    index: number;
  };
  showOfficialTopOffsets: boolean;
  onRowClick: (top: OfficialTop) => void;
}

export function CompetitionCountdownRow({
  top,
  index,
  isBreak,
  firstActive,
  showOfficialTopOffsets,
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
      className={cn(
        new Date() > new Date(top.timestamp) ? "text-muted-foreground" : ""
      )}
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
        !isActive ? "text-muted-foreground" : "",
        isFirstActive ? "bg-green-300 dark:bg-green-700" : "",
        "cursor-pointer"
      )}
      onClick={handleRowClick}
    >
      <TableCell>{index + 1}</TableCell>
      <TableCell>{top.name}</TableCell>
      <TableCell>
        {showOfficialTopOffsets
          ? officialTopWithOffsetString(top)
          : officialTopString(top.timestamp)}
      </TableCell>
      {/* <TableCell>{timeToOfficialTop(top.timestamp)}</TableCell> */}
    </TableRow>
  );

  return isBreak ? [breakRow, regularRow] : regularRow;
}
