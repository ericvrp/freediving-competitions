import {
  TrainingPhase,
  TrainingWithMeta,
  type ActivityFactor,
} from "@/types/Training";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { computeTrainingPeriodStats } from "@/lib/training-period-stats";
import { TrainingStatusHelpDialog } from "./training-status-help-dialog";
import { formatTimeHHMM } from "../Timer";
import { SelectGeneric } from "../select-generic";
import { useLocalStorage } from "@/hooks/use-local-storage";

/*

  1. Base/Foundation Phase (8-12 weeks)

    Focus on building aerobic capacity and general strength
    Higher volume, lower intensity workouts
    Emphasis on proper form and technique development

  2. Build Phase (6-8 weeks)

    Increasing workout intensity while maintaining volume
    Introduction of sport-specific training
    More complex movement patterns and exercises

  3. Peak/Specialization Phase (4-6 weeks)

    Highest intensity training
    Reduced volume to prevent fatigue
    Sport-specific skill refinement
    Competition preparation

  4. Competition Phase (varies by sport)

    Maintenance of peak fitness
    Focus on race/game strategy
    Tapering before key events
    Recovery between competitions

  5. Tapering Phase 

    Maintain high quality (intense) training
    Reduce training volume
    Focus on race/game strategy categories

  6. Recovery/Transition Phase (2-4 weeks)

    Active rest and light training
    Mental refreshment
    Injury rehabilitation if needed
    Planning for next season
*/
const TRAINING_PHASES = [
  { id: "base", name: "Base/Foundation Phase" },
  { id: "build", name: "Build Phase" },
  { id: "specialization", name: "Peak/Specialization Phase" },
  { id: "competition", name: "Competition Phase" },
  { id: "tapering", name: "Tapering Phase" },
  { id: "recovery", name: "Recovery/Transition Phase" },
];

const TRAINING_PHASE_FACTOR: Record<TrainingPhase, ActivityFactor> = {
  base: { quality: 0.5, quantity: 0.5, categories: 0.5 },
  build: { quality: 0.7, quantity: 0.7, categories: 0.7 },
  specialization: { quality: 0.9, quantity: 1.0, categories: 0.8 },
  competition: { quality: 1.2, quantity: 1.2, categories: 1.0 },
  tapering: { quality: 1.1, quantity: 0.5, categories: 0.1 },
  recovery: { quality: 0.3, quantity: 0.4, categories: 1.0 },
};

//
const STATUS_OFFSET_HOURS = 4; // we pretend it's already this many hours later so the user can see what they needs to do in their upcoming training
const STATUS_DAYS = 7;
const REFERENCE_DAYS = 30 - STATUS_DAYS;

//
const USE_VIDEO_IFRAME = false;
const VIDEO_USE_CLIPPATH = true;
// const VIDEO_OPACITY = 1.0;

const QUALITY_RING_COLOR = "red";
const QUALITY_RING_ENDCOLOR = "orange";
const QUALITY_LEGEND_COLOR = "bg-red-600";

const QUANTITY_RING_COLOR = "white";
const QUANTITY_RING_ENDCOLOR = "gray";
const QUANTITY_LEGEND_COLOR = "bg-white";

const CATEGORIES_RING_COLOR = "blue";
const CATEGORIES_RING_ENDCOLOR = "green";
const CATEGORIES_LEGEND_COLOR = "bg-blue-900";

