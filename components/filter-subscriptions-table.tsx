"use client";

import React, { useState, useEffect } from "react";
import { Check, X } from "lucide-react";
import { toast } from "sonner";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  type FilterSubscription,
  type Filter,
  type OutputInclude,
} from "@/types/FilterSubscription";
import { NotificationFilterDialog } from "@/components/notification-filter-dialog";
import { useSWRConfig } from "swr";
import { notifyAboutThisCompetition } from "@/lib/notifyAboutThisCompetition";
import { Competition } from "@/types/Competition";
import { CompetitionsDialog } from "@/components/competitions-dialog";
import { SelectSampleSubscription } from "@/components/select-sample-subscription";
import { SubscriptionsHelpDialog } from "@/components/subscriptions-help-dialog";
import { Input } from "@/components/ui/input";
import { CalendarsActionsMenu } from "./calendars/calendars-actions-menu";
import { cn } from "@/lib/utils";
import { EMOJI, SECOND } from "@/lib/constants";
import Delay from "@/components/delay";

/**
 * Renders a table of filter subscriptions with comprehensive management capabilities.
 *
 * @component
 * @param {Object} props - The component properties
 * @param {FilterSubscription[]} props.filterSubscriptions - Array of filter subscriptions to display
 *
 * @returns {React.ReactElement} A dynamic table displaying filter subscriptions with interactive actions
 *
 * @description
 * This component provides a comprehensive interface for managing filter subscriptions:
 * - Displays existing filter subscriptions in a tabular format
 * - Allows editing subscription filters via a dialog
 * - Supports changing the output inclusion setting (NOTHING, ALL, UPDATED)
 * - Provides quick actions to view competitions and calendar links
 * - Supports deleting subscriptions
 *
 * Table columns:
 * 1. Name: Identifies the filter subscription (now supports inline editing)
 * 2. Include: Configures output inclusion preferences
 * 3. Actions: Provides interactive buttons for editing and viewing
 */

interface FilterSubscriptionsTableProps {
  filterSubscriptions: FilterSubscription[];
  competitions: Competition[];
}

