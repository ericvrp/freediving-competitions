import React, { useState } from "react";
import { Trash2, Edit } from "lucide-react";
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
  type FilterSubscription,
  type Filter,
} from "@/types/FilterSubscription";
import { NotificationFilterDialog } from "./notification-filter-dialog";

/**
 * Renders a table of filter subscriptions with edit and delete actions.
 *
 * @component
 * @param {Object} props - The component properties
 * @param {FilterSubscription[]} props.filterSubscriptions - Array of filter subscriptions to display
 *
 * @returns {React.ReactElement} A table displaying filter subscriptions with action buttons
 *
 * @example
 * <FilterSubscriptionsTable
 *   filterSubscriptions={subscriptions}
 * />
 *
 * @description
 * This component creates a table with two columns:
 * 1. Name: The name of the filter subscription
 * 2. Actions: Edit and Delete icon buttons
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

  const handleSaveFilters = (filters: Filter) => {
    // console.log(
    //   `Saving filters for "${editingSubscription?.name}" -> ${JSON.stringify(
    //     filters,
    //     null,
    //     2
    //   )}`
    // );
    // TODO: Implement actual save logic for filter subscription
  };

  const handleEditClick = (subscription: FilterSubscription) => {
    // console.log(`Editing subscription "${subscription.name}"`);
    setEditingSubscription(subscription);
    setCurrentFilters(subscription.filters);
    setIsOpen(true);
  };

  if (filterSubscriptions.length === 0) return null; // note: don't show the table. Later: show the add subscription button

  return (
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
              <TableCell>{subscription.name}</TableCell>
              <TableCell className="flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => handleEditClick(subscription)}
                >
                  <Edit className="size-4" />
                </Button>
                <Button variant="destructive" size="icon" disabled>
                  <Trash2 className="size-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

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
