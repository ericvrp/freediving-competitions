import { Competition, CompetitionSchema } from "@/types/Competition";
import { Filter, FilterSchema } from "@/types/FilterSubscription";

//
export const notifyAboutThisCompetition = async (
  competition: Competition,
  filters: Filter
) => {
  CompetitionSchema.parse(competition);
  FilterSchema.parse(filters);

  // Helper function to check if a single filter matches
  const matchesFilter = (filter: { key: string; value: string }) => {
    const competitionValue = competition[filter.key as keyof Competition];
    return competitionValue
      .toString()
      .toLowerCase()
      .includes(filter.value.toLowerCase());
  };

  // Check 'none' filters - if any match, return false
  const noneMatches = filters.none.some(matchesFilter);
  if (noneMatches) {
    return false;
  }

  // Check 'all' filters - all must match
  const allMatch = filters.all.length === 0 || filters.all.every(matchesFilter);
  if (!allMatch) {
    return false;
  }

  // Check 'any' filters - at least one must match if array is not empty
  const anyMatch = filters.any.length === 0 || filters.any.some(matchesFilter);
  if (!anyMatch) {
    return false;
  }

  return true;
};