//
export const TrainingStatus = ({
  trainings,
}: {
  trainings: TrainingWithMeta[];
}) => {
  const { trainingPhase, setTrainingPhase } = useLocalStorage();
  const targetFactor = TRAINING_PHASE_FACTOR[trainingPhase];

  //
  const _startOfStatusDays = new Date();
  _startOfStatusDays.setDate(_startOfStatusDays.getDate() - STATUS_DAYS);
  _startOfStatusDays.setHours(
    _startOfStatusDays.getHours() + STATUS_OFFSET_HOURS
  );
  const trainingsStatusDays = trainings.filter(
    (training) => new Date(training.created_at) >= _startOfStatusDays
  );
  const statsStatusDays = computeTrainingPeriodStats(trainingsStatusDays);

  //
  const _startOfReferenceDays = new Date();
  _startOfReferenceDays.setDate(
    _startOfReferenceDays.getDate() - STATUS_DAYS - REFERENCE_DAYS
  );
  _startOfReferenceDays.setHours(
    _startOfReferenceDays.getHours() + STATUS_OFFSET_HOURS
  );
  const trainingsReferenceDays = trainings.filter(
    (training) =>
      new Date(training.created_at) >= _startOfReferenceDays &&
      new Date(training.created_at) < _startOfStatusDays
  );
  const statsReferenceDays = computeTrainingPeriodStats(trainingsReferenceDays);

  //
  const computeActivityFactor = () => {
    const targets: ActivityFactor = {
      quality: statsReferenceDays.totalHighQualityBreathholdDuration,
      quantity: statsReferenceDays.totalBreathholdDuration,
      categories: statsReferenceDays.nCategories,
    };

    // convert to range of reference days
    const current: ActivityFactor = {
      quality:
        (statsStatusDays.totalHighQualityBreathholdDuration * REFERENCE_DAYS) /
        STATUS_DAYS,
      quantity:
        (statsStatusDays.totalBreathholdDuration * REFERENCE_DAYS) /
        STATUS_DAYS,
      categories: statsStatusDays.nCategories,
    };

    //
    const factor: ActivityFactor = {
      quality: targets.quality
        ? current.quality / targets.quality / targetFactor.quality
        : 0.0,
      quantity: targets.quantity
        ? current.quantity / targets.quantity / targetFactor.quantity
        : 0.0,
      categories: targets.categories
        ? current.categories / targets.categories / targetFactor.categories
        : 0.0,
    };

    // console.clear();
    // console.log("statsStatusDays", JSON.stringify(statsStatusDays, null, 2));
    // console.log("current", JSON.stringify(current, null, 2));
    // console.log("-------------");
    // console.log(
    //   "statsReferenceDays",
    //   JSON.stringify(statsReferenceDays, null, 2)
    // );
    // console.log("targets", JSON.stringify(targets, null, 2));

    return factor;
  };

  // display an informative image showing how the user is progressing towards their targets
  const AsGraph = ({ factor }: { factor: ActivityFactor }) => {
    const viewBoxSize = 200;
    const strokeWidth = 20;
    const radius = (viewBoxSize - strokeWidth) / 2;
    const center = viewBoxSize / 2;

    const calculateArcPath = (percentage: number, radius: number) => {
      // Ensure percentage is treated as a full circle for values >= 0.99
      if (percentage >= 1.0) {
        return `M ${center} ${center - radius}
                A ${radius} ${radius} 0 1 1 ${center} ${center + radius}
                A ${radius} ${radius} 0 1 1 ${center} ${center - radius}`;
      }

      const angle = percentage * 360;
      const angleInRadians = ((angle - 90) * Math.PI) / 180;
      const endX = center + radius * Math.cos(angleInRadians);
      const endY = center + radius * Math.sin(angleInRadians);
      const largeArcFlag = angle > 180 ? 1 : 0;

      return `M ${center} ${center - radius}
              A ${radius} ${radius} 0 ${largeArcFlag} 1 ${endX} ${endY}`;
    };

    const clipPath = VIDEO_USE_CLIPPATH
      ? `path('${calculateArcPath(
          factor.quality,
          radius
        )}') , path('${calculateArcPath(
          factor.quantity,
          radius - strokeWidth - 5
        )}') , path('${calculateArcPath(
          factor.categories,
          radius - (strokeWidth + 5) * 2
        )}')`
      : "";

    // console.log(clipPath);

    return (
      <>
        <div className="flex flex-col items-center">
          <div className="absolute top-0 left-0">
            <TrainingStatusHelpDialog />
          </div>
          This week&apos;s training status
          <SelectGeneric
            placeholder="Select training phase"
            defaultValue={trainingPhase}
            selectables={TRAINING_PHASES}
            onSelect={(selectable) =>
              setTrainingPhase(selectable.id as TrainingPhase)
            }
            className="mt-2"
          />
        </div>
        <div className="relative h-full flex flex-col items-center --justify-center">
          {/* Video Background */}
          {USE_VIDEO_IFRAME && (
            <div className="absolute inset-0 z-0 overflow-hidden">
              <iframe
                src="https://www.youtube.com/embed/L4qM1IEhtNQ?autoplay=1&mute=1&controls=0&loop=1&playlist=L4qM1IEhtNQ&playsinline=1&modestbranding=1&showinfo=0&rel=0&enablejsapi=1"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                className="absolute top-1/2 left-1/2 w-[300%] h-[300%] -translate-x-1/2 -translate-y-1/2 pointer-events-none mix-blend-screen"
                style={{
                  // opacity: VIDEO_OPACITY,
                  clipPath,
                }}
                title="Background video"
                loading="eager"
              />
            </div>
          )}
          {/* Content with Rings */}
          <div className="relative --z-10 flex flex-col items-center gap-8 p-12">
            {/* Rings */}
            <div className="relative aspect-square w-[min(400px,100%)]">
              <svg
                viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
                className="h-full w-full --rotate-[-90deg]"
              >
                <circle
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  className="stroke-gray-100 dark:stroke-gray-900"
                  strokeWidth={strokeWidth}
                />
                <circle
                  cx={center}
                  cy={center}
                  r={radius - strokeWidth - 5}
                  fill="none"
                  className="stroke-gray-100 dark:stroke-gray-900"
                  strokeWidth={strokeWidth}
                />
                <circle
                  cx={center}
                  cy={center}
                  r={radius - (strokeWidth + 5) * 2}
                  fill="none"
                  className="stroke-gray-100 dark:stroke-gray-900"
                  strokeWidth={strokeWidth}
                />

                {/* Gradients */}
                <defs>
                  <linearGradient
                    id="qualityGradient"
                    gradientTransform="rotate(90)"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor={QUALITY_RING_COLOR} />
                    <stop offset="100%" stopColor={QUALITY_RING_ENDCOLOR} />
                  </linearGradient>
                  <linearGradient
                    id="quantityGradient"
                    gradientTransform="rotate(90)"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor={QUANTITY_RING_COLOR} />
                    <stop offset="100%" stopColor={QUANTITY_RING_ENDCOLOR} />
                  </linearGradient>
                  <linearGradient
                    id="categoriesGradient"
                    gradientTransform="rotate(90)"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor={CATEGORIES_RING_COLOR} />
                    <stop offset="100%" stopColor={CATEGORIES_RING_ENDCOLOR} />
                  </linearGradient>
                </defs>

                {/* Activity rings */}
                <g>
                  <path
                    d={calculateArcPath(factor.quality, radius)}
                    fill="none"
                    stroke="url(#qualityGradient)"
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                  />
                  <path
                    d={calculateArcPath(
                      factor.quantity,
                      radius - strokeWidth - 5
                    )}
                    fill="none"
                    stroke="url(#quantityGradient)"
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                  />
                  <path
                    d={calculateArcPath(
                      factor.categories,
                      radius - (strokeWidth + 5) * 2
                    )}
                    fill="none"
                    stroke="url(#categoriesGradient)"
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                  />
                </g>
              </svg>
            </div>
            {/* Legend */}
            <div className="flex flex-wrap gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div
                  className={`h-3 w-3 rounded-full ${QUALITY_LEGEND_COLOR}`}
                />
                <div>
                  <div>Quality</div>
                  <div>{Math.round(factor.quality * 100)}%</div>
                  <div className="text-xs text-muted-foreground">
                    (
                    {formatTimeHHMM(
                      statsStatusDays.totalHighQualityBreathholdDuration
                    )}
                    /
                    {formatTimeHHMM(
                      (statsReferenceDays.totalHighQualityBreathholdDuration /
                        REFERENCE_DAYS) *
                        STATUS_DAYS *
                        targetFactor.quality
                    )}
                    )
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div
                  className={`h-3 w-3 rounded-full ${QUANTITY_LEGEND_COLOR}`}
                />
                <div>
                  <div>Quantity</div>
                  <div>{Math.round(factor.quantity * 100)}%</div>
                  <div className="text-xs text-muted-foreground">
                    ({formatTimeHHMM(statsStatusDays.totalBreathholdDuration)}/
                    {formatTimeHHMM(
                      (statsReferenceDays.totalBreathholdDuration /
                        REFERENCE_DAYS) *
                        STATUS_DAYS *
                        targetFactor.quantity
                    )}
                    )
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div
                  className={`h-3 w-3 rounded-full ${CATEGORIES_LEGEND_COLOR}`}
                />
                <div>
                  <div>Categories</div>
                  <div> {Math.round(factor.categories * 100)}%</div>
                  <div className="text-xs text-muted-foreground">
                    ({statsStatusDays.nCategories.toFixed(1)}/
                    {(
                      statsReferenceDays.nCategories * targetFactor.categories
                    ).toFixed(1)}
                    )
                  </div>
                </div>
              </div>
            </div>
            <div className="text-center text-sm text-muted-foreground --animate-pulse">
              (this week&apos;s workload/target workload)
            </div>
          </div>

          {/* footer info text */}
          {statsReferenceDays.nSessions === statsStatusDays.nSessions && (
            <div className="text-sm text-muted-foreground animate-pulse">
              * Return after training for at least one week
            </div>
          )}
        </div>
      </>
    );
  };

  //
  const AsTable = () => {
    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Stats</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          <TableRow>
            <TableCell>{REFERENCE_DAYS} reference days</TableCell>
            <TableCell>{JSON.stringify(statsReferenceDays)}</TableCell>
          </TableRow>

          <TableRow>
            <TableCell>{STATUS_DAYS} status days</TableCell>
            <TableCell>{JSON.stringify(statsStatusDays)}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
  };

  const factor = computeActivityFactor();
  return (
    <div className="relative h-screen w-full overflow-hidden">
      <div className="relative flex flex-col --h-full">
        <AsGraph factor={factor} />
        {/* <AsTable /> */}
      </div>
    </div>
  );
};
