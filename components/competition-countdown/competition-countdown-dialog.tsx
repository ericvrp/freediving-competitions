"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
// import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { CalendarIcon } from "lucide-react";

interface CompetitionCountdownDialogProps {
  onAddStarts: (
    firstOfficialTop: string,
    nStarts: number,
    intervalMinutes: number,
    breakAfterEveryXStarts: number,
    breakMinutes: number
  ) => void;
}

export function CompetitionCountdownDialog({
  onAddStarts,
}: CompetitionCountdownDialogProps) {
  const now = new Date();
  now.setSeconds(0);

  const hours = now.getHours().toString().padStart(2, "0");
  const minutes = now.getMinutes().toString().padStart(2, "0");
  const hhmm = `${hours}:${minutes}`;
  // console.log(hhmm);

  const [firstOfficialTopDate, setFirstOfficialTopDate] = useState<Date>(now);
  const [firstOfficialTopTime, setFirstOfficialTopTime] = useState(hhmm);
  const [nStarts, setNStarts] = useState(10);
  const [intervalMinutes, setIntervalMinutes] = useState(7);
  const [breakAfterEveryXStarts, setBreakAfterEveryXStarts] = useState(10);
  const [breakMinutes, setBreakMinutes] = useState(15);

  const [isOpen, setIsOpen] = useState(false);

  const handleAddOfficialTop = () => {
    if (!firstOfficialTopDate) return alert("No Official Top Date set");
    if (!firstOfficialTopTime) return alert("No Official Top Time set");

    const firstOfficialTop = firstOfficialTopDate.toISOString(); // TODO: add firstOfficialTopTime
    onAddStarts(
      firstOfficialTop,
      nStarts,
      intervalMinutes,
      breakAfterEveryXStarts,
      breakMinutes
    );
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>Add</Button>
      </DialogTrigger>
      <DialogContent>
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
                    firstOfficialTopDate.toLocaleString()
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
              max={30}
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

          <DialogFooter>
            <Button onClick={handleAddOfficialTop}>Confirm</Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
