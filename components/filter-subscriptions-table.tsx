import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { FilterSubscription } from "@/types/FilterSubscription";

/**
 * Renders a table of filter subscriptions with edit and delete actions.
 *
 * @component
 * @param {Object} props - The component properties
 * @param {FilterSubscription[]} props.filterSubscriptions - Array of filter subscriptions to display
 * @param {function} [props.onDelete] - Optional callback function to handle subscription deletion
 * @param {function} [props.onEdit] - Optional callback function to handle subscription editing
 *
 * @returns {React.ReactElement} A table displaying filter subscriptions with action buttons
 *
 * @example
 * <FilterSubscriptionsTable
 *   filterSubscriptions={subscriptions}
 *   onDelete={handleDelete}
 *   onEdit={handleEdit}
 * />
 *
 * @description
 * This component creates a table with two columns:
 * 1. Name: The name of the filter subscription
 * 2. Actions: Edit and Delete buttons (conditionally rendered based on prop callbacks)
 */
export function FilterSubscriptionsTable({
  filterSubscriptions,
  onDelete,
  onEdit,
}: FilterSubscriptionsTableProps) {
  return (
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
            <TableCell>
              <div className="flex space-x-2">
                {onEdit && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onEdit(subscription)}
                  >
                    Edit
                  </Button>
                )}
                {onDelete && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => onDelete(subscription.id)}
                  >
                    Delete
                  </Button>
                )}
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

interface FilterSubscriptionsTableProps {
  filterSubscriptions: FilterSubscription[];
  onDelete?: (id: string) => void;
  onEdit?: (subscription: FilterSubscription) => void;
}
