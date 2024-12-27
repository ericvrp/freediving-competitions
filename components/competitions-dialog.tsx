"use client";

import { useState } from "react";
import {
  ExternalLink,
  MapPin as GoogleMapsIcon,
  ArrowUpDown,
  SortAsc,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Competition } from "@/types/Competition";
import { Badge } from "@/components/ui/badge";
import { FilterSubscription } from "@/types/FilterSubscription";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/**
 * Formats a date string into a more readable format.
 *
 * @param {string} dateString - A date string in YYYY-MM-DD format
 * @returns {string} A formatted date string
 */
const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

/**
 * Creates a Google Maps search URL for a given location
 *
 * @param {string} location - The location to search
 * @returns {string} Google Maps search URL
 */
export const createGoogleMapsUrl = (location: string): string => {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    location
  )}`;
};

/**
 * Checks if a string is considered empty (null, undefined, or whitespace)
 *
 * @param {string | null | undefined} value - The value to check
 * @returns {boolean} True if the value is empty, false otherwise
 */
const isEmpty = (value?: string | null): boolean => {
  return value == null || value.trim() === "";
};

/**
 * Gets the organization-specific URL based on the competition's organization
 *
 * @param {string} organization - The competition's organization
 * @returns {string | null} The organization's URL or null
 */
const getOrganizationUrl = (organization: string): string | null => {
  switch (organization.toUpperCase()) {
    case "CMAS":
      return "https://www.cmas.org/freediving";
    case "AIDA":
      return "https://www.aidainternational.org";
    default:
      return null;
  }
};

/**
 * Sorts competitions based on the selected sort order
 *
 * @param {Competition[]} competitions - Array of competitions to sort
 * @param {SortOrder} sortOrder - The sort order to apply
 * @returns {Competition[]} Sorted array of competitions
 */
const sortCompetitions = (
  competitions: Competition[],
  sortOrder: SortOrder
): Competition[] => {
  switch (sortOrder) {
    case "sort-by-date":
      return [...competitions].sort(
        (a, b) =>
          new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
      );

    case "sort-by-name":
      return [...competitions].sort((a, b) => a.name.localeCompare(b.name));

    default:
      return competitions;
  }
};

/**
 * Renders a dialog displaying detailed competition information.
 *
 * @component
 * @param {Object} props - The component props
 * @param {Competition[]} props.competitions - An array of competition objects to display
 * @param {boolean} props.open - Controls the dialog's visibility
 * @param {function} props.onOpenChange - Callback for dialog open state changes
 * @returns {React.ReactElement} A dialog showing competition details
 */
type SortOrder = "sort-by-date" | "sort-by-name";

export function CompetitionsDialog({
  competitions,
  subscription,
  open,
  onOpenChange,
}: CompetitionsDialogProps) {
  const [sortOrder, setSortOrder] = useState<SortOrder>("sort-by-date");

  // Sort competitions based on the selected sort order
  const sortedCompetitions = sortCompetitions(competitions, sortOrder);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-screen-lg max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{subscription.name}</DialogTitle>

          <DialogDescription>
            <div className="flex justify-between items-center">
              <div>
                {competitions.length} competition
                {competitions.length !== 1 ? "s" : ""}
              </div>

              <div className="flex gap-4">
                <div className="flex gap-2">
                  <SortAsc className="h-4 w-4" />
                  by date
                </div>
                <Switch
                  checked={sortOrder === "sort-by-name"}
                  onCheckedChange={(checked) =>
                    setSortOrder(checked ? "sort-by-name" : "sort-by-date")
                  }
                />
                <div>by name</div>
              </div>
            </div>
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {sortedCompetitions.map((competition, index) => {
            const organizationUrl = getOrganizationUrl(
              competition.organization
            );

            return (
              <div
                key={index}
                className="border rounded-lg p-4 bg-background hover:bg-accent transition-colors"
              >
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-lg font-semibold">{competition.name}</h3>
                  <Badge
                    variant="secondary"
                    className={organizationUrl ? "hover:underline" : ""}
                  >
                    {organizationUrl ? (
                      <a
                        href={organizationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {competition.organization}
                      </a>
                    ) : (
                      competition.organization
                    )}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <strong>Type:</strong> {competition.type}
                  </div>
                  {!isEmpty(competition.location) && (
                    <div>
                      <strong>Location:</strong>{" "}
                      <a
                        href={createGoogleMapsUrl(competition.location!)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline inline-flex items-center gap-1"
                      >
                        {competition.location}
                        <GoogleMapsIcon size={12} className="inline-block" />
                      </a>
                    </div>
                  )}
                  {!isEmpty(competition.venue) && (
                    <div>
                      <strong>Venue:</strong>{" "}
                      <a
                        href={createGoogleMapsUrl(competition.venue!)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline inline-flex items-center gap-1"
                      >
                        {competition.venue}
                        <GoogleMapsIcon size={12} className="inline-block" />
                      </a>
                    </div>
                  )}
                  <div>
                    <strong>
                      {competition.startDate === competition.endDate
                        ? "Date:"
                        : "Dates:"}
                    </strong>{" "}
                    {competition.startDate === competition.endDate
                      ? formatDate(competition.startDate)
                      : `${formatDate(competition.startDate)} - ${formatDate(
                          competition.endDate
                        )}`}
                  </div>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <a
                    href={competition.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline block flex items-center gap-1"
                  >
                    More Information
                    <ExternalLink size={14} className="inline-block" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Props interface for the CompetitionsDialog component.
 *
 * @interface
 * @property {Competition[]} competitions - An array of competition objects
 * @property {boolean} open - Controls dialog visibility
 * @property {function} onOpenChange - Callback for dialog open state changes
 */
interface CompetitionsDialogProps {
  competitions: Competition[];
  subscription: FilterSubscription;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}
