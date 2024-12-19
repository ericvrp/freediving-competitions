"use client";

import React, { useState, useEffect } from "react";
import {
  Trash2,
  Edit,
  Clipboard,
  ClipboardCheck,
  List,
  Check,
  X,
  CircleHelp,
} from "lucide-react";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  type FilterSubscription,
  type Filter,
  type OutputInclude,
} from "@/types/FilterSubscription";
import { NotificationFilterDialog } from "./notification-filter-dialog";
import { useSWRConfig } from "swr";
import { notifyAboutThisCompetition } from "@/lib/notifyAboutThisCompetition";
import { Competition } from "@/types/Competition";
import { Badge } from "@/components/ui/badge";
import { CompetitionsDialog } from "./competitions-dialog";
import { SelectSampleSubscription } from "./select-sample-subscription";
import { SubscriptionsHelpDialog } from "./subscriptions-help-dialog";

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
              <CircleHelp />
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

      {filterSubscriptions.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Notify</TableHead>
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
                      <input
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
                      onClick={() => handleNameEditStart(subscription)}
                      className="cursor-pointer rounded px-2 py-1"
                      title={subscription.name}
                    >
                      {subscription.name}
                    </div>
                  )}
                </TableCell>
                <TableCell>
                  <Select
                    value={subscription.include}
                    onValueChange={(value: OutputInclude) =>
                      handleIncludeChange(subscription, value)
                    }
                  >
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Select include" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NOTHING">Nothing</SelectItem>
                      <SelectItem value="ALL" disabled>
                        Everything
                      </SelectItem>
                      <SelectItem value="UPDATED">Updates</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell className="flex gap-2">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEditClick(subscription)}
                      >
                        <Edit />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Edit Filters</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openCompetitionsList(subscription)}
                        className="relative"
                        disabled={
                          !matchingCompetitions[subscription.id]?.length
                        }
                      >
                        <List />
                        {matchingCompetitions[subscription.id]?.length > 0 && (
                          <Badge
                            variant="secondary"
                            className="absolute top-0 right-0 translate-x-1/4 -translate-y-1/4 px-1 py-1 rounded-full"
                          >
                            {matchingCompetitions[subscription.id].length}
                          </Badge>
                        )}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>View Competitions</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => copyCompetitionsIcsLink(subscription)}
                      >
                        {subscription.id === copiedSubscriptionId ? (
                          <ClipboardCheck />
                        ) : (
                          <Clipboard />
                        )}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Copy competitions.ics link</TooltipContent>
                  </Tooltip>
                  <AlertDialog>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <AlertDialogTrigger asChild>
                          <Button variant="destructive" size="icon">
                            <Trash2 />
                          </Button>
                        </AlertDialogTrigger>
                      </TooltipTrigger>
                      <TooltipContent>Delete Subscription</TooltipContent>
                    </Tooltip>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>
                          Are you absolutely sure?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently
                          delete the &quot;{subscription.name}&quot;
                          subscription.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDeleteSubscription(subscription)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <div className="pt-2 text-sm text-muted-foreground">
        * You will receive an email for each subscription that contains new
        competition updates unless you set the &quot;Notify&quot; field to
        &quot;Nothing&quot;.
      </div>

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

interface FilterSubscriptionsTableProps {
  filterSubscriptions: FilterSubscription[];
  competitions: Competition[];
}
