"use client";

import { toast } from "sonner";
import { usePathname, useRouter } from "next/navigation";

import { createClient } from "@/lib/supabase/client";
import { TrainingWithMeta } from "@/types/Training";
import { formatTime, formatTimeHHMM } from "@/components/Timer";
import { computeTrainingStats } from "@/lib/training-stats";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { TrainingDetailsDialog } from "@/components/training/training-details-dialog";
import { useEffect, useState } from "react";
import FilteredTrainingSessions from "@/components/training/FilteredTrainingSessions";
import { useAuth } from "@/hooks/use-auth";
import { useLocalStorage } from "@/hooks/use-local-storage";
import {
  Tooltip,
  // TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";
// import { SelectTrainingTypeForTraining } from "@/components/training/SelectTrainingTypeForTraining";
// import { TRAINING_TYPES } from "@/lib/training-types";
import { DateTimeStringtoLocaleStringWithoutSeconds } from "@/lib/dates";
import { TrainingHelpDialog } from "@/components/training/training-help-dialog";
// import { EMOJI } from "@/lib/constants";
import Delay from "@/components/delay";
import { getPartyTime, PartyTimeResult } from "@/lib/partytime";
import VisualEffectsRenderer from "@/components/visual-effects-renderer";
import { useSettings } from "@/hooks/use-settings";

//
const supabase = createClient();

//
export default function TrainingHistoryPage() {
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

  const [trainingSessions, setTrainingSessions] = useState<TrainingWithMeta[]>(
    []
  );
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    // Set the last visited page URL when the component mounts
    setLastVisitedPageUrl(pathname);
  }, [pathname, setLastVisitedPageUrl]); // Dependencies

  useEffect(() => {
    if (!trainingSessions.length || isPartyTimeUpToDate) return;

    // we have training data and partytime needs updating
    setPartyTime(getPartyTime(trainingSessions, partyTimeSettings));
    setIsPartyTimeUpToDate(true);
  }, [isPartyTimeUpToDate, trainingSessions, partyTimeSettings]);

  //
  // const onAdd = async (newTraining: Training) => {
  //   const { data, error } = await supabase
  //     .from("training")
  //     .insert([newTraining])
  //     .select("*")
  //     .single();

  //   // Update local state
  //   setTrainingSessions([data, ...trainingSessions]);
  //   setIsPartyTimeUpToDate(false);

  //   toast.success("Session added");
  // };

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
      setTrainingSessions((prevTrainingSessions) =>
        prevTrainingSessions.map((trainingSession) =>
          trainingSession.id === editedTraining.id
            ? editedTraining
            : trainingSession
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
      setTrainingSessions((prevTrainingSessions) =>
        prevTrainingSessions.filter(
          (trainingSession) => trainingSession.id !== id
        )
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

  const totalBreathholdTime = trainingSessions.reduce(
    (total, trainingSession) => {
      const trainingStats = computeTrainingStats(trainingSession);
      return (
        total + (trainingStats ? trainingStats.totalBreathholdDuration : 0)
      );
    },
    0
  );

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
          {/* <Tooltip>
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

          <Tooltip>
            <TooltipTrigger>
              <Button
                variant="outline"
                size="icon"
                onClick={() => router.push("/training/progress")}
              >
                {EMOJI.TRAINING_PROGRESS}
              </Button>
            </TooltipTrigger>
            <TooltipContent>Show progress graph</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger>
              <Button
                variant="outline"
                size="icon"
                onClick={() => router.push("/training/coach")}
              >
                {EMOJI.TRAINING_COACH}
              </Button>
            </TooltipTrigger>
            <TooltipContent>Talk with your coach</TooltipContent>
          </Tooltip> */}
        </div>

        {/* Render the components here */}
        {/* <SelectTrainingTypeForTraining
          trainingTypes={TRAINING_TYPES}
          onAdd={onAdd}
        /> */}

        <FilteredTrainingSessions
          onSetFilteredTrainingSessions={setTrainingSessions}
          onSetCategories={setCategories}
        />
      </div>

      {/* table information */}
      {trainingSessions.length > 0 ? (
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
            <div>Sessions: {trainingSessions.length}</div>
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
              {trainingSessions.map((trainingSession) => {
                const trainingStats = computeTrainingStats(trainingSession);
                if (!trainingStats) return null;

                return (
                  <Tooltip key={trainingSession.id}>
                    <TooltipTrigger asChild>
                      <TableRow
                        onClick={() => {
                          setSelectedTraining(trainingSession);
                          setIsTrainingDetailsDialogOpen(true);
                        }}
                        className="cursor-pointer"
                      >
                        <TableCell>
                          {DateTimeStringtoLocaleStringWithoutSeconds(
                            trainingSession.created_at
                          )}
                        </TableCell>
                        {/* <TableCell>
                          {truncate(training.type.split(" ")[0])}
                        </TableCell> */}
                        <TableCell>
                          {truncate(trainingSession.category)}
                        </TableCell>
                        <TableCell>
                          {truncate(trainingSession.comments)}
                        </TableCell>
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
            categories={categories}
            open={isTrainingDetailsDialogOpen}
            onOpenChange={setIsTrainingDetailsDialogOpen}
            onSave={onSave}
            onDelete={onDelete}
          />
        </>
      ) : (
        <Delay>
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
