"use client";

import { useState, useEffect } from "react";
import { BreathholdDetailsDialog } from "./breathhold-details";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { TrainingWithMeta } from "@/types/Training";
import { computeTrainingStats } from "@/lib/training-stats";
import { formatTime } from "@/components/Timer";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { BreathholdInfo } from "@/types/BreathholdInfo";
import {
  BarChart,
  YAxis,
  XAxis,
  Bar,
  ReferenceLine,
  ResponsiveContainer,
} from "recharts";
import { Switch } from "@/components/ui/switch";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useSettings } from "@/hooks/use-settings";
import { TrainingCategory } from "@/components/TrainingCategory";
import { CopyButton } from "@/components/copy-button";
import { toast } from "sonner";

interface TrainingDetailsDialogProps {
  initial?: TrainingWithMeta;
  categories: string[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (editedTraining: TrainingWithMeta) => void;
  onDelete: (id: string) => void;
}

export function TrainingDetailsDialog({
  initial,
  categories,
  open,
  onOpenChange,
  onSave,
  onDelete,
}: TrainingDetailsDialogProps) {
  const settings = useSettings();

  const [editedTraining, setEditedTraining] = useState<
    TrainingWithMeta | undefined
  >(initial);

  const {
    showBreathingPhaseInTrainingDetails,
    setShowBreathingPhaseInTrainingDetails,
  } = useLocalStorage();

  const [selectedBreathholdIndex, setSelectedBreathholdIndex] = useState<
    number | null
  >(null);

  useEffect(() => {
    setEditedTraining(initial);
  }, [initial]);

  const trainingsStats = editedTraining
    ? computeTrainingStats(editedTraining)
    : null;

  if (!editedTraining || !trainingsStats) {
    return null;
  }

  const handleSave = () => {
    if (editedTraining) {
      onSave(editedTraining);
    }
  };

  const handleDelete = () => {
    if (editedTraining) {
      onDelete(editedTraining.id);
      onOpenChange(false);
    }
  };

  const updateTrainingCategory = (category: string) => {
    if (!editedTraining) return;

    setEditedTraining({
      ...editedTraining,
      category,
    });
  };

  const updateTrainingComments = (comments: string) => {
    if (!editedTraining) return;

    setEditedTraining({
      ...editedTraining,
      comments,
    });
  };

  // Parse breathhold data for the chart
  const breathholdData = JSON.parse(editedTraining.data).breathholdInfo.map(
    (bh: BreathholdInfo) => ({
      name: formatTime(bh.duration),
      duration: bh.duration,
      comments: bh.comments,
    })
  );

  const chartConfig = {
    duration: {
      label: "Breathhold",
      color: "rgb(99, 102, 241)",
    },
    min: {
      label: "Minimum",
      color: "rgb(59, 130, 246)",
    },
    avg: {
      label: "Average",
      color: "rgb(34, 197, 94)",
    },
    max: {
      label: "Maximum",
      color: "rgb(239, 68, 68)",
    },
    // comments: {
    //   label: "Comments",
    //   color: "rgb(128, 128, 128)",
    // },
  };

  // TODO: storing this in the training data and not (only) in settings.minimalRecoveryDuration
  const recoveryType =
    editedTraining.type === "minimal recovery"
      ? `${formatTime(settings.minimalRecoveryDuration)} recovery time`
      : editedTraining.type;

  const trainingSessionText = `Created At : ${new Date(
    editedTraining.created_at
  ).toLocaleString()}
Type       : ${recoveryType}
Minimum    : ${formatTime(trainingsStats.minTime)}
Average    : ${formatTime(trainingsStats.avgTime)}
Maximum    : ${formatTime(trainingsStats.maxTime)}
Category   : ${editedTraining.category}
Breathholds: ${breathholdData
    .map(
      (breathhold: any, index: number) =>
        `${index + 1}. ${breathhold.name}${
          breathhold.comments ? ` (${breathhold.comments})` : ``
        }`
    )
    .join("\n             ")}
Comments   : ${editedTraining.comments.split("\n").join("\n             ")}
`;

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-screen-md --max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex justify-between pr-6">
              <span>Training Details</span>

              <CopyButton
                text={trainingSessionText}
                tooltipText="Copy training session to clipboard"
              />

              {false && settings.experimental?.["ui-improvements"] && (
                <span className="space-x-2 pr-6">
                  <span>Show breathing phase</span>
                  <Switch
                    checked={showBreathingPhaseInTrainingDetails}
                    onCheckedChange={setShowBreathingPhaseInTrainingDetails}
                  />
                </span>
              )}
            </DialogTitle>
          </DialogHeader>

          <ChartContainer config={chartConfig}>
            <ResponsiveContainer>
              <BarChart data={breathholdData}>
                <XAxis
                  dataKey="name"
                  label={{
                    value: "Breathhold Number",
                    position: "bottom",
                  }}
                />
                <YAxis
                  label={{
                    value: "Duration",
                    angle: -90,
                    position: "insideLeft",
                  }}
                  tickFormatter={(value) => formatTime(value)}
                />
                <Bar
                  dataKey="duration"
                  fill="var(--color-duration)"
                  style={{ transform: "none" }}
                  isAnimationActive={false}
                  activeBar={true}
                  onClick={(_bar, index) => {
                    if (!settings.experimental["ui-improvements"]) return;
                    setSelectedBreathholdIndex(index);
                  }}
                />
                <ReferenceLine
                  y={trainingsStats.minTime}
                  stroke="var(--color-min)"
                  strokeDasharray="3 3"
                  label="Min"
                />
                <ReferenceLine
                  y={trainingsStats.avgTime}
                  stroke="var(--color-avg)"
                  strokeDasharray="3 3"
                  label="Avg"
                />
                <ReferenceLine
                  y={trainingsStats.maxTime}
                  stroke="var(--color-max)"
                  strokeDasharray="3 3"
                  label="Max"
                />
                <ChartTooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <ChartTooltipContent
                          active={active}
                          hideLabel={true}
                          className="w-40"
                          payload={[
                            {
                              ...payload[0],
                              value: formatTime(payload[0].value as number),
                            },
                            {
                              ...payload[0],
                              color: "", // hide the colored square in front
                              name: payload[0].payload.comments || "...",
                              value: "", // no value to display
                            },
                          ]}
                        />
                      );
                    }
                    return null;
                  }}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>

          <div className="grid grid-cols-3 gap-2 text-sm">
            <div>
              <div className="font-medium">Created At</div>
              <div>{new Date(editedTraining.created_at).toLocaleString()}</div>
            </div>
            <div>
              <div className="font-medium">Type</div>
              <div className="capitalize">{recoveryType}</div>
            </div>
            <div>
              <div className="font-medium">Breathholds</div>
              <div>{trainingsStats.nBreathholds}</div>
            </div>
            <div>
              <div className="font-medium">Minimum</div>
              <div>{formatTime(trainingsStats.minTime)}</div>
            </div>
            <div>
              <div className="font-medium">Average</div>
              <div>{formatTime(trainingsStats.avgTime)}</div>
            </div>
            <div>
              <div className="font-medium">Maximum</div>
              <div>{formatTime(trainingsStats.maxTime)}</div>
            </div>
          </div>

          <TrainingCategory
            categories={categories}
            defaultCategory={editedTraining.category}
            onChange={(category: string) => updateTrainingCategory(category)}
          />

          <Textarea
            id="comments"
            value={editedTraining.comments}
            onChange={(e) => updateTrainingComments(e.target.value)}
            // rows={2}
          />

          <DialogFooter>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">Delete Session</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Training</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete this training sessions?
                    <br />
                    This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDelete}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save Session</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {selectedBreathholdIndex !== null && (
        <BreathholdDetailsDialog
          open={selectedBreathholdIndex !== null}
          onOpenChange={(open) => !open && setSelectedBreathholdIndex(null)}
          breathhold={
            selectedBreathholdIndex !== null
              ? JSON.parse(editedTraining.data).breathholdInfo[
                  selectedBreathholdIndex
                ]
              : { duration: 0, comments: "" }
          }
          allowBreathholdDelete={breathholdData.length > 1}
          onDeleteBreathhold={() => {
            if (!editedTraining || selectedBreathholdIndex === null) return;

            const breathholdInfo = JSON.parse(
              editedTraining.data
            ).breathholdInfo;
            breathholdInfo.splice(selectedBreathholdIndex, 1);

            setEditedTraining({
              ...editedTraining,
              data: JSON.stringify({ breathholdInfo }),
            });

            setSelectedBreathholdIndex(null);

            toast.success(
              "Breathhold deleted. Don't forget to save the training session!"
            );
          }}
          onSaveBreathhold={(updatedBreathhold) => {
            if (!editedTraining || selectedBreathholdIndex === null) return;

            const breathholdInfo = JSON.parse(
              editedTraining.data
            ).breathholdInfo;
            breathholdInfo[selectedBreathholdIndex] = updatedBreathhold;

            setEditedTraining({
              ...editedTraining,
              data: JSON.stringify({ breathholdInfo }),
            });

            setSelectedBreathholdIndex(null);

            toast.success(
              "Breathhold saved. Don't forget to save the training session!"
            );
          }}
          onDuplicateBreathhold={() => {
            if (!editedTraining || selectedBreathholdIndex === null) return;

            const breathholdInfo = JSON.parse(
              editedTraining.data
            ).breathholdInfo;
            const breathholdToDuplicate =
              breathholdInfo[selectedBreathholdIndex];
            breathholdInfo.splice(selectedBreathholdIndex + 1, 0, {
              ...breathholdToDuplicate,
            });

            setEditedTraining({
              ...editedTraining,
              data: JSON.stringify({ breathholdInfo }),
            });

            setSelectedBreathholdIndex(null);

            toast.success(
              "Breathhold duplicated. Don't forget to save the training session!"
            );
          }}
        />
      )}
    </>
  );
}
