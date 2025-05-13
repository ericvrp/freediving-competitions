"use client";

import { useState } from "react";
import { CalendarIcon, PlusCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { officialTopString } from "@/lib/freediving";
const MINIMUM_N_STARTS = 1;
const DEFAULT_N_STARTS = 20;
const MAXIMUM_N_STARTS = 100;

const MINIMUM_ZONES = 1;
const DEFAULT_ZONES = 1;
const MAXIMUM_ZONES = 10;

const MINIMUM_INTERVAL_MINUTES = 3;
const DEFAULT_INTERVAL_MINUTES = 7;

const MINIMUM_BREAK_AFTER_X_STARTS = 2;
const DEFAULT_BREAK_AFTER_X_STARTS = 10;

const MINIMUM_BREAK_MINUTES = 1;
const DEFAULT_BREAK_MINUTES = 15;

const DEFAULT_INCLUDE_BREAKS = false;

interface CompetitionCountdownAddStartsDialogPropsProps {
  onOpenChange: (isOpen: boolean) => void;
  onAddStarts: (
    firstOfficialTop: string,
    nStarts: number,
    intervalMinutes: number,
    breakAfterEveryXStarts: number,
    breakMinutes: number,
    includeBreaks: boolean,
    numZones: number
  ) => void;
  lastExistingStart?: string;
}

export function CompetitionCountdownAddStartsDialog({
  onOpenChange,
  onAddStarts,
  lastExistingStart,
}: CompetitionCountdownAddStartsDialogPropsProps) {
  const now = new Date();
  now.setSeconds(0);

  const hours = now.getHours().toString().padStart(2, "0");
  const minutes = now.getMinutes().toString().padStart(2, "0");
  const hhmm = `${hours}:${minutes}`;
  // console.log(hhmm);

  const [firstOfficialTopDate, setFirstOfficialTopDate] = useState<Date>(now);
  const [firstOfficialTopTime, setFirstOfficialTopTime] = useState(hhmm);
  const [nStarts, setNStarts] = useState(DEFAULT_N_STARTS.toString());
  const [numZones, setNumZones] = useState(DEFAULT_ZONES.toString());
  const [intervalMinutes, setIntervalMinutes] = useState(
    DEFAULT_INTERVAL_MINUTES.toString()
  );
  const [breakAfterEveryXStarts, setBreakAfterEveryXStarts] = useState(
    DEFAULT_BREAK_AFTER_X_STARTS.toString()
  );
  const [breakMinutes, setBreakMinutes] = useState(
    DEFAULT_BREAK_MINUTES.toString()
  );
  const [includeBreaks, setIncludeBreaks] = useState(DEFAULT_INCLUDE_BREAKS);

  const handleAddOfficialTop = async () => {
    if (!firstOfficialTopDate) return alert("No Official Top Date set");
    if (!firstOfficialTopTime) return alert("No Official Top Time set");

    const firstOfficialTop = firstOfficialTopDate.toISOString();

    // Check if the new first start is not later than the last existing start
    if (lastExistingStart && firstOfficialTop <= lastExistingStart) {
      const confirmed = window.confirm(
        "The first new start is not later than the last existing start. Are you sure you want to proceed?"
      );
      if (!confirmed) return;
    }

    onAddStarts(
      firstOfficialTop,
      Math.min(Number(nStarts), MAXIMUM_N_STARTS),
      Number(intervalMinutes),
      Number(breakAfterEveryXStarts),
      Number(breakMinutes),
      includeBreaks,
      Math.min(Math.max(Number(numZones), MINIMUM_ZONES), MAXIMUM_ZONES)
    );
    onOpenChange(false);
  };

  return (
    <Dialog open={true} onOpenChange={onOpenChange}>
      <DialogContent
        onPointerDownOutside={(e) => {
          e.preventDefault();
        }}
        className="max-w-sm"
      >
        <DialogHeader>
          <DialogTitle>Add Starts</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-3 items-center --gap-4 [&>*]:m-1">
            <Label htmlFor="startDate">First Official Top</Label>
            <Popover modal={true}>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn(
                    "col-span-2 justify-start text-left font-normal",
                    !firstOfficialTopDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {firstOfficialTopDate ? (
                    officialTopString(firstOfficialTopDate.toISOString())
                  ) : (
                    <span>Pick a date</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={firstOfficialTopDate}
                  onSelect={(selectedDate) => {
                    if (!selectedDate) return;

                    const updatedDate = new Date(selectedDate);
                    if (firstOfficialTopTime) {
                      const [hours, minutes] = firstOfficialTopTime
                        .split(":")
                        .map(Number);
                      updatedDate.setHours(hours, minutes);
                    }
                    setFirstOfficialTopDate(updatedDate);
                  }}
                  initialFocus
                />
                <Input
                  type="time"
                  value={firstOfficialTopTime}
                  onChange={(e) => {
                    // console.log(e.target.value);
                    setFirstOfficialTopTime(e.target.value);

                    if (e.target.value) {
                      const [hours, minutes] = e.target.value
                        .split(":")
                        .map(Number);
                      const updatedDate = firstOfficialTopDate;
                      updatedDate.setHours(hours, minutes);
                      setFirstOfficialTopDate(updatedDate);
                    }
                  }}
                />
              </PopoverContent>
            </Popover>

            <Label htmlFor="nStarts">Number of Start Times</Label>
            <Input
              id="nStarts"
              type="number"
              min={MINIMUM_N_STARTS}
              value={nStarts}
              onChange={(e) => setNStarts(e.target.value)}
              className="col-span-2"
            />

            <Label htmlFor="numZones">Number of Zones</Label>
            <Input
              id="numZones"
              type="number"
              min={MINIMUM_ZONES}
              max={MAXIMUM_ZONES}
              value={numZones}
              onChange={(e) => setNumZones(e.target.value)}
              className="col-span-2"
            />

            <Label htmlFor="minutes">Interval (minutes)</Label>
            <Input
              id="minutes"
              type="number"
              min={MINIMUM_INTERVAL_MINUTES}
              value={intervalMinutes}
              onChange={(e) => setIntervalMinutes(e.target.value)}
              className="col-span-2"
            />

            {/* Include Breaks Checkbox - Moved and reordered */}
            <Label
              htmlFor="includeBreaks"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              Breaks
            </Label>
            <div className="col-span-2 flex justify-start">
              {" "}
              {/* Changed justify-end to justify-start */}
              <Checkbox
                id="includeBreaks"
                checked={includeBreaks}
                onCheckedChange={(checked) =>
                  setIncludeBreaks(checked as boolean)
                }
              />
            </div>

            {includeBreaks && (
              <>
                <Label htmlFor="break-after-every-x-starts">
                  Break every # starts
                </Label>
                <Input
                  id="break-after-every-x-starts"
                  type="number"
                  min={MINIMUM_BREAK_AFTER_X_STARTS}
                  value={breakAfterEveryXStarts}
                  onChange={(e) => setBreakAfterEveryXStarts(e.target.value)}
                  className="col-span-2"
                />

                <Label htmlFor="break-minutes">Break (minutes)</Label>
                <Input
                  id="break-minutes"
                  type="number"
                  value={breakMinutes}
                  min={MINIMUM_BREAK_MINUTES}
                  onChange={(e) => setBreakMinutes(e.target.value)}
                  className="col-span-2"
                />
              </>
            )}
          </div>

          <DialogFooter className="flex justify-between">
            <div>
              <Button variant="secondary" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
            </div>
            <div className="flex gap-2">
              <Button
                disabled={
                  Number(nStarts) < MINIMUM_N_STARTS ||
                  Number(intervalMinutes) < MINIMUM_INTERVAL_MINUTES ||
                  Number(numZones) < MINIMUM_ZONES ||
                  Number(numZones) > MAXIMUM_ZONES ||
                  (includeBreaks &&
                    (Number(breakAfterEveryXStarts) <
                      MINIMUM_BREAK_AFTER_X_STARTS ||
                      Number(breakMinutes) < MINIMUM_BREAK_MINUTES))
                }
                onClick={handleAddOfficialTop}
              >
                <PlusCircle className="mr-2 h-4 w-4" />
                Add
              </Button>
            </div>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
