"use client";

import { createClient } from "@/lib/supabase/client";
import { Training, TrainingType, TrainingWithMeta } from "@/types/Training";
import { formatTime, formatTimeHHMM } from "@/components/Timer";
import { computeTrainingStats } from "@/lib/training-stats";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { TrainingHelpDialog } from "@/components/training-help-dialog";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import { CircleHelp, Search, Target } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { usePathname, useRouter } from "next/navigation";
import { TrainingGraph } from "@/components/training/training-graph";
import { TrainingCoach } from "@/components/training/training-coach";
import { Separator } from "@/components/ui/separator";
import { WorkInProgress } from "@/components/work-in-progress";
import { useSettings } from "@/hooks/use-settings";
import { TrainingStatus } from "@/components/training/training-status";
import {
  Selectable,
  SelectGeneric,
  SEPERATOR_ID,
} from "@/components/select-generic";

type TrainingTypeConfig = {
  type: TrainingType;
  path: string;
  title: string;
  disabled: boolean;
};

const TRAINING_TYPES: TrainingTypeConfig[] = [
  {
    type: "adaptive recovery",
    path: "/training/adaptive",
    title: "Adaptive Recovery",
    disabled: false,
  },
  {
    type: "minimal recovery",
    path: "/training/minimal",
    title: "Minimal Recovery",
    disabled: true,
  },
  // {
  //   type: "interval",
  //   path: "/training/interval",
  //   title: "Interval Training",
  //   disabled: false,
  // },
];

//
const ALL_CATEGORIES = "All Categories";
const WITHOUT_CATEGORY = "Without Category";

//
const supabase = createClient();

