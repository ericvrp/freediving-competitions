"use client";

import { useState } from "react";
import { CalendarIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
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

const DEFAULT_N_STARTS = 20;
const DEFAULT_INTERVAL_MINUTES = 7;
const DEFAULT_BREAK_AFTER_X_STARTS = 10;
const DEFAULT_BREAK_MINUTES = 15;

interface CompetitionCountdownAddStartsDialogPropsProps {
  onOpenChange: (isOpen: boolean) => void;

  onAddStarts: (
    firstOfficialTop: string,
    nStarts: number,
    intervalMinutes: number,
    breakAfterEveryXStarts: number,
    breakMinutes: number
  ) => void;
}

export function CompetitionCountdownAddStartsDialog({
  onOpenChange,
  onAddStarts,
}: CompetitionCountdownAddStartsDialogPropsProps) {
  const now = new Date();
  now.setSeconds(0);

  const hours = now.getHours().toString().padStart(2, "0");
  const minutes = now.getMinutes().toString().padStart(2, "0");
  const hhmm = `${hours}:${minutes}`;
  // console.log(hhmm);

  const [firstOfficialTopDate, setFirstOfficialTopDate] = useState<Date>(now);
  const [firstOfficialTopTime, setFirstOfficialTopTime] = useState(hhmm);
  const [nStarts, setNStarts] = useState(DEFAULT_N_STARTS);
  const [intervalMinutes, setIntervalMinutes] = useState(
    DEFAULT_INTERVAL_MINUTES
  );
  const [breakAfterEveryXStarts, setBreakAfterEveryXStarts] = useState(
    DEFAULT_BREAK_AFTER_X_STARTS
  );
  const [breakMinutes, setBreakMinutes] = useState(DEFAULT_BREAK_MINUTES);

  const handleAddOfficialTop = () => {
    if (!firstOfficialTopDate) return alert("No Official Top Date set");
    if (!firstOfficialTopTime) return alert("No Official Top Time set");

    const firstOfficialTop = firstOfficialTopDate.toISOString();
    onAddStarts(
      firstOfficialTop,
      nStarts,
      intervalMinutes,
      breakAfterEveryXStarts,
      breakMinutes
    );
    onOpenChange(false);
  };

  return (
    <Dialog open={true} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Add Starts</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-3 items-center --gap-4">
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

            <Label htmlFor="nStarts">Number of Starts</Label>
            <Input
              id="nStarts"
              type="number"
              min={1}
              max={100}
              value={nStarts}
              onChange={(e) => setNStarts(Number(e.target.value))}
              className="col-span-2"
            />

            <Label htmlFor="minutes">Interval (minutes)</Label>
            <Input
              id="minutes"
              type="number"
              min={5}
              max={60}
              value={intervalMinutes}
              onChange={(e) => setIntervalMinutes(Number(e.target.value))}
              className="col-span-2"
            />

            <Label htmlFor="break-after-every-x-starts">
              Break every # starts
            </Label>
            <Input
              id="break-after-every-x-starts"
              type="number"
              min={2}
              max={100}
              value={breakAfterEveryXStarts}
              onChange={(e) =>
                setBreakAfterEveryXStarts(Number(e.target.value))
              }
              className="col-span-2"
            />

            <Label htmlFor="break-minutes">Break (minutes)</Label>
            <Input
              id="break-minutes"
              type="number"
              value={breakMinutes}
              onChange={(e) => setBreakMinutes(Number(e.target.value))}
              className="col-span-2"
            />
          </div>

          <DialogFooter className="flex gap-2">
            <Button variant="secondary" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddOfficialTop}>Add</Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
