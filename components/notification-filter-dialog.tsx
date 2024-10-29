/**
 * NotificationFilterDialog Component
 *
 * A modal dialog for managing notification filters with the following features:
 * - Displays and edits filters in three categories: any, all, and none
 * - Supports adding/removing filter conditions
 * - Real-time validation using Zod before allowing save
 * - Validates enum values for type, organization fields
 * - Shows user-friendly error messages on validation failure
 * - Uses shadcn components for consistent UI
 * - Modal dialog that prevents interaction with elements behind it
 */

"use client";

import { useEffect, useState, memo } from "react";
import { Plus, X, CalendarIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import {
  NotificationFilter,
  NotificationFilterKey,
  NotificationFilterKeyValue,
  NotificationFilterSchema,
} from "@/types/Notification";
import {
  CompetitionTypeSchema,
  CompetitionOrganizationSchema,
} from "@/types/Competition";

interface NotificationFilterDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialFilters: NotificationFilter;
  saveFilters: (filters: NotificationFilter) => void;
}

const FILTER_KEYS: NotificationFilterKey[] = [
  "name",
  "type",
  "organization",
  "startDate",
  "endDate",
  "venue",
  "location",
];

// Valid values for enum fields
const VALID_TYPE_VALUES = CompetitionTypeSchema.options.map((option) =>
  option.toString()
);
const VALID_ORGANIZATION_VALUES = CompetitionOrganizationSchema.options.map(
  (option) => option.toString()
);

