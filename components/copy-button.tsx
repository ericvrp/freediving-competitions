"use client";

import { Copy, CopyCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { SECOND } from "@/lib/constants";

interface CopyButtonProps {
  text: string;
  tooltipText?: string;
}

const SHOW_HAS_COPIED_ICON_DURATION = 2 * SECOND;

export function CopyButton({
  text,
  tooltipText = "Copy to clipboard",
}: CopyButtonProps) {
  const [hasCopied, setHasCopied] = useState(false);

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(text);
    setHasCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setHasCopied(false), SHOW_HAS_COPIED_ICON_DURATION);
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline" size="icon" onClick={copyToClipboard}>
          {hasCopied ? (
            <CopyCheck className="h-4 w-4" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{tooltipText}</TooltipContent>
    </Tooltip>
  );
}
