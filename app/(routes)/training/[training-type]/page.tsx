"use client";

import { useState, useEffect, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";

import { TimerControls } from "@/components/TimerControls";
import { Timer, TimerMode, timeToSeconds } from "@/components/Timer";
import { Card } from "@/components/ui/card";
import { BreathholdStats } from "@/components/BreathholdStats";
import { createClient } from "@/lib/supabase/client";
import {
  AdaptiveRecoveryTraining,
  TRAINING_VERSION,
  TrainingType,
  type Training,
} from "@/types/Training";
import { type BreathholdInfo } from "@/types/BreathholdInfo";
import { useAuth } from "@/hooks/use-auth";
import { useSettings } from "@/hooks/use-settings";
import { trainingFeedback } from "@/lib/training-feedback";
import { AIDA_COUNTDOWN_PROTOCOL } from "@/data/countdown-protocols";
import { AIDA_TAP_BEFORE_AP } from "@/data/tap-protocols";
import { usePreventSleep } from "@/hooks/use-prevent-sleep";
import { TrainingCategory } from "@/components/TrainingCategory";
import { Oximeter } from "@/components/oximeter";
import { OximeterMeasurement, OximeterSample } from "@/types/Oximeter";
import { SECOND } from "@/lib/constants";
import { useClientSideState } from "@/hooks/use-client-side-state";

//
const TIMER_INTERVAL = SECOND / 10;

const MIN_OXIMETER_SAMPLES_SAVE_INTERVAL_DURING_COUNTDOWN = 5; // seconds
const MAX_RECOVERY_DURATION_SAMPLE_MONITORING = 60; // seconds

const supabase = createClient();

//
export default function AdaptiveTrainingPage({
  params,
}: {
  params: { "training-type": string };
}) {
  const { preventSleep, setPreventSleep } = usePreventSleep();

  const router = useRouter();
  const pathname = usePathname();

  const { user, userStateFetched } = useAuth();
  const settings = useSettings();
  const { isLocked } = useClientSideState();
  const [time, setTime] = useState(0);
  const [timeSinceLastStart, setTimeSinceLastStart] = useState(0);
  const [lastTimestamp, setLastTimestamp] = useState(0);
  const [totalRunningTime, setTotalRunningTime] = useState(0);
  const [mode, setMode] = useState<TimerMode>("stopped");
  const [isRunning, setIsRunning] = useState(false);
  const [breathholdInfo, setBreathholdInfo] = useState<BreathholdInfo[]>([]);
  const [trainingId, setTrainingId] = useState(0);
  const [categories, setCategories] = useState<string[] | undefined>(undefined);
  const [category, setCategory] = useState(""); // current selected category
  const [breathholdId, setBreathholdId] = useState(0); // track current breathhold for oximeter reset
  const [samples, setSamples] = useState<OximeterSample[]>([]);
  const [trainingActive, setTrainingActive] = useState(false); // track if training has started to prevent redirects

  const showConditionalUI = !isLocked;

  let trainingType: TrainingType = "adaptive recovery";
  switch (params["training-type"]) {
    case "adaptive-recovery":
      trainingType = "adaptive recovery";
      break;

    case "minimal-recovery":
      trainingType = "minimal recovery";
      break;

    default:
      console.error(`Unknown training-type: ${params["training-type"]}`);
      break;
  }

  // initialize the timer
  useEffect(() => {
    setTime(
      settings.initialTimerSetting ? settings.initialTimerSetting + 0.99 : 0
    );
  }, [settings.initialTimerSetting]);

  // update the timer
  useEffect(() => {
    if (isRunning) {
      if (!preventSleep) {
        setPreventSleep(true);
        setTimeout(() => {
          toast.info("Click the clock whenever your breathhold ends");
        }, 5 * SECOND);
      }
    } else {
      if (preventSleep) {
        setPreventSleep(false);
      }
    }
  }, [isRunning, preventSleep, setPreventSleep]);

  const handleStart = useCallback(() => {
    if (isRunning) return;

    // Mark training as active to prevent auth-related redirects
    setTrainingActive(true);

    // First time starting or after reset
    if (mode === "stopped") {
      trainingFeedback("breathhold-start", settings);
      setMode(settings.initialTimerSetting ? "countDown" : "countUp"); // immidiately start counting up unless the user choose an initial delay
    }
    setIsRunning(true);
    setLastTimestamp(Date.now());
  }, [isRunning, mode, settings]);

  //
  const saveTraining = useCallback(
    async (newBreathholdInfo: BreathholdInfo[]) => {
      const adaptiveRecoveryTraining: AdaptiveRecoveryTraining = {
        initialTimerSetting: settings.initialTimerSetting,
        breathholdInfo: newBreathholdInfo,
      };

      const training: Training = {
        type: trainingType,
        category,
        comments: "",
        dataVersion: TRAINING_VERSION,
        data: JSON.stringify(adaptiveRecoveryTraining, null, 2),
      };

      if (!trainingId) {
        // console.log(`insert training: ${JSON.stringify(training)}`);

        const { data, error } = await supabase
          .from("training")
          .insert([training])
          .select("*")
          .single();
        if (error) {
          toast.error("Error saving training");
          console.error(error);
        } else {
          // console.log("saved to new trainindId", data.id);
          setTrainingId(data.id); // store this the generated id for subsequent updates (below)
          // console.log(
          //   `inserted trainingId: ${data.id}: ${JSON.stringify(
          //     training,
          //     null,
          //     2
          //   )}`
          // );
        }
      } else {
        // console.log(
        //   `update training ${trainingId}: ${JSON.stringify(training)}`
        // );
        const { data, error } = await supabase
          .from("training")
          .update([training])
          .eq("id", trainingId)
          .select("*")
          .single();
        if (error) {
          toast.error(`Error updating training: ${error.message}`);
          console.error(error);
        } else {
          // console.log(
          //   `updated trainingId ${trainingId}: ${JSON.stringify(
          //     training,
          //     null,
          //     2
          //   )}`
          // );
        }
      }
    },
    [trainingId, category, trainingType, settings.initialTimerSetting]
  );

  //
  const handleTimeToZero = useCallback(
    async (triggeredByCode: boolean) => {
      if (!isRunning) {
        handleStart();
      } else {
        // If already running, toggle direction

        if (mode === "countUp") {
          if (
            !triggeredByCode /*&&
            (trainingType !== "minimal recovery" ||
              settings.minimalRecoveryDuration > 0)*/
          ) {
            trainingFeedback("breathhold-finish", settings);
          }

          // compute the recovery duration
          let recovery: number;
          switch (trainingType) {
            case "adaptive recovery":
              recovery = time * settings.adaptiveRecoveryFactor;
              break;

            case "minimal recovery":
              recovery = settings.minimalRecoveryDuration
                ? settings.minimalRecoveryDuration + 0.99
                : 0; // these 0.99 looks like a bug, maybe we set the "offical top" words at the incorrect time
              break;

            default:
              console.error(`Unknown trainingType: ${trainingType}`);
              recovery = 120; // some default
              break;
          }

          if (
            time >= settings.minimumBreathholdDurationInSecondsBeforeStoring
          ) {
            const newBreathholdInfo: BreathholdInfo[] = [
              ...breathholdInfo,
              {
                duration: time,
                recovery,
                samples, // oximeter samples
                comments: "",
              },
            ];
            setBreathholdInfo(newBreathholdInfo);
            // console.log(`newBreathholdInfo: ${JSON.stringify(newBreathholdInfo)}`);

            if (
              totalRunningTime >=
              settings.minimumTotalBreathholdDurationInSecondsBeforeSaving
            ) {
              /*await*/ saveTraining(newBreathholdInfo);
            }
          }

          setTime(recovery); // set the timer to the recovery duration
        } else if (mode === "countDown") {
          if (!triggeredByCode && settings.autoPilotDuringTraining) return; // in autopilot mode, we don't want the user to stop the timer manually
          setTime(0);
          setTimeSinceLastStart(0);
          trainingFeedback("breathhold-start", settings, "official_top");
        }

        // If transitioning to countUp mode, increment breathholdId to trigger oximeter reset
        if (mode === "countDown" || mode === "stopped") {
          setBreathholdId((prev) => prev + 1);
          setSamples([]);
        }

        setMode(mode === "countUp" ? "countDown" : "countUp");
      }
    },
    [
      isRunning,
      mode,
      breathholdInfo,
      time,
      totalRunningTime,
      trainingType,
      saveTraining,
      handleStart,
      settings,
      samples,
    ]
  );

  const handleTimeClick = useCallback(() => {
    handleTimeToZero(false); // manual
  }, [handleTimeToZero]);

  const handlePause = useCallback(() => {
    setIsRunning(false);
  }, [setIsRunning]);

  const handleStop = useCallback(() => {
    router.push("/training");
  }, [router]);

  //
  const handleMeasurement = useCallback((measurement: OximeterMeasurement) => {
    let _isRunning: boolean = false; // TS demands initialization here because it thinks the value might be used before it is set
    setIsRunning((isRunning) => {
      _isRunning = isRunning;
      return isRunning;
    });
    if (!_isRunning) return;

    let _mode = "stopped" as TimerMode; // By using the type assertion as TimerMode, you're telling TypeScript to treat the variable as the full union type rather than narrowing it to just the literal "stopped". This way, TypeScript will allow the comparison with "countDown" later in the code.
    setMode((mode) => {
      _mode = mode;
      return mode;
    });

    let _samples: OximeterSample[] = [];
    setSamples((samples: OximeterSample[]) => {
      _samples = samples;
      return samples;
    });

    if (!_samples.length && _mode === "countDown") {
      return; // ignore during initial countdown
    }

    let _timeSinceLastStart: number = 0;
    setTimeSinceLastStart((timeSinceLastStart) => {
      _timeSinceLastStart = timeSinceLastStart;
      return timeSinceLastStart;
    });

    const newSample: OximeterSample = {
      timeFromBeathholdStart: _timeSinceLastStart,
      measurement,
    };
    const newSamples = [..._samples, newSample];
    setSamples(newSamples);
  }, []);

  useEffect(() => {
    // stop if we are paused or are breathholding
    if (mode !== "countDown") {
      return;
    }

    // stop if we did not yet store a worthwhile breathhold
    if (!trainingId || !breathholdInfo.length || !samples.length) {
      return;
    }

    // stop if we had no oximeter samples during the last breathhold
    const savedBreathholdInfo: BreathholdInfo =
      breathholdInfo[breathholdInfo.length - 1];
    const savedSamples = savedBreathholdInfo.samples;
    if (!savedSamples.length) {
      return;
    }

    // stop if we can be sure the user has recovered by now
    const currentRecovery = timeSinceLastStart - savedBreathholdInfo.duration;
    if (currentRecovery > MAX_RECOVERY_DURATION_SAMPLE_MONITORING) {
      return;
    }

    const newSamplesDuration =
      samples[samples.length - 1].timeFromBeathholdStart -
      savedSamples[savedSamples.length - 1].timeFromBeathholdStart;
    if (
      newSamplesDuration <= MIN_OXIMETER_SAMPLES_SAVE_INTERVAL_DURING_COUNTDOWN
    ) {
      return;
    }

    // save the new samples every X seconds until the user has recovered
    const newBreathholdInfo: BreathholdInfo[] = [...breathholdInfo]; // copy
    newBreathholdInfo[newBreathholdInfo.length - 1].samples = samples;
    setBreathholdInfo(newBreathholdInfo);
    /*await*/ saveTraining(newBreathholdInfo);

    // const msg = `${new Date().toLocaleString()} - ${newSamplesDuration}`;
    // console.log(msg);
    // toast.info(msg);
  }, [
    mode,
    samples,
    breathholdInfo,
    timeSinceLastStart,
    trainingId,
    saveTraining,
  ]);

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
        // find out what categories we already use
        const categoriesSet = new Set<string>();
        data.forEach((training) => {
          if (training.category) categoriesSet.add(training.category);
        });
        setCategories(Array.from(categoriesSet));
      }
    };
    getTrainingData();
  }, []);

  // count up/down etc.
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;

    if (isRunning) {
      interval = setInterval(() => {
        const d = (Date.now() - lastTimestamp) / SECOND;
        const lastTimestampDelta = d < 1.0 ? d : 0;
        setLastTimestamp(Date.now());

        setTimeSinceLastStart((prev) => prev + lastTimestampDelta);

        if (mode === "countUp") {
          const newTime = time + lastTimestampDelta;

          // console.log(
          //   `newTime=${newTime.toFixed(
          //     1
          //   )}, lastTimestampDelta=${lastTimestampDelta.toFixed(3)}`
          // );
          const t = Math.floor(newTime);

          if (settings.adaptiveAnnouncedPerformance && t !== Math.floor(time)) {
            const announcedPerformance =
              breathholdInfo.length === 0
                ? timeToSeconds(
                    settings.adaptiveAnnouncedPerformanceForInitialBreathhold
                  )
                : Math.floor(
                    breathholdInfo[breathholdInfo.length - 1].duration +
                      settings.adaptiveAnnouncedPerformanceRelativeToPreviousBreathhold
                  );

            for (const tapBeforeAP of AIDA_TAP_BEFORE_AP) {
              if (
                (t <= announcedPerformance &&
                  t === announcedPerformance - tapBeforeAP) ||
                (t > announcedPerformance &&
                  (t - announcedPerformance) %
                    AIDA_TAP_BEFORE_AP[AIDA_TAP_BEFORE_AP.length - 1]) === 0
              ) {
                // console.log(
                //   `t: ${t}, AP: ${announcedPerformance}, Protocol: ${AIDA_TAP_BEFORE_AP}`
                // );

                if (
                  breathholdInfo.length === 0 ||
                  t !==
                    Math.floor(
                      breathholdInfo[breathholdInfo.length - 1].duration
                    )
                ) {
                  trainingFeedback("breathhold-tap", settings);
                } else {
                  trainingFeedback("breathhold-doubletap", settings);
                }
                break;
              }
            }
          }

          setTime(newTime);
        } else if (mode === "countDown") {
          const newTime = time - lastTimestampDelta;

          const t = Math.floor(newTime);
          if (t !== Math.floor(time) && AIDA_COUNTDOWN_PROTOCOL.includes(t)) {
            // console.log(`t: ${t}`);
            trainingFeedback("breathhold-countdown", settings, t.toString());
          }

          setTime(newTime);

          // user wants to press as few buttons as possible
          if (settings.autoPilotDuringTraining && t <= 0) {
            handleTimeToZero(true); // automatic
          }
        }

        // Only increment total running time when timer is running
        setTotalRunningTime((prevTotal) => prevTotal + lastTimestampDelta);
      }, TIMER_INTERVAL);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [
    isRunning,
    mode,
    time,
    handleTimeToZero,
    settings,
    breathholdInfo,
    lastTimestamp,
  ]);

  if (!userStateFetched || !categories) return null;

  // Only redirect to login if user is not authenticated AND training hasn't started
  // This prevents mid-training redirects due to auth state changes
  if (!user && !trainingActive) {
    router.push(`/auth/login?redirect=${pathname}`);
    return null;
  }

  // console.log(`categories: ${categories.join(" | ")}`);

  return (
    <div className="space-y-12 select-none">
      <Card
        className="w-full text-center flex flex-col items-center justify-center cursor-pointer border-none shadow-none"
        onClick={handleTimeClick}
      >
        <Timer isRunning={isRunning} time={time} mode={mode} />
        <BreathholdStats
          breathholdInfo={breathholdInfo}
          totalRunningTime={totalRunningTime}
          currentBreathholdTime={mode == "countUp" ? time : 0}
          mode={mode}
        />
      </Card>

      <TimerControls
        isRunning={isRunning}
        mode={mode}
        handlePause={handlePause}
        handleStart={handleStart}
        handleStop={handleStop}
        // handleReset={handleReset}
        handleTimeClick={handleTimeClick}
      />

      <div className="flex flex-col items-center text-center gap-4">
        {showConditionalUI && (
          <TrainingCategory
            categories={categories}
            defaultCategory={category}
            onChange={(category: string) => setCategory(category)}
          />
        )}
        <Oximeter
          breathholdId={breathholdId}
          onMeasurement={handleMeasurement}
          onClickWhenConnected={handleTimeClick}
        />
      </div>
    </div>
  );
}
