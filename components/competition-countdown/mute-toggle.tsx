"use client";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { VolumeX, Volume2 } from "lucide-react";
import { toast } from "sonner";

interface MuteToggleProps {
  isMuted: boolean;
  onToggleMute: () => void;
}

export function MuteToggle({ isMuted, onToggleMute }: MuteToggleProps) {
  const toggleMute = () => {
    toast(isMuted ? "Announcements will Play" : "Announcements are now Muted");
    onToggleMute();
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="outline" size="icon" onClick={toggleMute}>
            {isMuted ? <VolumeX /> : <Volume2 />}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          {isMuted ? "Unmute Announcements" : "Mute Announcements"}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