//
export default function TrainingPage() {
  const router = useRouter();
  const pathname = usePathname();

  const { user, userStateFetched } = useAuth();

  const { experimental } = useSettings();

  const [isTrainingDetailsDialogOpen, setIsTrainingDetailsDialogOpen] =
    useState(false);
  const [isHelpDialogOpen, setIsHelpDialogOpen] = useState(false);
  const [selectedTraining, setSelectedTraining] = useState<TrainingWithMeta>();

  const [trainingData, setTrainingData] = useState<TrainingWithMeta[]>([]);
  const [selectedType, setSelectedType] = useState<TrainingType | undefined>(
    TRAINING_TYPES[0].type
  );
  const [categoryFilter, setCategoryFilter] = useState<string>(ALL_CATEGORIES);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const getTrainingData = async () => {
      const { data, error } = await supabase
        .from("training")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) {
        toast.error("Error loading training data");
        console.error(error);
      } else {
        setTrainingData(data);
      }
    };
    getTrainingData();
  }, []);

  //
  const onSave = async (editedTraining: TrainingWithMeta) => {
    try {
      const { error } = await supabase
        .from("training")
        .update({
          type: editedTraining.type,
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

      toast.success("Training saved successfully");
      setIsTrainingDetailsDialogOpen(false);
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

  // return "TEST 4A";

  // filter by category
  const categories = new Set<string>();
  trainingData.forEach((training) => {
    if (training.category) categories.add(training.category);
  });

  // return "TEST 4B";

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

  // return "TEST 4C";

  categories.keys().forEach((category) => {
    selectableCategories.push({
      id: category,
      name: category,
    });
  });
  // console.log(selectableCategories);

  return "TEST 4D";

  // some helper code...
  const filteredData = trainingData
    .filter((t) => !selectedType || t.type === selectedType)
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

  const totalTrainingTime = filteredData.reduce((total, training) => {
    const trainingStats = computeTrainingStats(training);
    return total + (trainingStats ? trainingStats.totalTrainingDuration : 0);
  }, 0);

  const totalBreathholdTime = filteredData.reduce((total, training) => {
    const trainingStats = computeTrainingStats(training);
    return total + (trainingStats ? trainingStats.totalBreathholdDuration : 0);
  }, 0);

  // console.log(`Total Training Time: ${formatTime(totalTrainingTime)}`);
  // console.log(`Total Breathhold Time: ${formatTime(totalBreathholdTime)}`);

  //
  const selectedTrainingType = TRAINING_TYPES.find(
    (t) => t.type === selectedType
  );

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
      {/* <div className="flex flex-wrap items-center gap-2"> */}
      {/* <Tooltip>
          <TooltipTrigger>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setIsHelpDialogOpen(true)}
            >
              <CircleHelp />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Help about training types</TooltipContent>
        </Tooltip> */}

      {/* <Select
          value={selectedType}
          onValueChange={(value: TrainingType) => setSelectedType(value)}
        >
          <SelectTrigger className="w-fit">
            <SelectValue placeholder="Select training type" />
          </SelectTrigger>
          <SelectContent>
            {TRAINING_TYPES.map((training_type) => (
              <SelectItem
                key={training_type.path}
                value={training_type.type}
                disabled={training_type.disabled}
              >
                {training_type.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select> */}

      {/* <Button disabled={!selectedType} className="w-fit">
          <Link href={selectedTrainingType?.path || "#"}>Start Training</Link>
        </Button> */}

      {/* <SelectGeneric
          // disabled
          // placeholder="Filter by Category"
          defaultValue={categoryFilter}
          selectables={selectableCategories}
          onSelect={(selected: Selectable) => setCategoryFilter(selected.id)}
        /> */}

      {/* <div className="relative flex-grow min-w-[200px]">
          <Search
            className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground"
            size={18}
          />
          <Input
            placeholder="Search Comments..."
            className="pl-10 w-full"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div> */}

      {/* <Tooltip>
          <TooltipTrigger>
            <Button
              variant="outline"
              size="icon"
              onClick={() => router.push("/training/status")}
            >
              <Target />
            </Button>
          </TooltipTrigger>
          <TooltipContent>View training status</TooltipContent>
        </Tooltip> */}

      {/* <TrainingGraph trainings={filteredData} /> */}
      {/* <TrainingCoach trainings={filteredData} /> */}
      {/* </div> */}

      {/* <div className="flex gap-2 text-sm text-muted-foreground">
        <div>Sessions: {filteredData.length}</div>
        <Separator orientation="vertical" className="h-6" />
        <div>Total: {formatTimeHHMM(totalTrainingTime)}</div>
        <Separator orientation="vertical" className="h-6" />
        <div>Breathhold: {formatTimeHHMM(totalBreathholdTime)}</div>
      </div> */}

      {/* <Table>
        <TableHeader>
          <TableRow>
            <TableHead>When</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Comments</TableHead>
            <TableHead>#</TableHead>
            <TableHead>Total</TableHead>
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
              <TableRow
                key={training.id}
                onClick={() => {
                  setSelectedTraining(training);
                  setIsTrainingDetailsDialogOpen(true);
                }}
                className="cursor-pointer"
              >
                <TableCell>
                  {new Date(training.created_at).toLocaleString()}
                </TableCell>
                <TableCell>{truncate(training.category)}</TableCell>
                <TableCell>{truncate(training.comments)}</TableCell>
                <TableCell>{trainingStats.nBreathholds}</TableCell>
                <TableCell>
                  {formatTime(trainingStats.totalTrainingDuration)}
                </TableCell>
                <TableCell>
                  {formatTime(trainingStats.totalBreathholdDuration)}
                </TableCell>
                <TableCell>{formatTime(trainingStats.minTime)}</TableCell>
                <TableCell>{formatTime(trainingStats.avgTime)}</TableCell>
                <TableCell>{formatTime(trainingStats.maxTime)}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table> */}

      {/* <TrainingDetailsDialog
        initial={selectedTraining}
        open={isTrainingDetailsDialogOpen}
        onOpenChange={setIsTrainingDetailsDialogOpen}
        onSave={onSave}
        onDelete={onDelete}
      /> */}

      {/* <TrainingHelpDialog
        open={isHelpDialogOpen}
        onOpenChange={setIsHelpDialogOpen}
      /> */}
    </div>
  );
}