export function FilterSubscriptionsTable({
  filterSubscriptions,
  competitions,
}: FilterSubscriptionsTableProps) {
  const [isHelpDialogOpen, setIsHelpDialogOpen] = useState(false);
  const [isNotificationFilterDialogOpen, setIsNotificationFilterDialogOpen] =
    useState(false);
  const [isCompetitionsDialogOpen, setIsCompetitionsDialogOpen] =
    useState(false);
  const [copiedSubscriptionId, setCopiedSubscriptionId] = useState("");
  const [selectedSubscription, setSelectedSubscription] =
    useState<FilterSubscription | null>(null);
  const [currentFilters, setCurrentFilters] = useState<Filter>({
    any: [],
    all: [],
    none: [],
  });
  const [editingSubscription, setEditingSubscription] =
    useState<FilterSubscription | null>(null);
  const [editingNameValue, setEditingNameValue] = useState<string>("");
  const [isEditingName, setIsEditingName] = useState<boolean>(false);
  const [matchingCompetitions, setMatchingCompetitions] = useState<
    Record<string, Competition[]>
  >({});
  const { mutate } = useSWRConfig();

  useEffect(() => {
    const updateMatchingCompetitions = async () => {
      const newMatchingCompetitions: Record<string, Competition[]> = {};

      await Promise.all(
        filterSubscriptions.map(async (subscription) => {
          const matchingResults = await Promise.all(
            competitions.map(async (competition) =>
              (await notifyAboutThisCompetition(
                competition,
                subscription.filters
              ))
                ? competition
                : null
            )
          );
          newMatchingCompetitions[subscription.id] = matchingResults.filter(
            (result): result is Competition => result !== null
          );
        })
      );

      setMatchingCompetitions(newMatchingCompetitions);
    };

    updateMatchingCompetitions();
  }, [competitions, filterSubscriptions]);

  const handleSaveFilters = (filters: Filter) => {
    if (!editingSubscription) {
      console.error("error: not editing a subscription");
      return;
    }
    const updatedSubscription = {
      ...editingSubscription,
      filters,
    };
    upsertEditingSubscription(updatedSubscription);
  };

  const upsertEditingSubscription = async (
    subscription: FilterSubscription
  ) => {
    try {
      const response = await fetch("/api/filtersubscriptions", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(subscription),
      });

      const result = await response.json();

      if (response.ok) {
        // Revalidate the filter subscriptions
        mutate("/api/filtersubscriptions");
        // Reset editing states
        setEditingSubscription(null);
        setEditingNameValue("");
        setIsEditingName(false);
      } else {
        alert(`Error: ${result.error || "Failed to update subscription"}`);
      }
    } catch (error) {
      alert("An unexpected error occurred while updating the subscription");
      console.error("Update subscription error:", error);
    }
  };

  const handleNameEditStart = (subscription: FilterSubscription) => {
    setEditingSubscription(subscription);
    setEditingNameValue(subscription.name);
    setIsEditingName(true);
  };

  const handleNameEditCancel = () => {
    setEditingSubscription(null);
    setEditingNameValue("");
    setIsEditingName(false);
  };

  const handleNameEditSave = () => {
    if (!editingSubscription) {
      return;
    }

    if (!editingNameValue.trim()) {
      alert("Name cannot be empty");
      return;
    }

    const updatedSubscription = {
      ...editingSubscription,
      name: editingNameValue.trim(),
    };

    upsertEditingSubscription(updatedSubscription);
  };

  const handleNameEditKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleNameEditSave();
    } else if (e.key === "Escape") {
      e.preventDefault();
      handleNameEditCancel();
    }
  };

  const handleEditClick = (subscription: FilterSubscription) => {
    setEditingSubscription(subscription);
    setCurrentFilters(subscription.filters);
    setIsNotificationFilterDialogOpen(true);
  };

  const handleIncludeChange = (
    subscription: FilterSubscription,
    newInclude: OutputInclude
  ) => {
    if (newInclude === "NOTHING") {
      toast.info(`Notifications Disabled for "${subscription.name}"`);
    } else {
      toast.success(`Receive Notifications for "${subscription.name}"`);
    }

    const updatedSubscription = {
      ...subscription,
      include: newInclude,
    };
    upsertEditingSubscription(updatedSubscription);
  };

  const handleDeleteSubscription = async (subscription: FilterSubscription) => {
    try {
      const response = await fetch("/api/filtersubscriptions", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id: subscription.id }),
      });

      const result = await response.json();

      if (response.ok) {
        // Revalidate the filter subscriptions
        mutate("/api/filtersubscriptions");
      } else {
        alert(`Error: ${result.error || "Failed to delete subscription"}`);
      }
    } catch (error) {
      alert("An unexpected error occurred while deleting the subscription");
      console.error("Delete subscription error:", error);
    }
  };

  const openCompetitionsList = (subscription: FilterSubscription) => {
    // window.open(`/api/competitions/${encodeURIComponent(JSON.stringify(subscription.filters))}`, "_blank");
    setSelectedSubscription(subscription);
    setIsCompetitionsDialogOpen(true);
  };

  const copyCompetitionsIcsLink = (subscription: FilterSubscription) => {
    const url = `${
      window.location.origin
    }/api/competitions.ics/${encodeURIComponent(
      JSON.stringify(subscription.filters)
    )}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedSubscriptionId(subscription.id);
      setTimeout(() => setCopiedSubscriptionId(""), 1000); // only show the checkbox for a little while
      toast.success(
        `"${subscription.name}" link has been copied to your clipboard. Now go add this to your Calendar app of choice!`
      );
    });
  };

  const handleAddSubscription = async (subscription: FilterSubscription) => {
    try {
      const response = await fetch("/api/filtersubscriptions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...subscription,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        // Revalidate the filter subscriptions
        mutate("/api/filtersubscriptions");
      } else {
        alert(`Error: ${result.error || "Failed to add subscription"}`);
      }
    } catch (error) {
      alert("An unexpected error occurred while adding the subscription");
      console.error("Add subscription error:", error);
    }
  };

  return (
    <>
      <div className="pb-2 flex flex-wrap items-center gap-2">
        <Tooltip>
          <TooltipTrigger>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setIsHelpDialogOpen(true)}
            >
              {EMOJI.HELP}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            Help about subscriptions to Competition Notifications
          </TooltipContent>
        </Tooltip>

        <SelectSampleSubscription
          onSelectSampleSubscription={handleAddSubscription}
        />
      </div>

      {filterSubscriptions.length > 0 ? (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filterSubscriptions.map((subscription) => (
                <TableRow key={subscription.id}>
                  <TableCell>
                    {isEditingName &&
                    editingSubscription?.id === subscription.id ? (
                      <div className="flex items-center gap-2">
                        <Input
                          type="text"
                          value={editingNameValue}
                          onChange={(e) => setEditingNameValue(e.target.value)}
                          onKeyDown={handleNameEditKeyDown}
                          className="border rounded px-2 py-1 w-full"
                          autoFocus
                        />
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={handleNameEditSave}
                              className="text-green-600 hover:text-green-700 border-green-600 hover:border-green-700"
                            >
                              <Check />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Save Name</TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={handleNameEditCancel}
                              className="text-red-600 hover:text-red-700 border-red-600 hover:border-red-700"
                            >
                              <X />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Cancel Edit</TooltipContent>
                        </Tooltip>
                      </div>
                    ) : (
                      <div
                        onClick={() => {
                          if (subscription.include !== "NOTHING")
                            handleNameEditStart(subscription);
                        }}
                        className={cn(
                          "rounded px-2 py-1",
                          subscription.include === "NOTHING"
                            ? "cursor-not-allowed text-muted-foreground"
                            : "cursor-pointer"
                        )}
                        title={subscription.name}
                      >
                        {subscription.name}
                      </div>
                    )}
                  </TableCell>

                  <TableCell>
                    <CalendarsActionsMenu
                      subscription={subscription}
                      matchingCompetitions={matchingCompetitions}
                      handleIncludeChange={handleIncludeChange}
                      handleEditClick={handleEditClick}
                      openCompetitionsList={openCompetitionsList}
                      handleDeleteSubscription={handleDeleteSubscription}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="pt-2 text-sm text-muted-foreground">
            * When enabled you will receive emails about competition updates
          </div>
        </>
      ) : (
        <Delay ms={SECOND / 10}>
          <div className="min-h-[80vh] flex items-center justify-center font-bold text-xl">
            Receive emails about competition announcements using the example
            subscriptions above.
          </div>
        </Delay>
      )}

      {isHelpDialogOpen && (
        <SubscriptionsHelpDialog
          open={isHelpDialogOpen}
          onOpenChange={setIsHelpDialogOpen}
        />
      )}

      {isNotificationFilterDialogOpen && (
        <NotificationFilterDialog
          open={isNotificationFilterDialogOpen}
          onOpenChange={setIsNotificationFilterDialogOpen}
          initialFilters={currentFilters}
          saveFilters={handleSaveFilters}
        />
      )}

      {isCompetitionsDialogOpen &&
        selectedSubscription &&
        matchingCompetitions[selectedSubscription.id] && (
          <CompetitionsDialog
            open={isCompetitionsDialogOpen}
            onOpenChange={setIsCompetitionsDialogOpen}
            competitions={matchingCompetitions[selectedSubscription.id]}
            subscription={selectedSubscription}
          />
        )}
    </>
  );
}
