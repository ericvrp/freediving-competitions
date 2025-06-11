"use client";

import React, { useState, useEffect, useMemo } from "react";
import { createClient } from "@/lib/supabase/client";
import { Selectable, SEPERATOR_ID } from "@/components/select-generic";
import { SelectGeneric } from "@/components/select-generic";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { type TimeRange } from "@/types/TimeRange";
import { TrainingWithMeta } from "@/types/Training";
import { toast } from "sonner";

export interface TrainingSessionsFilterSettings {
  // selectedType: string;
  timeRangeFilter: TimeRange;
  categoryFilter: string;
  searchQuery: string;
}

interface FilteredTrainingSessionsProps {
  onSetFilteredTrainingSessions: (sessions: TrainingWithMeta[]) => void;
  onSetFilterSettings?: (settings: TrainingSessionsFilterSettings) => void;
  onSetCategories?: (categories: string[]) => void;
}

// const ALL_TRAINING_TYPES = "all-training-types";
const ALL_CATEGORIES = "All Categories";
const WITHOUT_CATEGORY = "Without Category";

const supabase = createClient();

export default function FilteredTrainingSessions({
  onSetFilteredTrainingSessions,
  onSetFilterSettings,
  onSetCategories,
}: FilteredTrainingSessionsProps) {
  const [trainingData, setTrainingData] = useState<TrainingWithMeta[]>([]);

  // state for filters
  // const [selectedType, setSelectedType] = useState<string>(ALL_TRAINING_TYPES);
  const [timeRangeFilter, setTimeRangeFilter] = useState<TimeRange>("month");
  const [categoryFilter, setCategoryFilter] = useState<string>(ALL_CATEGORIES);
  const [searchQuery, setSearchQuery] = useState("");

  // selectable time ranges
  const selectableTimeRanges: Selectable[] = [
    { id: "day", name: "Day" },
    { id: "week", name: "Week" },
    { id: "month", name: "Month" },
    { id: "year", name: "Year" },
    { id: "anytime", name: "Anytime" },
  ];

  // categories set
  const categoriesSet = new Set<string>();
  trainingData.forEach((training) => {
    if (training.category) categoriesSet.add(training.category);
  });

  const selectableCategories: Selectable[] = useMemo(() => {
    const categoriesSet = new Set<string>();
    trainingData.forEach((training) => {
      if (training.category) categoriesSet.add(training.category);
    });

    const categories: Selectable[] = [
      {
        id: ALL_CATEGORIES,
        name: ALL_CATEGORIES,
      },
      {
        id: WITHOUT_CATEGORY,
        name: WITHOUT_CATEGORY,
      },
      {
        id: SEPERATOR_ID,
        name: SEPERATOR_ID,
      },
    ];
    categoriesSet.forEach((category) => {
      categories.push({
        id: category,
        name: category,
      });
    });
    return categories;
  }, [trainingData]);

  useEffect(() => {
    // Extract category names from selectableCategories
    const categoryNames = selectableCategories
      .filter(
        (category) =>
          category.id !== ALL_CATEGORIES &&
          category.id !== WITHOUT_CATEGORY &&
          category.id !== SEPERATOR_ID
      )
      .map((category) => category.name);
    if (onSetCategories) {
      onSetCategories(categoryNames);
    }
  }, [selectableCategories, onSetCategories]);

  useEffect(() => {
    const getTrainingData = async () => {
      const query = supabase.from("training").select("*");

      // Apply time range filter
      const now = new Date();
      let startDate = new Date();

      switch (timeRangeFilter) {
        case "day":
          startDate.setDate(now.getDate() - 1);
          break;
        case "week":
          startDate.setDate(now.getDate() - 7);
          break;
        case "month":
          startDate.setMonth(now.getMonth() - 1);
          break;
        case "year":
          startDate.setFullYear(now.getFullYear() - 1);
          break;
        case "anytime":
          startDate = new Date(2000, 0, 1); // Jan 1, 2000
          break;
        default:
          console.error(`Unknown time range filter: ${timeRangeFilter}`);
          toast.error(`Unknown time range filter: ${timeRangeFilter}`);
          startDate = new Date(2000, 0, 1); // Default to "anytime" behavior
          break;
      }

      const { data, error } = await query
        .gte("created_at", startDate.toISOString())
        .order("created_at", { ascending: false });
      if (error) {
        toast.error("Error loading training data");
        console.error(error);
      } else {
        setTrainingData(data);
      }
    };
    getTrainingData();
  }, [timeRangeFilter]);

  useEffect(() => {
    // Filter trainingData based on selectedType, categoryFilter, searchQuery
    const filteredData = trainingData
      // .filter(
      //   (t) => selectedType === ALL_TRAINING_TYPES || t.type === selectedType
      // )
      .filter(
        (t) =>
          categoryFilter === ALL_CATEGORIES ||
          (categoryFilter === WITHOUT_CATEGORY && !t.category) ||
          t.category === categoryFilter
      )
      .filter(
        (t) =>
          searchQuery === "" ||
          (t.comments &&
            t.comments.toLowerCase().includes(searchQuery.toLowerCase()))
      );

    onSetFilteredTrainingSessions(filteredData);

    if (onSetFilterSettings) {
      onSetFilterSettings({
        // selectedType,
        timeRangeFilter,
        categoryFilter,
        searchQuery,
      });
    }
  }, [
    trainingData,
    // selectedType,
    categoryFilter,
    searchQuery,
    onSetFilteredTrainingSessions,
    onSetFilterSettings,
    timeRangeFilter,
  ]);

  return (
    <div className="flex gap-2">
      <SelectGeneric
        defaultValue={timeRangeFilter}
        selectables={selectableTimeRanges}
        onSelect={(selected: Selectable) => {
          setTimeRangeFilter(selected.id as TimeRange);
        }}
      />

      <SelectGeneric
        defaultValue={categoryFilter}
        selectables={selectableCategories}
        onSelect={(selected: Selectable) => setCategoryFilter(selected.id)}
      />

      <div className="relative">
        <div className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground --hidden --md:block">
          {/* <div className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground hidden md:block"> */}
          <Search size={18} />
        </div>
        <Input
          disabled={trainingData.length === 0}
          placeholder="Search"
          // className="pl-3 md:pl-8"
          className="pl-8"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>
    </div>
  );
}
