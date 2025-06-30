"use client";

import { ChartColumn, Table } from "lucide-react";
import { toast } from "sonner";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { useLocalStorage } from "@/hooks/use-local-storage";

interface SelectViewModeProps {
  tooltipText?: string;
}

export function SelectViewMode({
  tooltipText = "Switch view mode",
}: SelectViewModeProps) {
  const { viewMode, setViewMode } = useLocalStorage();

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          onClick={() => {
            const newViewMode = viewMode === "Chart" ? "Table" : "Chart";
            setViewMode(newViewMode);
            toast.success(`Switched to ${newViewMode} view`);
          }}
        >
          {viewMode === "Chart" && <ChartColumn />}
          {viewMode === "Table" && <Table />}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{tooltipText}</TooltipContent>
    </Tooltip>
  );
}
