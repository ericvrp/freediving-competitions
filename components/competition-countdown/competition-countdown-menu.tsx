"use client";

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Menu, Speech, Volume2, VolumeX } from "lucide-react";
import { MuteToggle } from "@/components/competition-countdown/mute-toggle";
import { useCompetitionCountdown } from "@/hooks/use-competition-countdown";
import { playAudioSampleWithVoice } from "@/lib/training-feedback";
import { useSettings } from "@/hooks/use-settings";

export const CompetitionCountdownMenu = () => {
  const { isMuted, setIsMuted, hidePastOfficialTops, setHidePastOfficialTops } =
    useCompetitionCountdown();
  const { voice } = useSettings();

  const handleDeleteLastStart = () => {
    alert("Delete Last Start");
  };

  const handleDeleteAllStarts = () => {
    alert("Delete All Starts");
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon">
          <Menu />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          <DropdownMenuItem
            onClick={() => setIsMuted(!isMuted)}
            className="justify-center"
          >
            <Button variant="ghost">
              {isMuted ? <VolumeX /> : <Volume2 />}
            </Button>
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={isMuted}
            onClick={() => playAudioSampleWithVoice("testing123", voice)}
          >
            <Speech />
            Testing 1,2,3
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuCheckboxItem
            checked={hidePastOfficialTops}
            onCheckedChange={() =>
              setHidePastOfficialTops(!hidePastOfficialTops)
            }
          >
            Hide past Official Tops
          </DropdownMenuCheckboxItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem disabled>Add Starts</DropdownMenuItem>
          <DropdownMenuItem disabled>Edit a Start</DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuItem onClick={handleDeleteLastStart} disabled>
            Delete Last Start
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleDeleteAllStarts} disabled>
            Delete All Starts
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
