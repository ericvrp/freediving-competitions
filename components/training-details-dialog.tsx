"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Training } from "@/types/Training";
import { parseTrainingData } from "@/lib/training-stats";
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
  Bar,
  ReferenceLine,
  ResponsiveContainer,
} from "recharts";

type TrainingWithMeta = Training & {
  id: string;
  created_at: string;
};

interface TrainingDetailsDialogProps {
  initial?: TrainingWithMeta;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (editedTraining: TrainingWithMeta) => void;
}

export function TrainingDetailsDialog({
  initial,
  open,
  onOpenChange,
  onSave,
}: TrainingDetailsDialogProps) {
  const [editedTraining, setEditedTraining] = useState<
    TrainingWithMeta | undefined
  >(initial);
  const parsedTraining = editedTraining
    ? parseTrainingData(editedTraining)
    : null;

  useEffect(() => {
    setEditedTraining(initial);
  }, [initial]);

  if (!editedTraining || !parsedTraining) {
    return null;
  }

  const handleSave = () => {
    if (editedTraining) {
      onSave(editedTraining);
    }
  };

  const updateTrainingComments = (comments: string) => {
    if (!editedTraining) return;

    const updatedParsedTraining = {
      ...parsedTraining,
      trainingComments: comments,
    };

    setEditedTraining({
      ...editedTraining,
      data: JSON.stringify(updatedParsedTraining),
    });
  };

  // Parse breathhold data for the chart
  const breathholdData = JSON.parse(editedTraining.data).breathholdInfo.map(
    (bh: BreathholdInfo, index: number) => ({
      name: `#${index + 1}`,
      duration: bh.duration,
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
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle>Edit Training Details</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <label htmlFor="comments" className="text-sm font-medium">
              Comments
            </label>
            <Textarea
              id="comments"
              value={parsedTraining.trainingComments}
              onChange={(e) => updateTrainingComments(e.target.value)}
              rows={4}
            />
          </div>
          <div className="h-[300px] w-full">
            <ChartContainer config={chartConfig}>
              <ResponsiveContainer>
                <BarChart data={breathholdData}>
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
                  />
                  <ReferenceLine
                    y={parsedTraining.minTime}
                    stroke="var(--color-min)"
                    strokeDasharray="3 3"
                    label="Min"
                  />
                  <ReferenceLine
                    y={parsedTraining.avgTime}
                    stroke="var(--color-avg)"
                    strokeDasharray="3 3"
                    label="Avg"
                  />
                  <ReferenceLine
                    y={parsedTraining.maxTime}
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
          </div>
          <div className="grid grid-cols-3 gap-4 text-sm pt-4">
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
              <div>{parsedTraining.numBreathholds}</div>
            </div>
            <div>
              <div className="font-medium">Minimum</div>
              <div>{formatTime(parsedTraining.minTime)}</div>
            </div>
            <div>
              <div className="font-medium">Average</div>
              <div>{formatTime(parsedTraining.avgTime)}</div>
            </div>
            <div>
              <div className="font-medium">Maximum</div>
              <div>{formatTime(parsedTraining.maxTime)}</div>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
