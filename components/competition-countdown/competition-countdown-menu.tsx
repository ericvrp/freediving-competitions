"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";

export const CompetitionCountdownMenu = () => {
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
        {/* <DropdownMenuSeparator />
        <DropdownMenuLabel>My Account</DropdownMenuLabel> */}
        <DropdownMenuGroup>
          <DropdownMenuItem disabled>Mute</DropdownMenuItem>
          <DropdownMenuItem disabled>Testing 1,2,3</DropdownMenuItem>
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
