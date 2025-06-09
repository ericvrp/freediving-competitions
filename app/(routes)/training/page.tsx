"use client";

import { createClient } from "@/lib/supabase/client";
import { Training, TrainingType, TrainingWithMeta } from "@/types/Training";
import { formatTime, formatTimeHHMM } from "@/components/Timer";
import { computeTrainingStats } from "@/lib/training-stats";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TrainingDetailsDialog } from "@/components/training/training-details-dialog";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { Search } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { usePathname, useRouter } from "next/navigation";
import { TrainingProgressDialog } from "@/components/training/training-progress-dialog";
import { TrainingCoach } from "@/components/training/training-coach";
import { Separator } from "@/components/ui/separator";
import {
  Selectable,
  SelectGeneric,
  SEPERATOR_ID,
} from "@/components/select-generic";
import { SelectTrainingTypeForTraining } from "@/components/training/SelectTrainingTypeForTraining";
import { TRAINING_TYPES } from "@/lib/training-types";
import { DateTimeStringtoLocaleStringWithoutSeconds } from "@/lib/dates";
import { TrainingHelpDialog } from "@/components/training/training-help-dialog";
import { EMOJI, SECOND } from "@/lib/constants";
import Delay from "@/components/delay";
import { getPartyTime, PartyTimeResult } from "@/lib/partytime";
import VisualEffectsRenderer from "@/components/visual-effects-renderer";
import { type TimeRange } from "@/types/TimeRange";
import { useSettings } from "@/hooks/use-settings";

//
const ALL_TRAINING_TYPES = "all-training-types";

//
const ALL_CATEGORIES = "All Categories";
const WITHOUT_CATEGORY = "Without Category";

//
const supabase = createClient();

