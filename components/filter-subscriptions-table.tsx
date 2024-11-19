import React, { useState } from "react";
import { Trash2, Edit, Calendar, List, Plus } from "lucide-react";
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
  type FilterSubscription,
  type Filter,
  type OutputInclude,
} from "@/types/FilterSubscription";
import { NotificationFilterDialog } from "./notification-filter-dialog";
import { useSWRConfig } from "swr";

/**
 * Renders a table of filter subscriptions with comprehensive management capabilities.
 *
 * @component
 * @param {Object} props - The component properties
 * @param {FilterSubscription[]} props.filterSubscriptions - Array of filter subscriptions to display
 *
 * @returns {React.ReactElement} A dynamic table displaying filter subscriptions with interactive actions
 *
 * @example
 * <FilterSubscriptionsTable
 *   filterSubscriptions={subscriptions}
 * />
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
 * 1. Name: Identifies the filter subscription
 * 2. Include: Configures output inclusion preferences
 * 3. Actions: Provides interactive buttons for editing and viewing
 */
export function FilterSubscriptionsTable({
  filterSubscriptions,
}: FilterSubscriptionsTableProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentFilters, setCurrentFilters] = useState<Filter>({
    any: [],
    all: [],
    none: [],
  });
  const [editingSubscription, setEditingSubscription] =
    useState<FilterSubscription | null>(null);
  const { mutate } = useSWRConfig();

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

  const upsertEditingSubscription = (subscription: FilterSubscription) => {
    console.log(`TODO: upsert ${JSON.stringify(subscription, null, 2)}`);
    // TODO: Implement actual save logic for filter subscription
  };

  const handleEditClick = (subscription: FilterSubscription) => {
    setEditingSubscription(subscription);
    setCurrentFilters(subscription.filters);
    setIsOpen(true);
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
        // alert(
        //   "Subscription Deleted: The filter subscription was successfully removed."
        // );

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

  const openCalendarLink = (filters: string) => {
    window.open(
      `/api/competitions.ics/${encodeURIComponent(filters)}`,
      "_blank"
    );
  };

  const openCompetitionsList = (filters: string) => {
    window.open(`/api/competitions/${encodeURIComponent(filters)}`, "_blank");
  };

  const handleAddSubscription = async () => {
    try {
      const response = await fetch("/api/filtersubscriptions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: new Date().toLocaleString(),
          include: "NOTHING",
          filters: {
            any: [],
            all: [],
            none: [],
          },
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
                <TableCell>{subscription.name}</TableCell>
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
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleEditClick(subscription)}
                  >
                    <Edit className="size-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() =>
                      openCompetitionsList(JSON.stringify(subscription.filters))
                    }
                  >
                    <List className="size-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() =>
                      openCalendarLink(JSON.stringify(subscription.filters))
                    }
                  >
                    <Calendar className="size-4" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="icon"
                    onClick={() => handleDeleteSubscription(subscription)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <Button
        variant="outline"
        size="sm"
        className="mt-2"
        onClick={handleAddSubscription}
      >
        <Plus className="h-4 w-4 mr-2" />
        Add Subscription
      </Button>

      <NotificationFilterDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        initialFilters={currentFilters}
        saveFilters={handleSaveFilters}
      />
    </>
  );
}

interface FilterSubscriptionsTableProps {
  filterSubscriptions: FilterSubscription[];
}
