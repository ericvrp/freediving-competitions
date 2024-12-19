"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Clipboard, Edit, List, Menu, Trash2 } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { FilterSubscription, OutputInclude } from "@/types/FilterSubscription";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Competition } from "@/types/Competition";
import { DeleteSubscriptionAlertDialog } from "./calendars-delete-subscription-alert-dialog";

//
type MenuDialog = "none" | "delete-subscription";

//
export const CalendarsActionsMenu = ({
  subscription,
  matchingCompetitions,
  handleIncludeChange,
  handleEditClick,
  openCompetitionsList,
  handleDeleteSubscription,
}: {
  subscription: FilterSubscription;
  matchingCompetitions: Record<string, Competition[]>;
  handleIncludeChange: (
    subscription: FilterSubscription,
    newInclude: OutputInclude
  ) => void;
  handleEditClick: (subscription: FilterSubscription) => void;
  openCompetitionsList: (subscription: FilterSubscription) => void;
  handleDeleteSubscription: (subscription: FilterSubscription) => void;
}) => {
  const [openDialog, setOpenDialog] = useState<MenuDialog>("none");

  const copyCompetitionsIcsLink = (subscription: FilterSubscription) => {
    const url = `${
      window.location.origin
    }/api/competitions.ics/${encodeURIComponent(
      JSON.stringify(subscription.filters)
    )}`;
    navigator.clipboard.writeText(url).then(() => {
      toast.success(
        `"${subscription.name}" link has been copied to your clipboard. Now go add this to your Calendar app of choice!`
      );
    });
  };

  return (
    <>
      <DropdownMenu>
        <Tooltip>
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <Menu />
              </Button>
            </DropdownMenuTrigger>
          </TooltipTrigger>
          <TooltipContent>Subscription Actions</TooltipContent>
        </Tooltip>

        <DropdownMenuContent align="end">
          <DropdownMenuCheckboxItem
            checked={subscription.include !== "NOTHING"}
            onClick={() => {
              handleIncludeChange(
                subscription,
                subscription.include === "NOTHING" ? "UPDATED" : "NOTHING"
              );
            }}
          >
            Receive Notifications
          </DropdownMenuCheckboxItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem onClick={() => handleEditClick(subscription)}>
            <Edit />
            Edit Filters
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={() => openCompetitionsList(subscription)}
            disabled={!matchingCompetitions[subscription.id]?.length}
          >
            <List />
            View {matchingCompetitions[subscription.id]?.length} Competition
            {matchingCompetitions[subscription.id]?.length === 1 ? "" : "s"}
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={() => copyCompetitionsIcsLink(subscription)}
          >
            <Clipboard />
            Copy competitions.ics link
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={() => setOpenDialog("delete-subscription")}
          >
            <Trash2 />
            Delete Subscription
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {openDialog === "delete-subscription" && (
        <DeleteSubscriptionAlertDialog
          onOpenChange={() => setOpenDialog("none")}
          onConfirm={() => handleDeleteSubscription(subscription)}
        />
      )}
    </>
  );
};
