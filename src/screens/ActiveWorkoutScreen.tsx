import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Check,
  CheckCircle2,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  SkipForward,
  Square,
  Timer,
  TrendingUp,
  X,
} from 'lucide-react';
import { ExerciseAnimator } from '../components/ExerciseAnimator';
import { useFitness } from '../context/FitnessContext';
import { EXERCISES, getExerciseById } from '../data/exercises';
import { getExerciseAnimation } from '../data/exerciseAnimations';
import { CompletedExerciseLog, DayOfWeek } from '../types/fitness';
import {
  distanceToKm,
  energyFromKcal,
  formatDuration,
  formatWeight,
  toLocalDateKey,
  weightFromKg,
  weightToKg,
} from '../utils/fitnessMath';
import {
  analyzeExerciseProgression,
  calculateRecommendedWeightKg,
  ExerciseProgressionFeedback,
} from '../utils/progressionEngine';
import { estimateExerciseCalories } from '../utils/calorieEngine';
import {
  clearNativeWorkoutNotification,
  updateNativeWorkoutNotification,
} from '../utils/androidNativeBridge';

interface ExerciseSessionMetrics {
  reps: string;
  weightInput: string;
  durationSecondsInput: string;
  distanceInput: string;
  restSecondsInput: number;
  goodForm: boolean;
}

interface PersistedDraft {
  started: boolean;
  elapsedSeconds: number;
  currentIdx: number;
  completedSetsMap: Record<string, number>;
  completedRepsMap?: Record<string, number>;
  exerciseActiveMap?: Record<string, number>;
  skippedIds: string[];
  metricsMap: Record<string, ExerciseSessionMetrics>;
  replacedMap: Record<string, string>; // instanceId -> replacement exerciseId
}

function parseTargetRepsCount(repsStr: string): number {
  const raw = (repsStr || '').trim().toLowerCase();
  if (!raw || raw.includes('min') || raw.includes('sec') || /\ds\b/.test(raw)) {
    return 0;
  }
  const match = raw.match(/(\d+)(?:\s*[-–]\s*(\d+))?/);
  if (!match) return 10;
  const low = Number(match[1]);
  const high = match[2] ? Number(match[2]) : low;
  return Math.max(1, Math.round((low + high) / 2));
}

