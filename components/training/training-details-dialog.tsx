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
  const { experimental } = useSettings();

  const [editedTraining, setEditedTraining] = useState<
    TrainingWithMeta | undefined
  >(initial);

  const {
    showBreathingPhaseInTrainingDetails,
    setShowBreathingPhaseInTrainingDetails,
  } = useLocalStorage();

  const [selectedBreathhold, setSelectedBreathhold] = useState<{
    duration: number;
    comments: string;
  } | null>(null);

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
      label: "Duration",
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

  const trainingSessionText = `Created At : ${new Date(
    editedTraining.created_at
  ).toLocaleString()}
Type       : ${editedTraining.type}
Minimum    : ${formatTime(trainingsStats.minTime)}
Average    : ${formatTime(trainingsStats.avgTime)}
Maximum    : ${formatTime(trainingsStats.maxTime)}
Category   : ${editedTraining.category}
Comments   : ${editedTraining.comments.split("\n").join("\n             ")}
Breathholds: ${trainingsStats.nBreathholds}
${breathholdData
  .map(
    (breathhold: any, index: number) => `    ${index + 1}. ${breathhold.name}`
  )
  .join("\n")}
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

              {false && experimental?.["ui-improvements"] && (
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
                  // onClick={(bar) =>
                  //   setSelectedBreathhold({
                  //     duration: bar.duration,
                  //     comments: bar.comments,
                  //   })
                  // }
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
                          payload={[
                            {
                              ...payload[0],
                              value: formatTime(payload[0].value as number),
                            },
                            {
                              ...payload[0],
                              name: "...",
                              value: payload[0].payload.comments,
                            },
                          ]}
                          labelKey="name"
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
              <div className="capitalize">{editedTraining.type}</div>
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
                <Button variant="destructive">Delete</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Training</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete this training? This action
                    cannot be undone.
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
            <Button onClick={handleSave}>Save changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <BreathholdDetailsDialog
        open={!!selectedBreathhold}
        onOpenChange={(open) => !open && setSelectedBreathhold(null)}
        breathhold={selectedBreathhold || { duration: 0, comments: "" }}
      />
    </>
  );
}
