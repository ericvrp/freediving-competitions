"use client";

import { useState, useEffect } from "react";
import {
  YAxis,
  XAxis,
  Bar,
  ReferenceLine,
  Line,
  Legend,
  ComposedChart,
} from "recharts";
import { CalendarIcon } from "lucide-react";
import { toast } from "sonner";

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
import { AdaptiveRecoveryTraining, TrainingWithMeta } from "@/types/Training";
import { computeTrainingStats } from "@/lib/training-stats";
import { formatTime, timeStringToSeconds } from "@/components/Timer";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { BreathholdInfo } from "@/types/BreathholdInfo";

import { TrainingCategory } from "@/components/TrainingCategory";
import { CopyButton } from "@/components/copy-button";
import { Selectable, SelectGeneric } from "@/components/select-generic";
import { TRAINING_TYPES } from "@/lib/training-types";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import { DateTimetoLocaleStringWithoutSeconds } from "@/lib/dates";
import { DEFAULT_SETTINGS } from "@/lib/default-settings";
import { type OximeterSample, type OximeterMetricType } from "@/types/Oximeter";
import {
  lowestMeasurementAsString,
  lowestMeasurement,
  DEFAULT_MINIMUM,
} from "@/lib/oximeter";
import { SelectViewMode } from "../select-view-mode";
import { useLocalStorage } from "@/hooks/use-local-storage";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { Tooltip, TooltipTrigger } from "../ui/tooltip";
import { cn } from "@/lib/utils";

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
  const [editedTraining, setEditedTraining] = useState<
    TrainingWithMeta | undefined
  >(initial);

  const [selectedBreathholdIndex, setSelectedBreathholdIndex] = useState<
    number | null
  >(null);

  const { viewMode } = useLocalStorage();

  //
  useEffect(() => {
    // console.log(JSON.stringify(initial, null, 2));
    setEditedTraining(initial);
  }, [initial]);

  //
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

  const updateTrainingCreatedAtDate = (date: Date | undefined) => {
    if (!editedTraining || !date) return;

    date.setHours(Number(hours), Number(minutes));

    setEditedTraining({
      ...editedTraining,
      created_at: date.toISOString(),
    });
  };

  const updateTrainingCreatedAtTime = (time: string) => {
    if (!editedTraining || !time) return;

    const [hours, minutes] = time.split(":").map(Number);
    created_at.setHours(hours, minutes, 0);

    setEditedTraining({
      ...editedTraining,
      created_at: created_at.toISOString(),
    });
  };

  const updateTrainingType = (selectable: Selectable) => {
    if (!editedTraining) return;

    const selectedType = TRAINING_TYPES.find((t) => t.type === selectable.id);

    if (selectedType) {
      console.log(
        `updateTrainingType ${editedTraining.type} -> (${selectedType.type})}`
      );

      setEditedTraining({
        ...editedTraining,
        type: selectedType.type,
      });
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

  //
  const getRecoveryTime = (breathholdInfo: BreathholdInfo) => {
    if (typeof breathholdInfo.recovery !== "undefined") {
      return breathholdInfo.recovery;
    }

    switch (editedTraining.type) {
      case "adaptive recovery":
        return (
          breathholdInfo.duration * DEFAULT_SETTINGS.adaptiveRecoveryFactor
        );

      case "minimal recovery":
      case "manual":
        return DEFAULT_SETTINGS.minimalRecoveryDuration;

      default:
        console.error(`unknown training type: ${editedTraining.type}`);
        return 0;
    }
  };

  //
  const created_at = new Date(editedTraining?.created_at || "");
  const hours = created_at.getHours().toString().padStart(2, "0");
  const minutes = created_at.getMinutes().toString().padStart(2, "0");
  const hhmm = `${hours}:${minutes}`;

  // Parse breathhold data for the chart
  const breathholdDataBlock: AdaptiveRecoveryTraining = JSON.parse(
    editedTraining.data
  );
  const breathholds: BreathholdInfo[] = breathholdDataBlock.breathholdInfo;

  // XXX we can simplify the following
  type BreathholdData = {
    name: string;
    breathhold: number;
    recovery: number;
    comments: string;
    samples: OximeterSample[];
    lowestSpo2?: number;
    lowestHr?: number;
    lowestPi?: number;
  };

  const breathholdDataWithoutInitialTimerSetting: BreathholdData[] = [];
  breathholds.forEach((bh: BreathholdInfo, index: number) => {
    const samples = bh.samples || [];
    const lowestSpo2 = lowestMeasurement(samples, "spo2");
    const lowestHr = lowestMeasurement(samples, "hr");
    const lowestPi = lowestMeasurement(samples, "pi");

    breathholdDataWithoutInitialTimerSetting.push({
      name: formatTime(bh.duration),
      breathhold: bh.duration,
      recovery: index === breathholds.length - 1 ? 0 : getRecoveryTime(bh),
      comments: bh.comments,
      samples: samples,
      lowestSpo2: lowestSpo2 !== DEFAULT_MINIMUM ? lowestSpo2 : undefined,
      lowestHr: lowestHr !== DEFAULT_MINIMUM ? lowestHr : undefined,
      lowestPi: lowestPi !== DEFAULT_MINIMUM ? lowestPi : undefined,
    });
  });

  const breathholdData: BreathholdInfo[] = [];
  breathholdDataWithoutInitialTimerSetting.forEach((b: any) =>
    breathholdData.push(b)
  );

  //
  const selectableTrainingTypes = TRAINING_TYPES.map((type) => ({
    id: type.type,
    name: type.title,
    disabled: type.disabled,
  }));

  const selectedBreathholdInfo: BreathholdInfo =
    selectedBreathholdIndex !== null
      ? JSON.parse(editedTraining.data).breathholdInfo[selectedBreathholdIndex]
      : { duration: 0, recovery: 0, comments: "", samples: [] };
  // console.log(
  //   "selectedBreathholdInfo",
  //   selectedBreathholdIndex,
  //   JSON.stringify(selectedBreathholdInfo)
  // );

  // const trainingType =
  //   editedTraining.type === "minimal recovery"
  //     ? "fixed recovery time"
  //     : editedTraining.type;
  // // editedTraining.type === "minimal recovery" && getRecoveryTime(0) > 0
  // //   ? `fixed recovery time of ${formatTime(getRecoveryTime(0))}`
  // //   : editedTraining.type;
  // Type       : ${trainingType}

  const hasMeasurements = breathholdDataWithoutInitialTimerSetting.some(
    (bh) => bh.samples && bh.samples.length > 0
  );

  const trainingSessionText = `Training   : ${DateTimetoLocaleStringWithoutSeconds(
    created_at
  )}
Minimum    : ${formatTime(trainingsStats.minTime)}
Average    : ${formatTime(trainingsStats.avgTime)}
Maximum    : ${formatTime(trainingsStats.maxTime)}
Category   : ${editedTraining.category}
   | Duration | Recovery ${
     hasMeasurements ? "|  SpO2 |  HR |   PI " : ""
   }| Comments
-- | -------- | -------- ${
    hasMeasurements ? "| ------| --- | ---- " : ""
  }| --------
${breathholdDataWithoutInitialTimerSetting
  .map((breathhold: any, index: number) => {
    const hasOximeterData = breathhold.samples && breathhold.samples.length > 0;
    return `${(index + 1).toString().padStart(2, " ")} |     ${
      breathhold.name
    } |     ${breathhold.recovery ? formatTime(breathhold.recovery) : `    `} ${
      hasOximeterData
        ? `| ${lowestMeasurementAsString(
            breathhold.samples,
            "spo2",
            "%"
          ).padStart(5, " ")} | ${lowestMeasurementAsString(
            breathhold.samples,
            "hr"
          ).padStart(3, " ")} | ${lowestMeasurementAsString(
            breathhold.samples,
            "pi",
            "%",
            1
          ).padStart(4, " ")} `
        : ""
    }| ${breathhold.comments}`;
  })
  .join("\n")}
${editedTraining.comments.split("\n").join("\n             ")}`;

  //
  const ChartView = () => {
    const chartConfig: ChartConfig = {
      breathhold: {
        label: "Breathhold",
        color: "rgb(99, 102, 241)",
      },
      recovery: {
        label: "Recovery",
        color: "rgb(128, 128, 128)",
      },
      //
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
      // Oximeter metrics
      spo2: {
        label: "SpO2 (%)",
        color: "rgb(239, 68, 68)", // Red
      },
      hr: {
        label: "Heart Rate (BPM)",
        color: "rgb(59, 130, 246)", // Blue
      },
      pi: {
        label: "Perfusion Index (%)",
        color: "rgb(34, 197, 94)", // Green
      },
    };

    return (
      <ChartContainer config={chartConfig}>
        <ComposedChart data={breathholdData}>
          <XAxis
            dataKey="name"
            // label={{
            //   value: "Breathhold Number",
            //   position: "bottom",
            // }}
          />
          <YAxis
            yAxisId="duration"
            label={{
              value: "Duration",
              angle: -90,
              position: "insideLeft",
            }}
            tickFormatter={(value) => formatTime(value)}
          />
          {hasMeasurements && (
            <>
              <YAxis
                yAxisId="spo2"
                orientation="right"
                domain={[0, 100]}
                label={{
                  value: "SpO2 (%)",
                  angle: 90,
                  position: "insideRight",
                }}
              />
              <YAxis
                yAxisId="hr"
                orientation="right"
                domain={[0, 100]}
                hide={true}
              />
              <YAxis
                yAxisId="pi"
                orientation="right"
                domain={[0, 10]}
                hide={true}
              />
            </>
          )}
          <Bar
            dataKey="breathhold"
            name="Duration"
            fill="var(--color-breathhold)"
            style={{ transform: "none" }}
            isAnimationActive={false}
            onClick={(_bar, index) => {
              setSelectedBreathholdIndex(index);
            }}
            className="cursor-pointer"
            yAxisId="duration"
          />
          <Bar
            dataKey="recovery"
            name="Recovery"
            fill="var(--color-recovery)"
            style={{ transform: "none" }}
            isAnimationActive={false}
            yAxisId="duration"
          />
          {hasMeasurements && (
            <>
              <Line
                type="monotone"
                dataKey="lowestSpo2"
                name="SpO2%"
                stroke="var(--color-spo2)"
                strokeWidth={2}
                dot={false}
                // connectNulls={true}
                isAnimationActive={false}
                yAxisId="spo2"
              />
              <Line
                type="monotone"
                dataKey="lowestHr"
                name="HR"
                stroke="var(--color-hr)"
                strokeWidth={2}
                dot={false}
                // connectNulls={true}
                isAnimationActive={false}
                yAxisId="hr"
              />
              <Line
                type="monotone"
                dataKey="lowestPi"
                name="PI%"
                stroke="var(--color-pi)"
                strokeWidth={2}
                dot={false}
                // connectNulls={true}
                isAnimationActive={false}
                yAxisId="pi"
              />
            </>
          )}
          <ReferenceLine
            y={trainingsStats.minTime}
            stroke="var(--color-min)"
            strokeDasharray="3 3"
            label="Minimum Duration"
            yAxisId="duration"
          />
          <ReferenceLine
            y={trainingsStats.avgTime}
            stroke="var(--color-avg)"
            strokeDasharray="3 3"
            label="Average Duration"
            yAxisId="duration"
          />
          <ReferenceLine
            y={trainingsStats.maxTime}
            stroke="var(--color-max)"
            strokeDasharray="3 3"
            label="Maximum Duration"
            yAxisId="duration"
          />
          <ChartTooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const tooltipPayload = [
                  {
                    ...payload[0],
                    value: payload[0].value
                      ? formatTime(payload[0].value as number)
                      : "-",
                  },
                  {
                    ...payload[0],
                    color: "var(--color-recovery)",
                    name: "Recovery",
                    value: payload[0].payload.recovery
                      ? formatTime(payload[0].payload.recovery)
                      : "-",
                  },
                ];

                // Add lowest SpO2 if available
                if (payload[0].payload.lowestSpo2) {
                  tooltipPayload.push({
                    ...payload[0],
                    color: "var(--color-spo2)",
                    name: "Lowest SpO2",
                    value: `${payload[0].payload.lowestSpo2}%`,
                  });
                }

                // Add lowest HR if available
                if (payload[0].payload.lowestHr) {
                  tooltipPayload.push({
                    ...payload[0],
                    color: "var(--color-hr)",
                    name: "Lowest HR",
                    value: `${payload[0].payload.lowestHr} BPM`,
                  });
                }

                // Add lowest PI if available
                if (payload[0].payload.lowestPi) {
                  tooltipPayload.push({
                    ...payload[0],
                    color: "var(--color-pi)",
                    name: "Lowest PI",
                    value: `${payload[0].payload.lowestPi.toFixed(1)}%`,
                  });
                }

                // Add comments if available
                if (payload[0].payload.comments) {
                  tooltipPayload.push({
                    ...payload[0],
                    color: "", // hide the colored square in front
                    name: payload[0].payload.comments,
                    value: "", // no value to display
                  });
                }

                return (
                  <ChartTooltipContent
                    active={active}
                    hideLabel={true}
                    className="w-48"
                    payload={tooltipPayload}
                  />
                );
              }
              return null;
            }}
          />
          <Legend />
        </ComposedChart>
      </ChartContainer>
    );
  };

  //
  const TableView = () => {
    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Duration</TableHead>
            <TableHead>Recovery</TableHead>
            <TableHead>Comments</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {breathholds.map((trainingSession, trainingSessionIndex) => {
            const duration = formatTime(trainingSession.duration);
            const recovery = formatTime(
              typeof trainingSession.recovery === "undefined"
                ? DEFAULT_SETTINGS.minimalRecoveryDuration
                : trainingSession.recovery
            );

            return (
              <TableRow key={trainingSessionIndex}>
                <TableCell
                  className={cn(!isValidTime(recovery) && "text-red-500")}
                >
                  <Input
                    type="text"
                    value={duration}
                    onChange={(e) => {
                      const breathholdInfo = JSON.parse(
                        editedTraining.data
                      ).breathholdInfo;
                      breathholdInfo[trainingSessionIndex] = {
                        ...trainingSession,
                        duration: timeStringToSeconds(e.target.value),
                      };
                      setEditedTraining({
                        ...editedTraining,
                        data: JSON.stringify({ breathholdInfo }),
                      });
                    }}
                  />
                </TableCell>
                <TableCell
                  className={cn(!isValidTime(recovery) && "text-red-500")}
                >
                  <Input
                    type="text"
                    value={recovery}
                    onChange={(e) => {
                      const breathholdInfo = JSON.parse(
                        editedTraining.data
                      ).breathholdInfo;
                      breathholdInfo[trainingSessionIndex] = {
                        ...trainingSession,
                        recovery: timeStringToSeconds(e.target.value),
                      };
                      setEditedTraining({
                        ...editedTraining,
                        data: JSON.stringify({ breathholdInfo }),
                      });
                    }}
                  />
                </TableCell>
                <TableCell>
                  <Input
                    type="text"
                    value={trainingSession.comments}
                    onChange={(e) => {
                      const breathholdInfo = JSON.parse(
                        editedTraining.data
                      ).breathholdInfo;
                      breathholdInfo[trainingSessionIndex] = {
                        ...trainingSession,
                        comments: e.target.value,
                      };
                      setEditedTraining({
                        ...editedTraining,
                        data: JSON.stringify({ breathholdInfo }),
                      });
                    }}
                  />
                </TableCell>
                <TableCell></TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    );
  };

  //
  const isValidTime = (time: string): boolean => {
    // console.log("isValidTime", time, timeStringToSeconds(time));
    return timeStringToSeconds(time) > 0;
  };

  //
  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          onOpenAutoFocus={(e) => e.preventDefault()} // Prevents auto-focus
          onPointerDownOutside={(e) => {
            e.preventDefault();
          }}
          className="max-w-screen-md --max-h-[80vh] overflow-y-auto select-none"
        >
          <DialogHeader>
            <DialogTitle className="flex justify-between pr-6">
              <span>Training Details</span>

              <div className="flex gap-2">
                {/* <SelectViewMode /> */}

                <CopyButton
                  text={trainingSessionText}
                  tooltipText="Copy training session to clipboard"
                />
              </div>
            </DialogTitle>
          </DialogHeader>

          {viewMode === "Chart" && <ChartView />}
          {viewMode === "Table" && <TableView />}

          <div className="flex flex-wrap gap-2 text-sm justify-around">
            <Popover modal={true}>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-fit">
                  <CalendarIcon />
                  {DateTimetoLocaleStringWithoutSeconds(created_at)}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={created_at}
                  onSelect={updateTrainingCreatedAtDate}
                  initialFocus
                />
                <Input
                  type="time"
                  value={hhmm}
                  onChange={(e) => updateTrainingCreatedAtTime(e.target.value)}
                />
              </PopoverContent>
            </Popover>
            {/* <SelectGeneric
              placeholder="Select..."
              selectables={selectableTrainingTypes}
              defaultValue={editedTraining.type}
              onSelect={updateTrainingType}
            /> */}
            <TrainingCategory
              categories={categories}
              defaultCategory={editedTraining.category}
              onChange={(category: string) => updateTrainingCategory(category)}
            />
            {/* Forces line break */}
            {/* <div className="w-full"></div> */}
            {/* <div>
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
            </div> */}
          </div>

          <Textarea
            id="comments"
            value={editedTraining.comments}
            onChange={(e) => updateTrainingComments(e.target.value)}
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
          key={`breathhold-details-${selectedBreathholdIndex}`}
          open={selectedBreathholdIndex !== null}
          onOpenChange={(open) => !open && setSelectedBreathholdIndex(null)}
          breathholdInfo={selectedBreathholdInfo}
          breathholdIndex={selectedBreathholdIndex}
          breathholdCount={breathholdData.length}
          setSelectedBreathholdIndex={setSelectedBreathholdIndex}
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
          onSaveBreathhold={(updatedBreathhold: BreathholdInfo) => {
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