export const ActiveWorkoutScreen: React.FC<{ dayOfWeek: DayOfWeek }> = ({ dayOfWeek }) => {
  const {
    schedules,
    profile,
    settings,
    exerciseRecords,
    machineLogs,
    sleepRecoveryLogs,
    updateDaySchedule,
    logCompletedWorkout,
    triggerDeviceVibration,
    navigateTab,
    setScreen,
  } = useFitness();
  const workoutDay = schedules.find((s) => s.dayOfWeek === dayOfWeek);
  const draftKey = `fitplanner_active_draft_${dayOfWeek}_${toLocalDateKey(new Date())}`;

  // Workout timer starts automatically upon entering an active workout session
  const [started, setStarted] = useState(true);
  const [paused, setPaused] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [completedSetsMap, setCompletedSetsMap] = useState<Record<string, number>>({});
  const [completedRepsMap, setCompletedRepsMap] = useState<Record<string, number>>({});
  const [exerciseActiveMap, setExerciseActiveMap] = useState<Record<string, number>>({});
  const [skippedIds, setSkippedIds] = useState<Set<string>>(() => new Set());
  const [metricsMap, setMetricsMap] = useState<Record<string, ExerciseSessionMetrics>>({});
  const [replacedMap, setReplacedMap] = useState<Record<string, string>>({});
  const [restoredDraftNotice, setRestoredDraftNotice] = useState(false);
  const [autoAdvanceEnabled, setAutoAdvanceEnabled] = useState(true);
  const [syncRepsToStickman, setSyncRepsToStickman] = useState(true);

  // Replace exercise inline picker
  const [showReplaceModal, setShowReplaceModal] = useState(false);
  const [replaceQuery, setReplaceQuery] = useState('');

  // Rest countdown overlay state
  const [restRemaining, setRestRemaining] = useState<number | null>(null);
  const [restInitial, setRestInitial] = useState<number>(60);
  const [finishedSummary, setFinishedSummary] = useState<{
    durationSeconds: number;
    activeDurationSeconds: number;
    caloriesBurned: number;
    completionPercentage: number;
    exerciseCalories: Array<{ name: string; sets: number; activeSec: number; kcal: number }>;
    progressionReport: ExerciseProgressionFeedback[];
  } | null>(null);

  // Restore saved draft on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(draftKey);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<PersistedDraft>;
      if (parsed && typeof parsed === 'object') {
        if (typeof parsed.started === 'boolean') setStarted(parsed.started);
        if (typeof parsed.elapsedSeconds === 'number') setElapsedSeconds(parsed.elapsedSeconds);
        if (typeof parsed.currentIdx === 'number') setCurrentIdx(parsed.currentIdx);
        if (parsed.completedSetsMap) setCompletedSetsMap(parsed.completedSetsMap);
        if (parsed.completedRepsMap) setCompletedRepsMap(parsed.completedRepsMap);
        if (parsed.exerciseActiveMap) setExerciseActiveMap(parsed.exerciseActiveMap);
        if (Array.isArray(parsed.skippedIds)) setSkippedIds(new Set(parsed.skippedIds));
        if (parsed.metricsMap) setMetricsMap(parsed.metricsMap);
        if (parsed.replacedMap) setReplacedMap(parsed.replacedMap);
        setRestoredDraftNotice(true);
      }
    } catch {
      // Ignore malformed draft
    }
  }, [draftKey]);

  // Auto-save draft while workout is active
  useEffect(() => {
    if (finishedSummary) return;
    if (elapsedSeconds === 0 && Object.keys(completedSetsMap).length === 0) return;
    try {
      const draft: PersistedDraft = {
        started,
        elapsedSeconds,
        currentIdx,
        completedSetsMap,
        completedRepsMap,
        exerciseActiveMap,
        skippedIds: Array.from(skippedIds),
        metricsMap,
        replacedMap,
      };
      localStorage.setItem(draftKey, JSON.stringify(draft));
    } catch {
      // Ignore quota issues
    }
  }, [
    draftKey,
    started,
    elapsedSeconds,
    currentIdx,
    completedSetsMap,
    completedRepsMap,
    exerciseActiveMap,
    skippedIds,
    metricsMap,
    replacedMap,
    finishedSummary,
  ]);

  const items = useMemo(() => {
    if (!workoutDay) return [];
    const combined = [
      ...(workoutDay.warmupExercises || []),
      ...workoutDay.exercises,
      ...(workoutDay.cooldownExercises || []),
    ];
    return combined
      .map((scheduled) => {
        const effectiveId = replacedMap[scheduled.instanceId] || scheduled.exerciseId;
        return {
          scheduled,
          exercise: getExerciseById(effectiveId),
        };
      })
      .filter((x) => Boolean(x.exercise));
  }, [workoutDay, replacedMap]);

  // Total workout clock + active per-exercise clock (excluding rest periods)
  useEffect(() => {
    if (!started || paused || finishedSummary) return;
    const activeInstanceId = items[Math.min(currentIdx, Math.max(0, items.length - 1))]?.scheduled.instanceId;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      if (restRemaining === null && activeInstanceId) {
        setExerciseActiveMap((prev) => ({
          ...prev,
          [activeInstanceId]: (prev[activeInstanceId] ?? 0) + 1,
        }));
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [started, paused, finishedSummary, restRemaining, currentIdx, items]);

  // Rest countdown clock
  useEffect(() => {
    if (restRemaining === null || paused || finishedSummary) return;
    if (restRemaining <= 0) {
      setRestRemaining(null);
      void triggerDeviceVibration();
      return;
    }
    const id = window.setInterval(() => {
      setRestRemaining((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          void triggerDeviceVibration();
          return null;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [restRemaining, paused, finishedSummary, triggerDeviceVibration]);

  // Sync live workout status to Android ongoing notification when running in APK
  useEffect(() => {
    if (!workoutDay || finishedSummary || !started) {
      clearNativeWorkoutNotification();
      return;
    }
    const statusLabel =
      restRemaining !== null
        ? `Resting (${restRemaining}s) · Total ${formatDuration(elapsedSeconds)}`
        : paused
        ? `Paused · ${formatDuration(elapsedSeconds)}`
        : `Active · ${formatDuration(elapsedSeconds)}`;
    updateNativeWorkoutNotification(workoutDay.title, statusLabel);
  }, [workoutDay, started, paused, restRemaining, elapsedSeconds, finishedSummary]);

  useEffect(() => {
    return () => {
      clearNativeWorkoutNotification();
    };
  }, []);

  if (!workoutDay || items.length === 0) {
    return (
      <div className="max-w-xl mx-auto p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">No Exercises Scheduled</h1>
        <p className="text-sm text-slate-500">
          Add exercises to {dayOfWeek} before starting an active session.
        </p>
        <button
          type="button"
          onClick={() => setScreen({ type: 'workout_detail', dayOfWeek })}
          className="min-h-[44px] px-5 rounded-xl bg-[#1769FF] text-white text-sm font-semibold"
        >
          Configure {dayOfWeek}
        </button>
      </div>
    );
  }

  const safeIdx = Math.min(currentIdx, items.length - 1);
  const activeItem = items[safeIdx];
  const activeEx = activeItem.exercise!;
  const activeInstId = activeItem.scheduled.instanceId;
  const completedSets = completedSetsMap[activeInstId] ?? 0;
  const isSkipped = skippedIds.has(activeInstId);

  const recommendedWeightInfo = calculateRecommendedWeightKg(
    activeEx,
    exerciseRecords,
    machineLogs,
    profile,
    activeItem.scheduled.reps
  );

  const previousExRecord = useMemo(
    () =>
      exerciseRecords
        .filter((r) => r.exerciseId === activeEx.id && r.status !== 'skipped')
        .sort((a, b) => (a.date < b.date ? 1 : -1))[0],
    [exerciseRecords, activeEx.id]
  );

  const currentMetrics: ExerciseSessionMetrics = metricsMap[activeInstId] || {
    reps: activeItem.scheduled.reps,
    weightInput:
      recommendedWeightInfo.recommendedKg !== null
        ? String(weightFromKg(recommendedWeightInfo.recommendedKg, settings.weightUnit))
        : '',
    durationSecondsInput: '',
    distanceInput: '',
    restSecondsInput: activeItem.scheduled.restSeconds,
    goodForm: true,
  };

  const updateCurrentMetrics = (patch: Partial<ExerciseSessionMetrics>) => {
    setMetricsMap((prev) => ({
      ...prev,
      [activeInstId]: {
        ...currentMetrics,
        ...patch,
      },
    }));
  };

  const bodyWeightKg = profile?.weightKg || 72;
  const currentActiveTimerSec = exerciseActiveMap[activeInstId] ?? 0;

  // Live calorie calculation per exercise & sum across entire session (strictly excluding rest)
  const liveCalorieSummary = useMemo(() => {
    let totalBurn = 0;
    let currentBurn = 0;
    let totalActiveSec = 0;

    items.forEach((it) => {
      const id = it.scheduled.instanceId;
      const doneSets = completedSetsMap[id] ?? 0;
      const activeClock = exerciseActiveMap[id] ?? 0;
      const m = metricsMap[id];
      const weightNum = m?.weightInput ? Number(m.weightInput) : 0;
      const loadKg = weightNum > 0 ? weightToKg(weightNum, settings.weightUnit) : undefined;
      const manualSec = m?.durationSecondsInput ? Number(m.durationSecondsInput) : 0;
      const distNum = m?.distanceInput ? Number(m.distanceInput) : 0;
      const distanceKm = distNum > 0 ? distanceToKm(distNum, settings.distanceUnit) : undefined;

      // Only count calories for completed sets or active clock running on current exercise
      const est = estimateExerciseCalories({
        exercise: it.exercise,
        weightKg: bodyWeightKg,
        setsCompleted: doneSets,
        reps: m?.reps || it.scheduled.reps,
        loadKg,
        activeDurationSeconds:
          manualSec > 0 ? manualSec : doneSets > 0 ? activeClock || undefined : id === activeInstId && started ? activeClock : 0,
        distanceKm,
      });

      totalBurn += est.estimatedCalories;
      totalActiveSec += est.activeDurationSeconds;
      if (id === activeInstId) {
        currentBurn = est.estimatedCalories;
      }
    });

    return { totalBurn, currentBurn, totalActiveSec };
  }, [
    items,
    completedSetsMap,
    exerciseActiveMap,
    metricsMap,
    settings.weightUnit,
    settings.distanceUnit,
    bodyWeightKg,
    activeInstId,
    started,
  ]);

  const totalTargetSets = items.reduce((sum, it) => sum + it.scheduled.sets, 0);
  const totalCompletedSets = items.reduce(
    (sum, it) => sum + (completedSetsMap[it.scheduled.instanceId] ?? 0),
    0
  );
  const liveCompletionPct =
    totalTargetSets > 0 ? Math.min(100, Math.round((totalCompletedSets / totalTargetSets) * 100)) : 0;

  const currentSetRepsDone = completedRepsMap[activeInstId] ?? 0;
  const targetRepsNum = parseTargetRepsCount(currentMetrics.reps || activeItem.scheduled.reps);

  const handleCompleteSet = () => {
    if (!started) setStarted(true);
    setPaused(false);
    if (skippedIds.has(activeInstId)) {
      setSkippedIds((prev) => {
        const next = new Set(prev);
        next.delete(activeInstId);
        return next;
      });
    }

    const nextCount = Math.min(activeItem.scheduled.sets, completedSets + 1);
    setCompletedSetsMap((prev) => ({ ...prev, [activeInstId]: nextCount }));
    // Reset current set rep counter for the next set
    setCompletedRepsMap((prev) => ({ ...prev, [activeInstId]: 0 }));

    const restDur = currentMetrics.restSecondsInput;
    if (nextCount < activeItem.scheduled.sets && restDur > 0) {
      setRestInitial(restDur);
      setRestRemaining(restDur);
    } else if (
      nextCount >= activeItem.scheduled.sets &&
      autoAdvanceEnabled &&
      safeIdx < items.length - 1
    ) {
      if (restDur > 0) {
        setRestInitial(restDur);
        setRestRemaining(restDur);
      }
      setCurrentIdx((idx) => Math.min(items.length - 1, idx + 1));
    }
  };

  const handleAddRepDelta = (delta: number) => {
    if (!started) setStarted(true);
    const nextReps = Math.max(0, currentSetRepsDone + delta);
    if (targetRepsNum > 0 && nextReps >= targetRepsNum) {
      handleCompleteSet();
    } else {
      setCompletedRepsMap((prev) => ({ ...prev, [activeInstId]: nextReps }));
    }
  };

  const handleStartManualRestTimer = () => {
    if (!started) setStarted(true);
    const sec = Math.max(15, currentMetrics.restSecondsInput || 60);
    setRestInitial(sec);
    setRestRemaining(sec);
  };

  const handleSkipExercise = () => {
    if (!started) setStarted(true);
    setSkippedIds((prev) => new Set(prev).add(activeInstId));
    setRestRemaining(null);
    if (safeIdx < items.length - 1) {
      setCurrentIdx((idx) => Math.min(items.length - 1, idx + 1));
    }
  };

  const handleReplaceExerciseInSession = async (newExerciseId: string, persistToWeek: boolean) => {
    setReplacedMap((prev) => ({ ...prev, [activeInstId]: newExerciseId }));
    setCompletedSetsMap((prev) => ({ ...prev, [activeInstId]: 0 }));
    setSkippedIds((prev) => {
      const next = new Set(prev);
      next.delete(activeInstId);
      return next;
    });
    const newEx = getExerciseById(newExerciseId);
    if (newEx) {
      const recWeight = calculateRecommendedWeightKg(newEx, exerciseRecords, machineLogs, profile);
      setMetricsMap((prev) => ({
        ...prev,
        [activeInstId]: {
          reps: newEx.defaultReps,
          weightInput:
            recWeight.recommendedKg !== null
              ? String(weightFromKg(recWeight.recommendedKg, settings.weightUnit))
              : '',
          durationSecondsInput: '',
          distanceInput: '',
          restSecondsInput: newEx.defaultRestSeconds,
          goodForm: true,
        },
      }));
    }
    if (persistToWeek && workoutDay) {
      const nextExList = workoutDay.exercises.map((item) =>
        item.instanceId === activeInstId ? { ...item, exerciseId: newExerciseId } : item
      );
      await updateDaySchedule({ ...workoutDay, exercises: nextExList });
    }
    setShowReplaceModal(false);
    setReplaceQuery('');
  };

  const handleResetSessionDraft = () => {
    try {
      localStorage.removeItem(draftKey);
    } catch {
      // ignore
    }
    setStarted(true);
    setPaused(false);
    setElapsedSeconds(0);
    setCurrentIdx(0);
    setCompletedSetsMap({});
    setCompletedRepsMap({});
    setExerciseActiveMap({});
    setSkippedIds(new Set());
    setMetricsMap({});
    setReplacedMap({});
    setRestRemaining(null);
    setRestoredDraftNotice(false);
  };

  const handleToggleStatus = () => {
    if (!started) setStarted(true);
    if (isSkipped) {
      setSkippedIds((prev) => {
        const next = new Set(prev);
        next.delete(activeInstId);
        return next;
      });
      if ((completedSetsMap[activeInstId] ?? 0) === 0) {
        setCompletedSetsMap((prev) => ({
          ...prev,
          [activeInstId]: activeItem.scheduled.sets,
        }));
      }
    } else {
      setCompletedSetsMap((prev) => ({ ...prev, [activeInstId]: 0 }));
      setSkippedIds((prev) => new Set(prev).add(activeInstId));
    }
  };

  const handleFinishWorkout = async () => {
    const nowIso = new Date().toISOString();
    const logs: CompletedExerciseLog[] = items.map((it) => {
      const instId = it.scheduled.instanceId;
      const doneSets = completedSetsMap[instId] ?? 0;
      const m = metricsMap[instId];
      const recW = calculateRecommendedWeightKg(
        it.exercise,
        exerciseRecords,
        machineLogs,
        profile,
        it.scheduled.reps
      );
      const fallbackWeightKg = recW.recommendedKg ?? undefined;
      const weightNum = m?.weightInput ? Number(m.weightInput) : 0;
      const resolvedWeightKg =
        weightNum > 0
          ? Number(weightToKg(weightNum, settings.weightUnit).toFixed(2))
          : m
          ? undefined
          : fallbackWeightKg;

      const durationNum = m?.durationSecondsInput ? Number(m.durationSecondsInput) : 0;
      const timerActiveSec = exerciseActiveMap[instId] ?? 0;
      const distanceNum = m?.distanceInput ? Number(m.distanceInput) : 0;
      const resolvedDistanceKm =
        distanceNum > 0
          ? Number(distanceToKm(distanceNum, settings.distanceUnit).toFixed(3))
          : undefined;
      const repsLabel = m?.reps?.trim() || it.scheduled.reps;

      const calc =
        doneSets > 0
          ? estimateExerciseCalories({
              exercise: it.exercise,
              weightKg: bodyWeightKg,
              setsCompleted: doneSets,
              reps: repsLabel,
              loadKg: resolvedWeightKg,
              activeDurationSeconds:
                durationNum > 0 ? Math.round(durationNum) : timerActiveSec > 0 ? timerActiveSec : undefined,
              distanceKm: resolvedDistanceKm,
            })
          : { estimatedCalories: 0, activeDurationSeconds: 0, modality: 'strength' as const };

      return {
        exerciseId: it.exercise!.id,
        exerciseName: it.exercise!.name,
        targetSets: it.scheduled.sets,
        completedSets: doneSets,
        reps: repsLabel,
        weightKg: resolvedWeightKg,
        durationSeconds: durationNum > 0 ? Math.round(durationNum) : undefined,
        activeDurationSeconds: calc.activeDurationSeconds,
        estimatedCalories: calc.estimatedCalories,
        modality: calc.modality,
        distanceKm: resolvedDistanceKm,
        restSeconds: m?.restSecondsInput ?? it.scheduled.restSeconds,
        goodForm: m?.goodForm ?? true,
        skipped: skippedIds.has(instId) && doneSets === 0,
      };
    });

    const completionPct =
      totalTargetSets > 0 ? Math.round((totalCompletedSets / totalTargetSets) * 100) : 100;

    // Session total strictly equals sum of individual exercise calories (no rest-time counting)
    const caloriesBurned = logs.reduce((sum, l) => sum + (l.estimatedCalories || 0), 0);
    const activeDurationSeconds = logs.reduce(
      (sum, l) => sum + (l.activeDurationSeconds || 0),
      0
    );

    const exerciseCalories = logs
      .filter((l) => !l.skipped && l.completedSets > 0)
      .map((l) => ({
        name: l.exerciseName,
        sets: l.completedSets,
        activeSec: l.activeDurationSeconds || 0,
        kcal: l.estimatedCalories || 0,
      }));

    const progressionReport: ExerciseProgressionFeedback[] = logs
      .filter((l) => !l.skipped && l.completedSets > 0)
      .map((l) =>
        analyzeExerciseProgression(
          l.exerciseId,
          {
            exerciseId: l.exerciseId,
            exerciseName: l.exerciseName,
            setsCompleted: l.completedSets,
            repsCompleted: l.reps,
            weightKg: l.weightKg,
            durationSeconds: l.durationSeconds,
            goodForm: l.goodForm,
            date: nowIso,
          },
          exerciseRecords,
          sleepRecoveryLogs
        )
      );

    await logCompletedWorkout({
      id: `wk-${Date.now()}`,
      date: nowIso,
      dayOfWeek,
      title: workoutDay.title,
      category: workoutDay.category || workoutDay.categoryLabel,
      durationSeconds: elapsedSeconds,
      activeDurationSeconds,
      caloriesBurned,
      completionPercentage: completionPct,
      exercises: logs,
    });

    try {
      localStorage.removeItem(draftKey);
    } catch {
      // ignore
    }

    setFinishedSummary({
      durationSeconds: elapsedSeconds,
      activeDurationSeconds,
      caloriesBurned,
      completionPercentage: completionPct,
      exerciseCalories,
      progressionReport,
    });
  };

  if (finishedSummary) {
    return (
      <div className="max-w-xl mx-auto bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-7 space-y-5">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-[#16A34A]/15 text-[#16A34A] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <p className="text-xs font-semibold text-[#16A34A]">Workout Saved to Device</p>
          <h1 className="font-display text-3xl font-bold text-[#101828] dark:text-white">
            Session Complete
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{workoutDay.title}</p>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3">
            <div className="font-mono-num text-xl font-bold">
              {formatDuration(finishedSummary.durationSeconds)}
            </div>
            <div className="text-[11px] text-slate-500">
              Total ({formatDuration(finishedSummary.activeDurationSeconds)} active)
            </div>
          </div>
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3">
            <div className="font-mono-num text-xl font-bold text-[#F97316]">
              {energyFromKcal(finishedSummary.caloriesBurned, settings.energyUnit)}
            </div>
            <div className="text-[11px] text-slate-500">
              Est. {settings.energyUnit} (no rest)
            </div>
          </div>
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3">
            <div className="font-mono-num text-xl font-bold">
              {finishedSummary.completionPercentage}%
            </div>
            <div className="text-[11px] text-slate-500">Completed</div>
          </div>
        </div>

        {finishedSummary.exerciseCalories.length > 0 && (
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 p-3.5 space-y-2 text-left">
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Per-Exercise Estimated Calorie Breakdown
            </div>
            <div className="divide-y divide-slate-200/60 dark:divide-slate-800 max-h-40 overflow-y-auto">
              {finishedSummary.exerciseCalories.map((row, idx) => (
                <div key={`${row.name}-${idx}`} className="py-1.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-[#101828] dark:text-white">
                    {row.name} ({row.sets} sets)
                  </span>
                  <span className="font-mono-num font-bold text-[#F97316]">
                    Est. {energyFromKcal(row.kcal, settings.energyUnit)} {settings.energyUnit}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {finishedSummary.progressionReport.length > 0 && (
          <div className="space-y-2.5 text-left">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1769FF]">
              <TrendingUp className="w-4 h-4" />
              <span>Progression & Next-Session Recommendations</span>
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {finishedSummary.progressionReport.map((item) => (
                <div
                  key={item.exerciseId}
                  className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 p-3.5 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-[#101828] dark:text-white">
                      {item.exerciseName}
                    </span>
                    <span
                      className={`text-[11px] font-semibold font-mono-num ${
                        item.deltaType === 'weight' || item.deltaType === 'reps' || item.deltaType === 'time'
                          ? 'text-[#16A34A]'
                          : item.deltaType === 'decline'
                          ? 'text-amber-600'
                          : 'text-[#1769FF]'
                      }`}
                    >
                      {item.improvementText}
                    </span>
                  </div>
                  {item.previousSummary && (
                    <p className="text-[11px] text-slate-500 font-mono-num">
                      Prev: {item.previousSummary} → Now: {item.currentSummary}
                    </p>
                  )}
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {item.recommendationText}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => navigateTab('progress')}
            className="min-h-[48px] rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold"
          >
            View Analytics
          </button>
          <button
            type="button"
            onClick={() => navigateTab('home')}
            className="min-h-[48px] rounded-xl bg-[#1769FF] text-white text-sm font-semibold"
          >
            Home Dashboard
          </button>
        </div>
      </div>
    );
  }

  const replacementCandidates = EXERCISES.filter((ex) => {
    const q = replaceQuery.trim().toLowerCase();
    if (!q) return ex.majorGroup === activeEx.majorGroup && ex.id !== activeEx.id;
    return (
      ex.id !== activeEx.id &&
      (ex.name.toLowerCase().includes(q) ||
        ex.majorGroup.toLowerCase().includes(q) ||
        ex.equipment.toLowerCase().includes(q))
    );
  }).slice(0, 18);

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      {/* Top Active Header */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigateTab('home')}
          aria-label="Exit workout"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="text-center min-w-0">
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
            Ex {safeIdx + 1}/{items.length} ·{' '}
            <span className="font-mono-num text-[#1769FF] font-semibold">
              {liveCompletionPct}% done
            </span>{' '}
            ·{' '}
            <span className="font-mono-num text-[#F97316] font-semibold">
              Est. {energyFromKcal(liveCalorieSummary.totalBurn, settings.energyUnit)}{' '}
              {settings.energyUnit}
            </span>
          </p>
          <div className="font-mono-num text-2xl font-bold text-[#101828] dark:text-white">
            {formatDuration(elapsedSeconds)}
          </div>
        </div>

        <button
          type="button"
          onClick={handleFinishWorkout}
          className="min-h-[44px] px-4 rounded-xl bg-[#16A34A] text-white text-xs font-semibold whitespace-nowrap"
        >
          Finish
        </button>
      </div>

      {/* Live Per-Exercise Timer & Calorie Burn Strip */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 px-3.5 py-2.5">
          <div className="text-[11px] text-slate-500">Exercise Active Time</div>
          <div className="font-mono-num text-base font-bold text-[#101828] dark:text-white">
            {formatDuration(currentActiveTimerSec)}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 px-3.5 py-2.5">
          <div className="text-[11px] text-slate-500">This Exercise Burn</div>
          <div className="font-mono-num text-base font-bold text-[#F97316]">
            Est. {energyFromKcal(liveCalorieSummary.currentBurn, settings.energyUnit)}{' '}
            {settings.energyUnit}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 px-3.5 py-2.5">
          <div className="text-[11px] text-slate-500">Session Total Burn</div>
          <div className="font-mono-num text-base font-bold text-[#16A34A]">
            Est. {energyFromKcal(liveCalorieSummary.totalBurn, settings.energyUnit)}{' '}
            {settings.energyUnit}
          </div>
        </div>
      </div>

      {/* Draft Restored Banner */}
      {restoredDraftNotice && (
        <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
          <span className="text-slate-700 dark:text-slate-200">
            Resumed your saved in-progress session automatically.
          </span>
          <button
            type="button"
            onClick={handleResetSessionDraft}
            className="text-[#1769FF] font-semibold flex items-center gap-1 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      )}

      {/* Rest Countdown Screen / Banner */}
      {restRemaining !== null && (
        <div className="bg-[#101828] text-white rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-blue-300 text-xs font-semibold">
              <Timer className="w-4 h-4" />
              <span>Rest Timer Running</span>
            </div>
            <span className="text-xs text-slate-400 font-mono-num">Target {restInitial}s</span>
          </div>

          <div className="text-center py-2">
            <div className="font-mono-num text-5xl font-bold">{restRemaining}s</div>
          </div>

          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-[#1769FF] transition-all duration-300"
              style={{
                width: `${Math.min(100, (restRemaining / Math.max(1, restInitial)) * 100)}%`,
              }}
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setRestRemaining((r) => (r !== null ? Math.max(5, r - 15) : null))}
              className="min-h-[44px] rounded-xl bg-white/10 text-xs font-semibold hover:bg-white/20"
            >
              -15s
            </button>
            <button
              type="button"
              onClick={() => setRestRemaining((r) => (r !== null ? r + 15 : null))}
              className="min-h-[44px] rounded-xl bg-white/10 text-xs font-semibold hover:bg-white/20"
            >
              +15s
            </button>
            <button
              type="button"
              onClick={() => setRestRemaining(null)}
              className="min-h-[44px] rounded-xl bg-[#EF4444] text-xs font-semibold flex items-center justify-center gap-1"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>Stop Rest</span>
            </button>
          </div>
        </div>
      )}

      {/* Current Exercise Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-[#1769FF]">
              {activeEx.majorGroup} · {activeEx.subGroup} · {activeEx.equipment}
            </p>
            <h1 className="font-display text-3xl font-bold text-[#101828] dark:text-white">
              {activeEx.name}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Target Muscles: <strong className="text-[#101828] dark:text-slate-200">{activeEx.primaryMuscle}</strong>
              {activeEx.targetMuscles.length > 1
                ? ` (${activeEx.targetMuscles.slice(0, 3).join(', ')})`
                : ''}
            </p>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <div>
              <span className="text-xs text-slate-500 block">Sets Done</span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <button
                  type="button"
                  onClick={() =>
                    setCompletedSetsMap((prev) => ({
                      ...prev,
                      [activeInstId]: Math.max(0, completedSets - 1),
                    }))
                  }
                  aria-label="Decrease completed sets"
                  className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 font-mono-num text-xs font-bold"
                >
                  -
                </button>
                <span className="font-mono-num font-bold text-lg px-1">
                  {completedSets} / {activeItem.scheduled.sets}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const nextVal = Math.min(activeItem.scheduled.sets + 5, completedSets + 1);
                    setCompletedSetsMap((prev) => ({
                      ...prev,
                      [activeInstId]: nextVal,
                    }));
                    if (
                      nextVal >= activeItem.scheduled.sets &&
                      autoAdvanceEnabled &&
                      safeIdx < items.length - 1
                    ) {
                      setCurrentIdx((idx) => Math.min(items.length - 1, idx + 1));
                    }
                  }}
                  aria-label="Increase completed sets"
                  className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 font-mono-num text-xs font-bold"
                >
                  +
                </button>
              </div>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Prescribed</span>
              <span className="font-mono-num font-bold text-lg">
                {activeItem.scheduled.sets} × {activeItem.scheduled.reps}
              </span>
            </div>
          </div>
        </div>

        {/* Real-Time Rep Counter + Stickman Pace Sync */}
        <div className="rounded-2xl bg-blue-50/60 dark:bg-blue-950/25 border border-blue-200/70 dark:border-blue-900/60 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2.5">
            <span className="font-semibold text-[#101828] dark:text-slate-100">
              Reps Tracked (Set {Math.min(activeItem.scheduled.sets, completedSets + 1)}):
            </span>
            <span className="font-mono-num font-bold text-base text-[#1769FF]">
              {targetRepsNum > 0
                ? `${currentSetRepsDone} / ${targetRepsNum}`
                : `${currentSetRepsDone} cycles`}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleAddRepDelta(-1)}
              className="min-h-[36px] min-w-[36px] px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-num font-bold"
            >
              -1
            </button>
            <button
              type="button"
              onClick={() => handleAddRepDelta(1)}
              className="min-h-[36px] px-2.5 rounded-lg bg-[#1769FF] text-white font-mono-num font-bold"
            >
              +1 Rep
            </button>
            <button
              type="button"
              onClick={() => handleAddRepDelta(5)}
              className="min-h-[36px] px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-num font-bold"
            >
              +5
            </button>
            <button
              type="button"
              onClick={() => setSyncRepsToStickman((s) => !s)}
              className={`min-h-[36px] px-2.5 rounded-lg border font-semibold ${
                syncRepsToStickman
                  ? 'border-[#16A34A]/50 bg-emerald-50 dark:bg-emerald-950/30 text-[#16A34A]'
                  : 'border-slate-200 dark:border-slate-700 text-slate-500'
              }`}
            >
              {syncRepsToStickman ? 'Tempo Sync On' : 'Tempo Sync Off'}
            </button>
            <button
              type="button"
              onClick={() => setAutoAdvanceEnabled((a) => !a)}
              className={`min-h-[36px] px-2.5 rounded-lg border font-semibold ${
                autoAdvanceEnabled
                  ? 'border-[#1769FF]/40 bg-white dark:bg-slate-900 text-[#1769FF]'
                  : 'border-slate-200 dark:border-slate-700 text-slate-500'
              }`}
            >
              {autoAdvanceEnabled ? 'Auto-Next On' : 'Manual Next'}
            </button>
          </div>
        </div>

        {/* Previous Performance + Recommended Weight Strip */}
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div>
            <span className="text-slate-500">Previous: </span>
            <span className="font-mono-num font-semibold text-slate-800 dark:text-slate-200">
              {previousExRecord
                ? `${previousExRecord.weightKg ? formatWeight(previousExRecord.weightKg, settings.weightUnit) : 'Bodyweight'} × ${previousExRecord.repsCompleted}`
                : 'No prior record'}
            </span>
          </div>
          <div>
            <span className="text-slate-500">Suggested: </span>
            <span className="font-mono-num font-semibold text-[#1769FF]">
              {recommendedWeightInfo.recommendedKg !== null
                ? formatWeight(recommendedWeightInfo.recommendedKg, settings.weightUnit)
                : 'Bodyweight'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleStartManualRestTimer}
              className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5"
            >
              <Timer className="w-4 h-4 text-[#1769FF]" />
              <span>Start Rest ({currentMetrics.restSecondsInput || 60}s)</span>
            </button>
            <button
              type="button"
              onClick={() => setShowReplaceModal(true)}
              className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Replace</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              setScreen({
                type: 'live_training',
                exerciseId: activeEx.id,
                targetSets: activeItem.scheduled.sets,
                targetReps: activeItem.scheduled.reps,
                restSeconds: currentMetrics.restSecondsInput,
                fromScreen: { type: 'active_workout', dayOfWeek },
              })
            }
            className="min-h-[44px] px-4 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shadow-sm transition"
          >
            <Camera className="w-4 h-4" />
            <span>START LIVE TRAINING</span>
          </button>
        </div>

        <ExerciseAnimator
          exercise={activeEx}
          workoutCompact
          prescribedMeta={`${activeItem.scheduled.sets} × ${activeItem.scheduled.reps}`}
          prevDisabled={safeIdx <= 0}
          nextDisabled={safeIdx >= items.length - 1}
          onPrevExercise={() => {
            setRestRemaining(null);
            setCurrentIdx((idx) => Math.max(0, idx - 1));
          }}
          onNextExercise={() => {
            setRestRemaining(null);
            setCurrentIdx((idx) => Math.min(items.length - 1, idx + 1));
          }}
          onRepComplete={() => {
            if (started && !paused && restRemaining === null && syncRepsToStickman) {
              handleAddRepDelta(1);
            }
          }}
        />

        {/* Detailed Set / Weight / Duration / Distance / Rest / Form Logging Inputs */}
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Performance Log ({activeEx.name})
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => updateCurrentMetrics({ goodForm: !currentMetrics.goodForm })}
                className={`min-h-[32px] px-3 rounded-lg text-xs font-semibold flex items-center gap-1 border ${
                  currentMetrics.goodForm
                    ? 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/30'
                    : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-300 dark:border-amber-800'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{currentMetrics.goodForm ? 'Clean Form' : 'Form Struggled'}</span>
              </button>
              <button
                type="button"
                onClick={handleToggleStatus}
                className={`min-h-[32px] px-3 rounded-lg text-xs font-semibold ${
                  isSkipped
                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                    : completedSets > 0
                    ? 'bg-[#16A34A]/15 text-[#16A34A]'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {isSkipped ? 'Skipped' : completedSets > 0 ? 'Completed' : 'Pending'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            <label className="block">
              <span className="text-[11px] text-slate-500">Reps Performed</span>
              <input
                type="text"
                value={currentMetrics.reps}
                onChange={(e) => updateCurrentMetrics({ reps: e.target.value })}
                placeholder={activeItem.scheduled.reps}
                className="mt-1 w-full min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-sm font-mono-num"
              />
            </label>

            <label className="block">
              <span className="text-[11px] text-slate-500">
                Weight ({settings.weightUnit})
              </span>
              <input
                type="number"
                min="0"
                step="0.5"
                value={currentMetrics.weightInput}
                onChange={(e) => updateCurrentMetrics({ weightInput: e.target.value })}
                placeholder="0"
                className="mt-1 w-full min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-sm font-mono-num"
              />
            </label>

            <label className="block">
              <span className="text-[11px] text-slate-500">Duration (sec)</span>
              <input
                type="number"
                min="0"
                step="5"
                value={currentMetrics.durationSecondsInput}
                onChange={(e) =>
                  updateCurrentMetrics({ durationSecondsInput: e.target.value })
                }
                placeholder="0"
                className="mt-1 w-full min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-sm font-mono-num"
              />
            </label>

            <label className="block">
              <span className="text-[11px] text-slate-500">
                Distance ({settings.distanceUnit})
              </span>
              <input
                type="number"
                min="0"
                step="0.1"
                value={currentMetrics.distanceInput}
                onChange={(e) => updateCurrentMetrics({ distanceInput: e.target.value })}
                placeholder="0"
                className="mt-1 w-full min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-sm font-mono-num"
              />
            </label>

            <label className="block col-span-2 sm:col-span-1">
              <span className="text-[11px] text-slate-500">Rest (sec)</span>
              <input
                type="number"
                min="0"
                step="5"
                value={currentMetrics.restSecondsInput}
                onChange={(e) =>
                  updateCurrentMetrics({
                    restSecondsInput: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="mt-1 w-full min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-sm font-mono-num"
              />
            </label>
          </div>
          {!currentMetrics.goodForm && (
            <p className="text-[11px] text-amber-700 dark:text-amber-300">
              Form marked as struggled — FitPlanner AI will hold weight until form is clean.
            </p>
          )}
        </div>

        <div className="space-y-3">
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 p-3.5 space-y-1">
            <h2 className="text-xs font-semibold text-[#1769FF]">
              Correct Posture & Starting Position
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {activeEx.startingPosition}
            </p>
            {getExerciseAnimation(activeEx.id)?.alignmentCue && (
              <p className="text-xs font-medium text-[#101828] dark:text-slate-200 pt-0.5">
                Spine & Joint Alignment: {getExerciseAnimation(activeEx.id)?.alignmentCue}
              </p>
            )}
          </div>

          <div>
            <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
              Step-by-Step Instructions & Breathing
            </h2>
            <ol className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
              {activeEx.instructions.map((step, idx) => (
                <li key={idx}>
                  <span className="font-mono-num text-xs font-bold text-[#1769FF] mr-2">
                    {idx + 1}.
                  </span>
                  {step}
                </li>
              ))}
            </ol>
            <p className="mt-2 text-xs text-[#1769FF] font-medium">
              Breathing: {activeEx.breathingTechnique}
            </p>
          </div>

          {activeEx.commonMistakes.length > 0 && (
            <div className="rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900/40 p-3.5 space-y-1">
              <h3 className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                Common Mistakes to Avoid
              </h3>
              <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                {activeEx.commonMistakes.map((mistake, idx) => (
                  <li key={idx}>{mistake}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Control Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
          {!started ? (
            <button
              type="button"
              onClick={() => setStarted(true)}
              className="col-span-2 min-h-[48px] rounded-xl bg-[#1769FF] text-white text-sm font-semibold flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start</span>
            </button>
          ) : paused ? (
            <button
              type="button"
              onClick={() => setPaused(false)}
              className="min-h-[48px] rounded-xl bg-[#1769FF] text-white text-sm font-semibold flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Resume</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setPaused(true)}
              className="min-h-[48px] rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold flex items-center justify-center gap-2"
            >
              <Pause className="w-4 h-4" />
              <span>Pause</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCompleteSet}
            className={`${
              !started ? 'col-span-2' : 'col-span-1 sm:col-span-2'
            } min-h-[48px] rounded-xl bg-[#16A34A] text-white text-sm font-semibold flex items-center justify-center gap-2`}
          >
            <Check className="w-4 h-4" />
            <span>
              {completedSets >= activeItem.scheduled.sets ? 'Next Exercise' : 'Log Set Done'}
            </span>
          </button>

          {started && (
            <button
              type="button"
              onClick={handleSkipExercise}
              className="col-span-2 sm:col-span-1 min-h-[48px] rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold flex items-center justify-center gap-2 text-slate-600 dark:text-slate-300"
            >
              <SkipForward className="w-4 h-4" />
              <span>Skip</span>
            </button>
          )}
        </div>
      </div>

      {/* Next Exercise Preview Card */}
      {safeIdx < items.length - 1 && items[safeIdx + 1]?.exercise && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-[#1769FF]">
              Next Up ({items[safeIdx + 1].scheduled.phase === 'cooldown' ? 'Cool-Down' : `Exercise ${safeIdx + 2}`})
            </div>
            <div className="font-semibold text-sm text-[#101828] dark:text-white truncate">
              {items[safeIdx + 1].exercise!.name}
            </div>
            <div className="text-xs text-slate-500 tabular-nums">
              {items[safeIdx + 1].scheduled.sets} sets × {items[safeIdx + 1].scheduled.reps} ·{' '}
              {items[safeIdx + 1].exercise!.primaryMuscle}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCurrentIdx(safeIdx + 1)}
            className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold shrink-0"
          >
            Jump Next
          </button>
        </div>
      )}

      {/* Exercise Queue Strip */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2.5">
          Session Queue
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {items.map((it, idx) => {
            const done = (completedSetsMap[it.scheduled.instanceId] ?? 0) >= it.scheduled.sets;
            const skipped = skippedIds.has(it.scheduled.instanceId);
            const active = idx === safeIdx;
            return (
              <button
                key={it.scheduled.instanceId}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border transition ${
                  active
                    ? 'bg-[#1769FF] text-white border-[#1769FF]'
                    : done
                    ? 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/30'
                    : skipped
                    ? 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border-amber-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {idx + 1}. {it.exercise!.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Inline Replace Exercise Modal */}
      {showReplaceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-xl font-bold text-[#101828] dark:text-white">
                  Replace {activeEx.name}
                </h3>
                <p className="text-xs text-slate-500">
                  Showing {activeEx.majorGroup} alternatives first
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowReplaceModal(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={replaceQuery}
                onChange={(e) => setReplaceQuery(e.target.value)}
                placeholder="Search any exercise or equipment..."
                className="w-full min-h-[42px] pl-9 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              />
            </div>

            <div className="overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 flex-1">
              {replacementCandidates.map((cand) => (
                <div key={cand.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-[#101828] dark:text-white truncate">
                      {cand.name}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {cand.majorGroup} · {cand.equipment} · {cand.difficulty}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleReplaceExerciseInSession(cand.id, false)}
                      className="min-h-[34px] px-2.5 rounded-lg bg-[#1769FF] text-white text-[11px] font-semibold"
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleReplaceExerciseInSession(cand.id, true)}
                      className="min-h-[34px] px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold"
                    >
                      Always
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const StandaloneRestTimerScreen: React.FC<{
  seconds: number;
  returnTo: import('../types/fitness').AppScreen;
}> = ({ seconds, returnTo }) => {
  const { setScreen } = useFitness();
  const [remaining, setRemaining] = useState(seconds);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    if (!running || remaining <= 0) return;
    const id = window.setInterval(() => {
      setRemaining((r) => (r > 0 ? r - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, remaining]);

  return (
    <div className="max-w-md mx-auto bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-7 text-center space-y-6">
      <p className="text-xs font-semibold text-[#1769FF]">Rest Timer</p>
      <div className="font-mono-num text-6xl font-bold text-[#101828] dark:text-white">
        {formatDuration(remaining)}
      </div>
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => setRemaining((r) => Math.max(0, r - 15))}
          className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold"
        >
          -15s
        </button>
        <button
          type="button"
          onClick={() => setRunning((x) => !x)}
          className="min-h-[44px] rounded-xl bg-[#1769FF] text-white text-sm font-semibold"
        >
          {running ? 'Pause' : 'Resume'}
        </button>
        <button
          type="button"
          onClick={() => setRemaining((r) => r + 15)}
          className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold"
        >
          +15s
        </button>
      </div>
      <button
        type="button"
        onClick={() => setScreen(returnTo)}
        className="w-full min-h-[44px] rounded-xl bg-[#101828] dark:bg-white text-white dark:text-[#101828] text-sm font-semibold"
      >
        Done
      </button>
    </div>
  );
};
