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
import { CompetitionCountdownRowDetailsDialog } from "./competition-countdown-row-details-dialog";
import { useState } from "react";
import { MINUTE } from "@/lib/constants";

//
const BREAK_DETECTION_MINUTES = 4; // note: 5 minute interval will be detected. Time between starts can increase up to 4 minutes, after that they will be considered breaks.

const PAST_OFFICIALTOPS_MINUTES = 10; // items that started longer ago then this will not be shown

//
export function CompetitionCountdownTable() {
  const { officialTops, hidePastOfficialTops, showOfficialTopOffsets } =
    useCompetitionCountdown();
  const _ = useTimeInSeconds(); // this updates once per second and makes this table reactive for row coloring and hiliting
  const [selectedTopIndex, setSelectedTopIndex] = useState<number | null>(null);
  const [isRowDetailsDialogOpen, setIsRowDetailsDialogOpen] = useState(false);

  const isBreak = (index: number) => {
    return (
      index >= 2 &&
      new Date(officialTops[index].timestamp).getTime() -
        new Date(officialTops[index - 1].timestamp).getTime() >
        new Date(officialTops[index - 1].timestamp).getTime() -
          new Date(officialTops[index - 2].timestamp).getTime() +
          BREAK_DETECTION_MINUTES * MINUTE
    );
  };

  const firstActive = { index: 1000000 }; // an object so we call by reference

  return (
    <>
      <div className="max-w-3xl mx-auto">
        <Table className="table-fixed w-full">
          <TableHeader>
            <TableRow>
              <TableHead className="w-64">Official Top</TableHead>
              <TableHead className="w-20">Zone</TableHead>{" "}
              {/* Added Zone header */}
              <TableHead>Athlete</TableHead>
              {/* <TableHead>To OT</TableHead> */}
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
                return (
                  <CompetitionCountdownRow
                    key={index}
                    top={top}
                    index={index}
                    isBreak={isBreak(index)}
                    firstActive={firstActive}
                    showOfficialTopOffsets={showOfficialTopOffsets}
                    onRowClick={() => {
                      setSelectedTopIndex(index);
                      setIsRowDetailsDialogOpen(true);
                    }}
                  />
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
    </>
  );
}
