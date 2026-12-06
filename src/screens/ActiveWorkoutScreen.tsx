import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Check,
  CheckCircle2,
  Pause,
  Play,
  SkipForward,
  Timer,
} from 'lucide-react';
import { ExerciseAnimator } from '../components/ExerciseAnimator';
import { useFitness } from '../context/FitnessContext';
import { getExerciseById } from '../data/exercises';
import { CompletedExerciseLog, DayOfWeek } from '../types/fitness';
import {
  distanceToKm,
  energyFromKcal,
  formatDuration,
  weightToKg,
} from '../utils/fitnessMath';

interface ExerciseSessionMetrics {
  reps: string;
  weightInput: string;
  durationSecondsInput: string;
  distanceInput: string;
  restSecondsInput: number;
}

export const ActiveWorkoutScreen: React.FC<{ dayOfWeek: DayOfWeek }> = ({ dayOfWeek }) => {
  const { schedules, profile, settings, logCompletedWorkout, navigateTab, setScreen } =
    useFitness();
  const workoutDay = schedules.find((s) => s.dayOfWeek === dayOfWeek);

  const items = useMemo(() => {
    if (!workoutDay) return [];
    return workoutDay.exercises
      .map((scheduled) => ({
        scheduled,
        exercise: getExerciseById(scheduled.exerciseId),
      }))
      .filter((x) => Boolean(x.exercise));
  }, [workoutDay]);

  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [completedSetsMap, setCompletedSetsMap] = useState<Record<string, number>>({});
  const [skippedIds, setSkippedIds] = useState<Set<string>>(() => new Set());
  const [metricsMap, setMetricsMap] = useState<Record<string, ExerciseSessionMetrics>>({});

  // Rest countdown overlay state
  const [restRemaining, setRestRemaining] = useState<number | null>(null);
  const [restInitial, setRestInitial] = useState<number>(60);
  const [finishedSummary, setFinishedSummary] = useState<{
    durationSeconds: number;
    caloriesBurned: number;
    completionPercentage: number;
  } | null>(null);

  // Total workout clock
  useEffect(() => {
    if (!started || paused || finishedSummary) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [started, paused, finishedSummary]);

  // Rest countdown clock
  useEffect(() => {
    if (restRemaining === null || paused || finishedSummary) return;
    if (restRemaining <= 0) {
      setRestRemaining(null);
      return;
    }
    const id = window.setInterval(() => {
      setRestRemaining((prev) => (prev !== null && prev > 1 ? prev - 1 : null));
    }, 1000);
    return () => window.clearInterval(id);
  }, [restRemaining, paused, finishedSummary]);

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

  const activeItem = items[currentIdx];
  const activeEx = activeItem.exercise!;
  const activeInstId = activeItem.scheduled.instanceId;
  const completedSets = completedSetsMap[activeInstId] ?? 0;
  const isSkipped = skippedIds.has(activeInstId);

  const currentMetrics: ExerciseSessionMetrics = metricsMap[activeInstId] || {
    reps: activeItem.scheduled.reps,
    weightInput: '',
    durationSecondsInput: '',
    distanceInput: '',
    restSecondsInput: activeItem.scheduled.restSeconds,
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

  const totalTargetSets = items.reduce((sum, it) => sum + it.scheduled.sets, 0);
  const totalCompletedSets = items.reduce(
    (sum, it) => sum + (completedSetsMap[it.scheduled.instanceId] ?? 0),
    0
  );

  const handleCompleteSet = () => {
    if (!started) setStarted(true);
    setPaused(false);
    // Unskip if user logs a set
    if (skippedIds.has(activeInstId)) {
      setSkippedIds((prev) => {
        const next = new Set(prev);
        next.delete(activeInstId);
        return next;
      });
    }

    const nextCount = Math.min(activeItem.scheduled.sets, completedSets + 1);
    setCompletedSetsMap((prev) => ({ ...prev, [activeInstId]: nextCount }));

    const restDur = currentMetrics.restSecondsInput;
    if (nextCount < activeItem.scheduled.sets && restDur > 0) {
      setRestInitial(restDur);
      setRestRemaining(restDur);
    } else if (nextCount >= activeItem.scheduled.sets && currentIdx < items.length - 1) {
      if (restDur > 0) {
        setRestInitial(restDur);
        setRestRemaining(restDur);
      }
      setCurrentIdx((idx) => idx + 1);
    }
  };

  const handleSkipExercise = () => {
    if (!started) setStarted(true);
    setSkippedIds((prev) => new Set(prev).add(activeInstId));
    setRestRemaining(null);
    if (currentIdx < items.length - 1) {
      setCurrentIdx((idx) => idx + 1);
    }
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
    const logs: CompletedExerciseLog[] = items.map((it) => {
      const instId = it.scheduled.instanceId;
      const doneSets = completedSetsMap[instId] ?? 0;
      const m = metricsMap[instId];
      const weightNum = m?.weightInput ? Number(m.weightInput) : 0;
      const durationNum = m?.durationSecondsInput ? Number(m.durationSecondsInput) : 0;
      const distanceNum = m?.distanceInput ? Number(m.distanceInput) : 0;

      return {
        exerciseId: it.exercise!.id,
        exerciseName: it.exercise!.name,
        targetSets: it.scheduled.sets,
        completedSets: doneSets,
        reps: m?.reps?.trim() || it.scheduled.reps,
        weightKg:
          weightNum > 0
            ? Number(weightToKg(weightNum, settings.weightUnit).toFixed(2))
            : undefined,
        durationSeconds: durationNum > 0 ? Math.round(durationNum) : undefined,
        distanceKm:
          distanceNum > 0
            ? Number(distanceToKm(distanceNum, settings.distanceUnit).toFixed(3))
            : undefined,
        restSeconds: m?.restSecondsInput ?? it.scheduled.restSeconds,
        skipped: skippedIds.has(instId) && doneSets === 0,
      };
    });

    const completionPct =
      totalTargetSets > 0 ? Math.round((totalCompletedSets / totalTargetSets) * 100) : 100;

    const avgCalsPerMin =
      items.reduce((sum, it) => sum + (it.exercise?.caloriesPerMinute || 6), 0) / items.length;
    const weightFactor = profile?.weightKg ? profile.weightKg / 70 : 1;
    const activeMinutes = Math.max(
      1,
      Math.round(elapsedSeconds / 60) || Math.round(totalCompletedSets * 1.5)
    );
    const caloriesBurned = Math.max(
      15,
      Math.round(avgCalsPerMin * activeMinutes * weightFactor * Math.max(0.4, completionPct / 100))
    );

    await logCompletedWorkout({
      id: `wk-${Date.now()}`,
      date: new Date().toISOString(),
      dayOfWeek,
      title: workoutDay.title,
      durationSeconds: elapsedSeconds,
      caloriesBurned,
      completionPercentage: completionPct,
      exercises: logs,
    });

    setFinishedSummary({
      durationSeconds: elapsedSeconds,
      caloriesBurned,
      completionPercentage: completionPct,
    });
  };

  if (finishedSummary) {
    return (
      <div className="max-w-lg mx-auto bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-7 text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-[#16A34A]/15 text-[#16A34A] flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <div>
          <p className="text-xs font-semibold text-[#16A34A]">Workout Saved to Device</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#101828] dark:text-white">
            Session Complete
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{workoutDay.title}</p>
        </div>

        <div className="grid grid-cols-3 gap-3 pt-2">
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3">
            <div className="font-mono-num text-xl font-bold">
              {formatDuration(finishedSummary.durationSeconds)}
            </div>
            <div className="text-[11px] text-slate-500">Duration</div>
          </div>
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3">
            <div className="font-mono-num text-xl font-bold">
              {energyFromKcal(finishedSummary.caloriesBurned, settings.energyUnit)}
            </div>
            <div className="text-[11px] text-slate-500">{settings.energyUnit} burned</div>
          </div>
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3">
            <div className="font-mono-num text-xl font-bold">
              {finishedSummary.completionPercentage}%
            </div>
            <div className="text-[11px] text-slate-500">Completed</div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigateTab('home')}
          className="w-full min-h-[48px] rounded-xl bg-[#1769FF] text-white text-sm font-semibold"
        >
          Back to Home Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      {/* Top Active Header */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigateTab('home')}
          aria-label="Exit workout"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="text-center">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Exercise {currentIdx + 1} of {items.length} · {workoutDay.title}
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
          Complete
        </button>
      </div>

      {/* Rest Countdown Screen / Banner */}
      {restRemaining !== null && (
        <div className="bg-[#101828] text-white rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-blue-300 text-xs font-semibold">
              <Timer className="w-4 h-4" />
              <span>Rest Countdown</span>
            </div>
            <span className="text-xs text-slate-400">Target {restInitial}s</span>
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
              className="min-h-[44px] rounded-xl bg-[#1769FF] text-xs font-semibold"
            >
              Skip Rest
            </button>
          </div>
        </div>
      )}

      {/* Current Exercise Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-[#1769FF]">
              {activeEx.majorGroup} · {activeEx.subGroup}
            </p>
            <h1 className="font-display text-3xl font-bold text-[#101828] dark:text-white">
              {activeEx.name}
            </h1>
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
                  className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 font-mono-num text-xs font-bold"
                >
                  -
                </button>
                <span className="font-mono-num font-bold text-lg px-1">
                  {completedSets} / {activeItem.scheduled.sets}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setCompletedSetsMap((prev) => ({
                      ...prev,
                      [activeInstId]: Math.min(activeItem.scheduled.sets + 5, completedSets + 1),
                    }))
                  }
                  aria-label="Increase completed sets"
                  className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 font-mono-num text-xs font-bold"
                >
                  +
                </button>
              </div>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Target</span>
              <span className="font-mono-num font-bold text-lg">{activeItem.scheduled.reps}</span>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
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

        <ExerciseAnimator exercise={activeEx} workoutCompact />

        {/* Detailed Set / Weight / Duration / Distance / Rest Logging Inputs */}
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Performance Log ({activeEx.name})
            </span>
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
              Status: {isSkipped ? 'Skipped' : completedSets > 0 ? 'Completed' : 'Pending'}
            </button>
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
        </div>

        <div>
          <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
            Form & Breathing Cues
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
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Breathing: {activeEx.breathingTechnique}
          </p>
        </div>

        {/* Control Buttons: Start / Pause / Resume / Skip / Complete Set */}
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

      {/* Exercise Queue Strip */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2.5">
          Session Queue
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {items.map((it, idx) => {
            const done = (completedSetsMap[it.scheduled.instanceId] ?? 0) >= it.scheduled.sets;
            const skipped = skippedIds.has(it.scheduled.instanceId);
            const active = idx === currentIdx;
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
