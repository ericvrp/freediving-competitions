"use client";

import { CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { officialTopString } from "@/lib/freediving";
import { cn } from "@/lib/utils";

interface OfficialTopPickerProps {
  id: string;
  className?: string;
  date: Date;
  time: string;
  displayText?: string;
  onDateSelect: (date: Date) => void;
  onTimeChange: (time: string) => void;
}

export function OfficialTopPicker({
  id,
  className,
  date,
  time,
  displayText,
  onDateSelect,
  onTimeChange,
}: OfficialTopPickerProps) {
  return (
    <Popover modal>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          className={cn("min-w-0 justify-start text-left font-normal", className)}
        >
          <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
          <span className="truncate">{displayText ?? officialTopString(date.toISOString())}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0">
        <Calendar
          mode="single"
          defaultMonth={date}
          selected={date}
          onSelect={(selected) => {
            if (selected) onDateSelect(selected);
          }}
          initialFocus
        />
        <Input
          aria-label="Official Top time"
          type="time"
          value={time}
          onChange={(event) => onTimeChange(event.target.value)}
        />
      </PopoverContent>
    </Popover>
  );
}
