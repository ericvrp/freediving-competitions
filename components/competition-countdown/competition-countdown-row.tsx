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
  firstActive: {
    index: number;
    timestamp?: string;
  };
  showOfficialTopOffsets: boolean;
  onRowClick: (top: OfficialTop) => void;
}

export function CompetitionCountdownRow({
  top,
  index,
  firstActive,
  showOfficialTopOffsets,
  onRowClick,
}: CompetitionCountdownRowProps) {
  const now = new Date();
  const timestamp = new Date(top.timestamp);
  const isActive = now <= timestamp;

  // If this is the first active start we've found, store its timestamp
  if (isActive && firstActive.index === -1) {
    firstActive.index = index;
    firstActive.timestamp = top.timestamp;
  }
  // If we've found an earlier active start, update
  else if (isActive && index < firstActive.index) {
    firstActive.index = index;
    firstActive.timestamp = top.timestamp;
  }

  // A start is considered "first active" if it's active and shares the same
  // timestamp as the earliest active start we found
  const isFirstActive = isActive && top.timestamp === firstActive.timestamp;

  const handleRowClick = () => {
    onRowClick(top);
  };

  return (
    <TableRow
      key={`${top.timestamp}-${top.zone}-${index}`}
      data-timestamp={top.timestamp} // Add timestamp as data attribute for reference
      className={cn(
        !isActive ? "text-muted-foreground" : "",
        isFirstActive ? "bg-green-300 dark:bg-green-700" : "",
        "cursor-pointer"
      )}
      onClick={handleRowClick}
    >
      <TableCell className="w-64 truncate">
        {showOfficialTopOffsets
          ? officialTopWithOffsetString(top)
          : officialTopString(top.timestamp)}
      </TableCell>
      <TableCell className="w-20">{top.zone}</TableCell> {/* Added Zone cell */}
      <TableCell>{top.name}</TableCell>
      {/* <TableCell>{timeToOfficialTop(top.timestamp, new Date())}</TableCell> */}
    </TableRow>
  );
}