const FilterInput = memo(
  ({
    value,
    onChange,
    placeholder,
    isValid,
    filterKey,
  }: {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    isValid: boolean;
    filterKey: NotificationFilterKey;
  }) => {
    const [calendarOpen, setCalendarOpen] = useState(false);

    if (filterKey === "type") {
      return (
        <div className="flex-1 relative">
          <Select value={value} onValueChange={onChange}>
            <SelectTrigger
              className={`w-full ${!isValid ? "border-red-500" : ""}`}
            >
              <SelectValue placeholder="Select type..." />
            </SelectTrigger>
            <SelectContent>
              {VALID_TYPE_VALUES.map((type) => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {!isValid && !value.trim() && (
            <p className="text-sm text-red-500 absolute mt-1">
              This field is required
            </p>
          )}
        </div>
      );
    }

    if (filterKey === "organization") {
      return (
        <div className="flex-1 relative">
          <Select value={value} onValueChange={onChange}>
            <SelectTrigger
              className={`w-full ${!isValid ? "border-red-500" : ""}`}
            >
              <SelectValue placeholder="Select organization..." />
            </SelectTrigger>
            <SelectContent>
              {VALID_ORGANIZATION_VALUES.map((org) => (
                <SelectItem key={org} value={org}>
                  {org}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {!isValid && !value.trim() && (
            <p className="text-sm text-red-500 absolute mt-1">
              This field is required
            </p>
          )}
        </div>
      );
    }

    if (filterKey === "startDate" || filterKey === "endDate") {
      return (
        <div className="flex-1 relative">
          <div className="flex gap-2">
            <Input
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Enter date..."
              className={`flex-1 ${!isValid ? "border-red-500" : ""}`}
            />
            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger asChild>
                <Button variant="outline" size="icon">
                  <CalendarIcon className="h-4 w-4" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <Calendar
                  mode="single"
                  selected={value ? new Date(value) : undefined}
                  onSelect={(date) => {
                    onChange(date ? format(date, "yyyy-MM-dd") : "");
                    setCalendarOpen(false);
                  }}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
          {!isValid && !value.trim() && (
            <p className="text-sm text-red-500 absolute mt-1">
              This field is required
            </p>
          )}
        </div>
      );
    }

    return (
      <div className="flex-1 relative">
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full ${!isValid ? "border-red-500" : ""}`}
        />
        {!isValid && !value.trim() && (
          <p className="text-sm text-red-500 absolute mt-1">
            This field is required
          </p>
        )}
      </div>
    );
  }
);

FilterInput.displayName = "FilterInput";

const FilterSection = memo(
  ({
    title,
    category,
    filters,
    fieldErrors,
    onAddFilter,
    onRemoveFilter,
    onUpdateFilter,
    validateFilterValue,
    getPlaceholder,
  }: {
    title: string;
    category: keyof NotificationFilter;
    filters: NotificationFilterKeyValue[];
    fieldErrors: Record<string, string>;
    onAddFilter: (category: keyof NotificationFilter) => void;
    onRemoveFilter: (category: keyof NotificationFilter, index: number) => void;
    onUpdateFilter: (
      category: keyof NotificationFilter,
      index: number,
      key: NotificationFilterKey | undefined,
      value: string | undefined
    ) => void;
    validateFilterValue: (value: string, key: NotificationFilterKey) => boolean;
    getPlaceholder: (key: NotificationFilterKey) => string;
  }) => (
    <div className="space-y-4">
      <h3 className="text-sm font-medium">{title}</h3>
      <div className="space-y-2">
        {filters.map((filter, index) => {
          const fieldKey = `${category}-${index}`;
          const fieldError = fieldErrors[fieldKey];

          return (
            <div key={fieldKey} className="space-y-1">
              <div className="flex items-center gap-2">
                <Select
                  value={filter.key}
                  onValueChange={(value: NotificationFilterKey) =>
                    onUpdateFilter(category, index, value, undefined)
                  }
                >
                  <SelectTrigger className="w-[180px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FILTER_KEYS.map((key) => (
                      <SelectItem key={key} value={key}>
                        {key}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FilterInput
                  value={filter.value}
                  onChange={(value) =>
                    onUpdateFilter(category, index, undefined, value)
                  }
                  placeholder={getPlaceholder(filter.key)}
                  isValid={validateFilterValue(filter.value, filter.key)}
                  filterKey={filter.key}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onRemoveFilter(category, index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              {fieldError && (
                <p className="text-sm text-red-500 pl-[180px]">{fieldError}</p>
              )}
            </div>
          );
        })}
        <Button
          variant="outline"
          size="sm"
          onClick={() => onAddFilter(category)}
          className="mt-2"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Filter
        </Button>
      </div>
    </div>
  )
);

FilterSection.displayName = "FilterSection";

export function NotificationFilterDialog({
  open,
  onOpenChange,
  initialFilters,
  saveFilters,
}: NotificationFilterDialogProps) {
  const [filters, setFilters] = useState<NotificationFilter>(initialFilters);
  const [isValid, setIsValid] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Validate filters on every change
  useEffect(() => {
    try {
      NotificationFilterSchema.parse(filters);

      // Additional validation for enum values
      const newFieldErrors: Record<string, string> = {};
      let hasEnumError = false;

      Object.entries(filters).forEach(([category, categoryFilters]) => {
        categoryFilters.forEach((filter, index) => {
          const key = `${category}-${index}`;

          if (
            filter.key === "type" &&
            !VALID_TYPE_VALUES.includes(filter.value)
          ) {
            newFieldErrors[key] = "This field is required";
            hasEnumError = true;
          }

          if (
            filter.key === "organization" &&
            !VALID_ORGANIZATION_VALUES.includes(filter.value)
          ) {
            newFieldErrors[key] = "This field is required";
            hasEnumError = true;
          }
        });
      });

      setFieldErrors(newFieldErrors);
      setIsValid(!hasEnumError);
    } catch (err) {
      setIsValid(false);
    }
  }, [filters]);

  const validateFilterValue = (
    value: string,
    key: NotificationFilterKey
  ): boolean => {
    if (!value.trim()) return false;

    if (key === "type") {
      return VALID_TYPE_VALUES.includes(value);
    }

    if (key === "organization") {
      return VALID_ORGANIZATION_VALUES.includes(value);
    }

    return true;
  };

  const getPlaceholder = (key: NotificationFilterKey): string => {
    switch (key) {
      case "type":
        return "Select type...";
      case "organization":
        return "Select organization...";
      case "startDate":
      case "endDate":
        return "Enter date...";
      default:
        return "Filter value...";
    }
  };

  const handleAddFilter = (category: keyof NotificationFilter) => {
    setFilters((prev) => ({
      ...prev,
      [category]: [...prev[category], { key: FILTER_KEYS[0], value: "" }],
    }));
  };

  const handleRemoveFilter = (
    category: keyof NotificationFilter,
    index: number
  ) => {
    setFilters((prev) => ({
      ...prev,
      [category]: prev[category].filter((_, i) => i !== index),
    }));
  };

  const handleUpdateFilter = (
    category: keyof NotificationFilter,
    index: number,
    key: NotificationFilterKey | undefined,
    value: string | undefined
  ) => {
    setFilters((prev) => {
      const newFilters = { ...prev };
      const filterToUpdate = { ...newFilters[category][index] };

      if (key !== undefined) {
        filterToUpdate.key = key;
      }
      if (value !== undefined) {
        filterToUpdate.value = value;
      }

      newFilters[category] = [...newFilters[category]];
      newFilters[category][index] = filterToUpdate;

      return newFilters;
    });
  };

  const handleSave = () => {
    try {
      const validatedFilters = NotificationFilterSchema.parse(filters);

      // Additional validation to ensure no empty or invalid values
      const hasInvalidValues = Object.entries(validatedFilters).some(
        ([category, categoryFilters]) =>
          categoryFilters.some(
            (filter) => !validateFilterValue(filter.value, filter.key)
          )
      );

      if (hasInvalidValues) {
        return;
      }

      saveFilters(validatedFilters);
      onOpenChange(false);
    } catch (err) {
      // Validation error handled by the useEffect
    }
  };

  const handleRemoveAll = () => {
    setFilters({
      any: [],
      all: [],
      none: [],
    });
  };

  const handleReset = () => {
    setFilters(initialFilters);
    setFieldErrors({});
  };

  const handleOpenChange = (newOpen: boolean) => {
    // Only allow closing through the Cancel or Save buttons
    if (newOpen === false) {
      return;
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog modal open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        key="notification-filter-dialog"
        className="max-w-2xl"
        onEscapeKeyDown={(e) => e.preventDefault()}
        onPointerDownOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>Notification Filters</DialogTitle>
        </DialogHeader>
        <div className="space-y-6 py-4">
          <FilterSection
            title="Match Any (OR)"
            category="any"
            filters={filters.any}
            fieldErrors={fieldErrors}
            onAddFilter={handleAddFilter}
            onRemoveFilter={handleRemoveFilter}
            onUpdateFilter={handleUpdateFilter}
            validateFilterValue={validateFilterValue}
            getPlaceholder={getPlaceholder}
          />
          <FilterSection
            title="Match All (AND)"
            category="all"
            filters={filters.all}
            fieldErrors={fieldErrors}
            onAddFilter={handleAddFilter}
            onRemoveFilter={handleRemoveFilter}
            onUpdateFilter={handleUpdateFilter}
            validateFilterValue={validateFilterValue}
            getPlaceholder={getPlaceholder}
          />
          <FilterSection
            title="Match None (NOT)"
            category="none"
            filters={filters.none}
            fieldErrors={fieldErrors}
            onAddFilter={handleAddFilter}
            onRemoveFilter={handleRemoveFilter}
            onUpdateFilter={handleUpdateFilter}
            validateFilterValue={validateFilterValue}
            getPlaceholder={getPlaceholder}
          />
        </div>
        <DialogFooter className="flex justify-between">
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleRemoveAll}>
              Remove All
            </Button>
            <Button variant="outline" onClick={handleReset}>
              Reset
            </Button>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={
                !isValid ||
                Object.entries(filters).some(([_, categoryFilters]) =>
                  categoryFilters.some(
                    (filter) => !validateFilterValue(filter.value, filter.key)
                  )
                )
              }
            >
              Save
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
