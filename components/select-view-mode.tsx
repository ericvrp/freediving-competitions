"use client";

import { ChartColumn, Table } from "lucide-react";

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
            setViewMode(viewMode === "Chart" ? "Table" : "Chart");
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
