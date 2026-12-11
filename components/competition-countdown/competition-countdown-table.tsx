"use client";

import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
} from "@/components/ui/table";
import { useCompetitionCountdown } from "@/hooks/use-competition-countdown";
import useTimeInSeconds from "@/hooks/use-time-in-seconds";
import { CompetitionCountdownRow } from "./competition-countdown-row";
import { CompetitionCountdownBreakRow } from "./competition-countdown-break-row";
import { CompetitionCountdownRowDetailsDialog } from "./competition-countdown-row-details-dialog";
import { EditBreakTextDialog } from "./edit-break-text-dialog";
import React, { useState } from "react";
import { MINUTE } from "@/lib/constants";

const PAST_OFFICIALTOPS_MINUTES = 10; // items that started longer ago then this will not be shown
const BREAK_DETECTION_MINUTES = 10; // Threshold for dynamic break detection

export function CompetitionCountdownTable() {
  const {
    officialTops,
    hidePastOfficialTops,
    showOfficialTopOffsets,
    showBreaks,
    // updateFollowingBreakText, // Not needed directly here, dialog calls hook
  } = useCompetitionCountdown();
  const _ = useTimeInSeconds(); // this updates once per second and makes this table reactive for row coloring and hiliting
  const [selectedTopIndex, setSelectedTopIndex] = useState<number | null>(null);
  const [isRowDetailsDialogOpen, setIsRowDetailsDialogOpen] = useState(false);

  // State for EditBreakTextDialog
  const [editingBreakIndex, setEditingBreakIndex] = useState<number | null>(
    null
  );
  const [isEditBreakTextDialogOpen, setIsEditBreakTextDialogOpen] =
    useState(false);

  const firstActive = { index: 1000000 }; // an object so we call by reference

  const handleEditBreak = (index: number) => {
    setEditingBreakIndex(index);
    setIsEditBreakTextDialogOpen(true);
  };

  const breaksByIndex = new Map<number, { end: number; owner: number }>();
  let previousSlotTime: number | undefined;
  for (let first = 0; first < officialTops.length;) {
    const time = Date.parse(officialTops[first].timestamp);
    let next = first + 1;
    let markedIndex = officialTops[first].followingBreakText ? first : undefined;
    while (next < officialTops.length && Date.parse(officialTops[next].timestamp) === time) {
      if (officialTops[next].followingBreakText) markedIndex = next;
      next++;
    }
    if (next < officialTops.length) {
      const nextTime = Date.parse(officialTops[next].timestamp);
      const inferredBreak = previousSlotTime !== undefined &&
        nextTime - time > time - previousSlotTime + BREAK_DETECTION_MINUTES * MINUTE;
      if (markedIndex !== undefined || inferredBreak) {
        breaksByIndex.set(next - 1, { end: nextTime, owner: markedIndex ?? next - 1 });
      }
    }
    previousSlotTime = time;
    first = next;
  }

  return (
    <>
      <div className="max-w-3xl mx-auto">
        <Table className="table-fixed w-full">
          <TableHeader>
            <TableRow>
              <TableHead className="w-64">Official Top</TableHead>
              <TableHead className="w-20">Zone</TableHead>
              <TableHead>Athlete</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {officialTops.map((top, index) => {
              const now = Date.now();
              const showStart = !hidePastOfficialTops ||
                Date.parse(top.timestamp) + PAST_OFFICIALTOPS_MINUTES * MINUTE > now;
              const followingBreak = breaksByIndex.get(index);
              const showBreakAfterThisRow = (showBreaks ?? true) &&
                followingBreak !== undefined && (!hidePastOfficialTops || followingBreak.end > now);
              if (showStart || showBreakAfterThisRow) {
                return (
                  <React.Fragment key={`${top.timestamp}-${top.zone}-${index}`}>
                    {showStart && <CompetitionCountdownRow
                      top={top}
                      index={index}
                      firstActive={firstActive}
                      showOfficialTopOffsets={showOfficialTopOffsets}
                      onRowClick={() => {
                        setSelectedTopIndex(index);
                        setIsRowDetailsDialogOpen(true);
                      }}
                    />}
                    {showBreakAfterThisRow && (
                      <CompetitionCountdownBreakRow
                        text={officialTops[followingBreak.owner].followingBreakText || "Break"}
                        officialTopTimestamp={top.timestamp}
                        onEdit={() => handleEditBreak(followingBreak.owner)}
                      />
                    )}
                  </React.Fragment>
                );
              }
              return null;
            })}
          </TableBody>
        </Table>
      </div>

      {isRowDetailsDialogOpen && selectedTopIndex !== null && (
        <CompetitionCountdownRowDetailsDialog
          open={isRowDetailsDialogOpen}
          onOpenChange={setIsRowDetailsDialogOpen}
          currentOfficialTopIndex={selectedTopIndex}
        />
      )}

      {isEditBreakTextDialogOpen && editingBreakIndex !== null && (
        <EditBreakTextDialog
          open={isEditBreakTextDialogOpen}
          onOpenChange={setIsEditBreakTextDialogOpen}
          officialTopIndex={editingBreakIndex}
        />
      )}
    </>
  );
}
