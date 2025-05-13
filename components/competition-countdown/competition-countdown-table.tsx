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
import { CompetitionCountdownBreakRow } from "./competition-countdown-break-row"; // Import new component
import { CompetitionCountdownRowDetailsDialog } from "./competition-countdown-row-details-dialog";
import { EditBreakTextDialog } from "./edit-break-text-dialog"; // Import the new dialog
import React, { useState } from "react"; // Import React for Fragment
import { MINUTE } from "@/lib/constants";

const PAST_OFFICIALTOPS_MINUTES = 10; // items that started longer ago then this will not be shown
const BREAK_DETECTION_MINUTES = 10; // Threshold for dynamic break detection

export function CompetitionCountdownTable() {
  const {
    officialTops,
    hidePastOfficialTops,
    showOfficialTopOffsets,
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

  const isBreakAfter = (idx: number): boolean => {
    // Need at least 3 items to compare two intervals:
    // officialTops[idx-1] --(interval A)-- officialTops[idx] --(interval B)-- officialTops[idx+1]
    // A break is after officialTops[idx] if interval B is much larger than interval A.
    if (idx < 1 || idx >= officialTops.length - 1) {
      return false; // Not enough elements for this relative comparison
    }

    const prevTopTime = new Date(officialTops[idx - 1].timestamp).getTime();
    const currentTopTime = new Date(officialTops[idx].timestamp).getTime();
    const nextTopTime = new Date(officialTops[idx + 1].timestamp).getTime();

    const normalIntervalMs = currentTopTime - prevTopTime;
    const currentGapMs = nextTopTime - currentTopTime;

    // A break is detected if the current gap is larger than the previous "normal" interval
    // by more than BREAK_DETECTION_MINUTES
    return currentGapMs > normalIntervalMs + BREAK_DETECTION_MINUTES * MINUTE;
  };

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
              if (
                !hidePastOfficialTops ||
                new Date(top.timestamp).getTime() +
                  PAST_OFFICIALTOPS_MINUTES * MINUTE >
                  Date.now()
              ) {
                const showBreakAfterThisRow = isBreakAfter(index);
                return (
                  <React.Fragment key={`${top.timestamp}-${top.zone}-${index}`}>
                    <CompetitionCountdownRow
                      top={top}
                      index={index}
                      firstActive={firstActive}
                      showOfficialTopOffsets={showOfficialTopOffsets}
                      onRowClick={() => {
                        setSelectedTopIndex(index);
                        setIsRowDetailsDialogOpen(true);
                      }}
                    />
                    {showBreakAfterThisRow && (
                      <CompetitionCountdownBreakRow
                        text={top.followingBreakText || "Break"} // Use custom text or default "Break"
                        officialTopTimestamp={top.timestamp}
                        onEdit={() => handleEditBreak(index)} // To edit top.followingBreakText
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