//
export default function TrainingPage() {
  const router = useRouter();
  const pathname = usePathname();
  const { setLastVisitedPageUrl } = useLocalStorage(); // Get the setter function

  const { user, userStateFetched } = useAuth();

  const { partyTime: partyTimeSettings } = useSettings();

  const [isPartyTimeUpToDate, setIsPartyTimeUpToDate] = useState(false);
  const [isPartyTimeOver, setIsPartyTimeOver] = useState(false);
  const [partyTime, setPartyTime] = useState<PartyTimeResult>({
    reason: "",
    title: "",
    message: "",
    effectType: "None",
  });

  const [isTrainingDetailsDialogOpen, setIsTrainingDetailsDialogOpen] =
    useState(false);
  const [selectedTraining, setSelectedTraining] = useState<TrainingWithMeta>();

  const [fetchedTrainingData, setFetchedTrainingData] = useState(false);
  const [trainingData, setTrainingData] = useState<TrainingWithMeta[]>([]);
  // filtering settings
  const [selectedType, setSelectedType] = useState<string>(ALL_TRAINING_TYPES);
  const [timeRangeFilter, setTimeRangeFilter] = useState<TimeRange>("month");
  const [categoryFilter, setCategoryFilter] = useState<string>(ALL_CATEGORIES);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    // Set the last visited page URL when the component mounts
    setLastVisitedPageUrl(pathname);
  }, [pathname, setLastVisitedPageUrl]); // Dependencies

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
        setFetchedTrainingData(true);
      }
    };
    getTrainingData();
  }, [timeRangeFilter, setFetchedTrainingData]);

  useEffect(() => {
    if (!fetchedTrainingData || isPartyTimeUpToDate) return;

    // we have training data and partytime needs updating
    setPartyTime(getPartyTime(trainingData, partyTimeSettings));
    setIsPartyTimeUpToDate(true);
  }, [
    fetchedTrainingData,
    isPartyTimeUpToDate,
    trainingData,
    partyTimeSettings,
  ]);

  //
  const onAdd = async (newTraining: Training) => {
    const { data, error } = await supabase
      .from("training")
      .insert([newTraining])
      .select("*")
      .single();

    // Update local state
    setTrainingData([data, ...trainingData]);
    setIsPartyTimeUpToDate(false);

    toast.success("Session added");
  };

  //
  const onSave = async (editedTraining: TrainingWithMeta) => {
    try {
      const { error } = await supabase
        .from("training")
        .update({
          created_at: editedTraining.created_at,
          type: editedTraining.type,
          category: editedTraining.category,
          comments: editedTraining.comments,
          dataVersion: editedTraining.dataVersion,
          data: editedTraining.data,
        })
        .eq("id", editedTraining.id);

      if (error) {
        toast.error("Failed to save training");
        console.error("Error saving training:", error);
        return;
      }

      // Update local state
      setTrainingData((prevData) =>
        prevData.map((training) =>
          training.id === editedTraining.id ? editedTraining : training
        )
      );

      toast.success("Training session saved.");
      setIsTrainingDetailsDialogOpen(false);

      setIsPartyTimeUpToDate(false);
    } catch (error) {
      toast.error("An unexpected error occurred");
      console.error("Unexpected error saving training:", error);
    }
  };

  //
  const onDelete = async (id: string) => {
    try {
      const { error } = await supabase.from("training").delete().eq("id", id);

      if (error) {
        toast.error("Failed to delete training");
        console.error("Error delting training:", error);
        return;
      }

      // Update local state
      setTrainingData((prevData) =>
        prevData.filter((training) => training.id !== id)
      );

      toast.success("Training deleted successfully");
      setIsTrainingDetailsDialogOpen(false);

      setIsPartyTimeUpToDate(false);
    } catch (error) {
      toast.error("An unexpected error occurred");
      console.error("Unexpected error saving training:", error);
    }
  };

  if (!userStateFetched) return null;

  if (!user) {
    router.push(`/auth/login?redirect=${pathname}`);
    return null;
  }

  //
  const selectedTrainingType = TRAINING_TYPES.find(
    (t) => t.type === selectedType
  );
  // console.log("selectedType", selectedType, selectedTrainingType);

  // time range filter
  const selectableTimeRanges: Selectable[] = [
    { id: "day", name: "Day" },
    { id: "week", name: "Week" },
    { id: "month", name: "Month" },
    { id: "year", name: "Year" },
    // { id: SEPERATOR_ID, name: SEPERATOR_ID },
    { id: "anytime", name: "Anytime" },
  ];

  // filter by category
  const categoriesSet = new Set<string>();
  trainingData.forEach((training) => {
    if (training.category) categoriesSet.add(training.category);
  });

  const selectableCategories: Selectable[] = [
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
    selectableCategories.push({
      id: category,
      name: category,
    });
  });
  // console.log(selectableCategories);

  // some helper code...
  const filteredData = trainingData
    .filter((t) => !selectedTrainingType || t.type === selectedType)
    .filter(
      (t) =>
        categoryFilter === ALL_CATEGORIES ||
        (categoryFilter === WITHOUT_CATEGORY && !t.category) ||
        t.category === categoryFilter
    )
    .filter(
      (t) =>
        searchQuery === "" ||
        t.comments.toLowerCase().includes(searchQuery.toLowerCase())
    );

  // console.log(filteredData[0]?.data);
  // const totalTrainingTime = filteredData.reduce((total, training) => {
  //   const trainingStats = computeTrainingStats(training);
  //   return total + (trainingStats ? trainingStats.totalTrainingDuration : 0);
  // }, 0);

  const totalBreathholdTime = filteredData.reduce((total, training) => {
    const trainingStats = computeTrainingStats(training);
    return total + (trainingStats ? trainingStats.totalBreathholdDuration : 0);
  }, 0);

  // console.log(`Total Training Time: ${formatTime(totalTrainingTime)}`);
  // console.log(`Total Breathhold Time: ${formatTime(totalBreathholdTime)}`);

  // XXX use Tailwind/CSS for this
  const truncate = (
    text: string,
    maxCharacters: number = 12,
    ellipsis: string = "..."
  ) => {
    if (!text) return "";
    if (text.length <= maxCharacters) return text;
    return text.slice(0, maxCharacters) + ellipsis;
  };

  //
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap justify-between items-center gap-2">
        {/* help buttons */}
        <div className="flex gap-2">
          <TrainingHelpDialog />

          {/* actions */}
          <Tooltip>
            <TooltipTrigger>
              <Button
                variant="outline"
                size="icon"
                onClick={() => router.push("/training/status")}
              >
                {EMOJI.TRAINING_STATUS}
              </Button>
            </TooltipTrigger>
            <TooltipContent>View training status</TooltipContent>
          </Tooltip>

          <TrainingProgressDialog trainings={filteredData} />
          <TrainingCoach trainings={filteredData} />
        </div>

        <SelectTrainingTypeForTraining
          trainingTypes={TRAINING_TYPES}
          onAdd={onAdd}
        />

        {/* filtering */}
        <div className="flex gap-2">
          <SelectGeneric
            // disabled={trainingData.length === 0}
            defaultValue={timeRangeFilter}
            selectables={selectableTimeRanges}
            onSelect={(selected: Selectable) => {
              setTimeRangeFilter(selected.id as TimeRange);
            }}
          />

          {/* <Select
            disabled={trainingData.length === 0}
            value={selectedType}
            onValueChange={(value: TrainingType) => setSelectedType(value)}
          >
            <SelectTrigger className="w-fit">
              <SelectValue placeholder="Select training type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_TRAINING_TYPES}>
                All Training Types
              </SelectItem>
              <Separator />
              {TRAINING_TYPES.map((training_type) => (
                <SelectItem
                  key={training_type.path}
                  value={training_type.type}
                  // disabled={training_type.disabled}
                >
                  {training_type.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select> */}

          <SelectGeneric
            // disabled={trainingData.length === 0}
            defaultValue={categoryFilter}
            selectables={selectableCategories}
            onSelect={(selected: Selectable) => setCategoryFilter(selected.id)}
          />

          <div className="relative">
            <div className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground hidden md:block">
              <Search size={18} />
            </div>
            <Input
              disabled={trainingData.length === 0}
              placeholder="Search"
              className="pl-3 md:pl-8"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* table information */}
      {filteredData.length > 0 ? (
        <>
          {/* optional partyTime text */}
          {!isPartyTimeOver && partyTime.title && (
            <div className="relative">
              <div className="flex justify-center gap-2 text-center items-center bg-primary/5 rounded-s-lg py-4 opacity-80">
                <div className="font-extrabold --animate-pulse">
                  <div className="text-xl --underline">{partyTime.reason}</div>
                  <div className="text-5xl">{partyTime.title}</div>
                  <div className="text-2xl">{partyTime.message}</div>
                </div>
                {/* close button */}
                <Button
                  variant="outline"
                  className="absolute right-2 top-2"
                  onClick={() => setIsPartyTimeOver(true)}
                >
                  x
                </Button>
              </div>
            </div>
          )}

          <div className="flex gap-2 text-sm text-muted-foreground">
            <div>Sessions: {filteredData.length}</div>
            <Separator orientation="vertical" className="h-6" />
            {/* <div>Total: {formatTimeHHMM(totalTrainingTime)}</div>
                <Separator orientation="vertical" className="h-6" /> */}
            <div>Breathhold: {formatTimeHHMM(totalBreathholdTime)}</div>
          </div>

          {/* table with filtered training sessions */}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>When</TableHead>
                {/* <TableHead>Training Type</TableHead> */}
                <TableHead>Category</TableHead>
                <TableHead>Comments</TableHead>
                <TableHead>#</TableHead>
                {/* <TableHead>Total</TableHead> */}
                <TableHead>Breathhold</TableHead>
                <TableHead>Min</TableHead>
                <TableHead>Avg</TableHead>
                <TableHead>Max</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.map((training) => {
                const trainingStats = computeTrainingStats(training);
                if (!trainingStats) return null;

                return (
                  <Tooltip key={training.id}>
                    <TooltipTrigger asChild>
                      <TableRow
                        onClick={() => {
                          setSelectedTraining(training);
                          setIsTrainingDetailsDialogOpen(true);
                        }}
                        className="cursor-pointer"
                      >
                        <TableCell>
                          {DateTimeStringtoLocaleStringWithoutSeconds(
                            training.created_at
                          )}
                        </TableCell>
                        {/* <TableCell>
                          {truncate(training.type.split(" ")[0])}
                        </TableCell> */}
                        <TableCell>{truncate(training.category)}</TableCell>
                        <TableCell>{truncate(training.comments)}</TableCell>
                        <TableCell>{trainingStats.nBreathholds}</TableCell>
                        {/* <TableCell>
                      {formatTime(trainingStats.totalTrainingDuration)}
                    </TableCell> */}
                        <TableCell>
                          {formatTime(trainingStats.totalBreathholdDuration)}
                        </TableCell>
                        <TableCell>
                          {formatTime(trainingStats.minTime)}
                        </TableCell>
                        <TableCell>
                          {formatTime(trainingStats.avgTime)}
                        </TableCell>
                        <TableCell>
                          {formatTime(trainingStats.maxTime)}
                        </TableCell>
                      </TableRow>
                    </TooltipTrigger>
                    {/* <TooltipContent>
                      {`Click for ${DateTimeStringtoLocaleStringWithoutSeconds(
                        training.created_at
                      )} session details`}
                    </TooltipContent> */}
                  </Tooltip>
                );
              })}
            </TableBody>
          </Table>
          {/* dialogs */}
          <TrainingDetailsDialog
            initial={selectedTraining}
            categories={Array.from(categoriesSet)}
            open={isTrainingDetailsDialogOpen}
            onOpenChange={setIsTrainingDetailsDialogOpen}
            onSave={onSave}
            onDelete={onDelete}
          />
        </>
      ) : (
        <Delay ms={SECOND / 2}>
          <div className="min-h-[80vh] flex items-center justify-center font-bold text-xl">
            {partyTime.reason}
            <br />
            {partyTime.title}
            <br />
            {partyTime.message}
          </div>
        </Delay>
      )}

      {!isPartyTimeOver && (
        <VisualEffectsRenderer
          effectType={partyTime.effectType}
          effectDurationInSeconds={
            partyTimeSettings.visualEffectDurationInSeconds
          }
        />
      )}
    </div>
  );
}
