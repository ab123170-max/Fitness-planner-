import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Camera,
  ChevronDown,
  ChevronUp,
  Clock,
  Dumbbell,
  Edit3,
  Flame,
  Layers,
  Play,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { ExerciseAnimator } from '../components/ExerciseAnimator';
import { InlineRestTimer } from '../components/InlineRestTimer';
import { useFitness } from '../context/FitnessContext';
import { getExerciseById } from '../data/exercises';
import { getExerciseAnimation } from '../data/exerciseAnimations';
import { DAYS_OF_WEEK } from '../data/programs';
import { getTodayDayOfWeek } from '../db/database';
import { DayOfWeek } from '../types/fitness';
import { estimateExerciseCalories } from '../utils/calorieEngine';
import { formatEnergy, formatWeight } from '../utils/fitnessMath';
import {
  analyzeExerciseProgression,
  analyzeMuscleRecovery,
  calculateRecommendedWeightKg,
} from '../utils/progressionEngine';

export const DailyWorkoutScreen: React.FC<{ dayOfWeek?: DayOfWeek }> = ({ dayOfWeek }) => {
  const {
    schedules,
    profile,
    settings,
    exerciseRecords,
    machineLogs,
    completedWorkouts,
    sleepRecoveryLogs,
    adaptScheduleToEquipment,
    setScreen,
    navigateTab,
  } = useFitness();

  const todayDay = getTodayDayOfWeek();
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(dayOfWeek || todayDay);
  const [expandedAnimId, setExpandedAnimId] = useState<string | null>(null);
  const [expandedTipsId, setExpandedTipsId] = useState<string | null>(null);

  const [adaptMsg, setAdaptMsg] = useState<string | null>(null);
  const weightKg = profile?.weightKg || 72;

  const schedule = schedules.find((s) => s.dayOfWeek === selectedDay) || schedules[0];

  const warmupItems = useMemo(() => {
    if (!schedule?.warmupExercises) return [];
    return schedule.warmupExercises
      .map((s) => ({ scheduled: s, exercise: getExerciseById(s.exerciseId) }))
      .filter((x): x is { scheduled: typeof x.scheduled; exercise: NonNullable<typeof x.exercise> } => Boolean(x.exercise));
  }, [schedule]);

  const cooldownItems = useMemo(() => {
    if (!schedule?.cooldownExercises) return [];
    return schedule.cooldownExercises
      .map((s) => ({ scheduled: s, exercise: getExerciseById(s.exerciseId) }))
      .filter((x): x is { scheduled: typeof x.scheduled; exercise: NonNullable<typeof x.exercise> } => Boolean(x.exercise));
  }, [schedule]);

  const items = useMemo(() => {
    if (!schedule) return [];
    return schedule.exercises
      .map((scheduled) => {
        const exercise = getExerciseById(scheduled.exerciseId);
        if (!exercise) return null;
        const weightRec = calculateRecommendedWeightKg(
          exercise,
          exerciseRecords,
          machineLogs,
          profile,
          scheduled.reps
        );
        const latestRec = exerciseRecords
          .filter((r) => r.exerciseId === exercise.id && r.status !== 'skipped')
          .sort((a, b) => (a.date < b.date ? 1 : -1))[0];
        const progression = latestRec
          ? analyzeExerciseProgression(
              exercise.id,
              latestRec,
              exerciseRecords,
              sleepRecoveryLogs,
              scheduled.reps
            )
          : null;
        const calEstimate = estimateExerciseCalories({
          exercise,
          weightKg,
          setsCompleted: scheduled.sets,
          reps: scheduled.reps,
          loadKg: weightRec.recommendedKg ?? undefined,
        });
        return { scheduled, exercise, weightRec, latestRec, progression, calEstimate };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [schedule, exerciseRecords, machineLogs, profile, sleepRecoveryLogs, weightKg]);

  const firstInstanceId = items[0]?.scheduled.instanceId || null;

  useEffect(() => {
    setExpandedAnimId(firstInstanceId);
  }, [selectedDay, firstInstanceId]);

  const recoverySummary = useMemo(
    () => analyzeMuscleRecovery(completedWorkouts, sleepRecoveryLogs),
    [completedWorkouts, sleepRecoveryLogs]
  );

  const targetedOvertrainedWarnings = useMemo(() => {
    const groupsInDay = new Set(items.map((it) => it.exercise.majorGroup));
    return recoverySummary.overtrainedGroups.filter((g) => groupsInDay.has(g.group));
  }, [items, recoverySummary.overtrainedGroups]);

  const totalSets = items.reduce((s, it) => s + it.scheduled.sets, 0);
  const estSessionCalories = useMemo(() => {
    const mainSum = items.reduce((s, it) => s + it.calEstimate.estimatedCalories, 0);
    const warmSum = warmupItems.reduce(
      (s, it) =>
        s +
        estimateExerciseCalories({
          exercise: it.exercise,
          weightKg,
          setsCompleted: it.scheduled.sets,
          reps: it.scheduled.reps,
        }).estimatedCalories,
      0
    );
    const coolSum = cooldownItems.reduce(
      (s, it) =>
        s +
        estimateExerciseCalories({
          exercise: it.exercise,
          weightKg,
          setsCompleted: it.scheduled.sets,
          reps: it.scheduled.reps,
        }).estimatedCalories,
      0
    );
    return mainSum + warmSum + coolSum;
  }, [items, warmupItems, cooldownItems, weightKg]);

  const handleAutoAdapt = async () => {
    const swaps = await adaptScheduleToEquipment();
    setAdaptMsg(
      swaps > 0
        ? `Adapted ${swaps} exercise${swaps > 1 ? 's' : ''} to match your equipment (${(profile?.equipment || ['Bodyweight Only']).join(', ')}).`
        : `All scheduled exercises already match your available equipment.`
    );
    setTimeout(() => setAdaptMsg(null), 3500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigateTab('home')}
            aria-label="Back to home"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <p className="text-xs font-semibold text-[#1769FF]">
              {selectedDay === todayDay ? "Today's Workout Plan" : `${selectedDay} Workout Plan`}
            </p>
            <h1 className="font-display text-3xl font-bold text-[#101828] dark:text-white">
              {schedule?.title || 'Daily Workout'}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {schedule && (
            <button
              type="button"
              onClick={() => setScreen({ type: 'workout_detail', dayOfWeek: selectedDay })}
              className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold flex items-center gap-1.5"
            >
              <Edit3 className="w-4 h-4" />
              <span>Customize</span>
            </button>
          )}
          {schedule && !schedule.isRecoveryDay && items.length > 0 && (
            <button
              type="button"
              onClick={() => setScreen({ type: 'active_workout', dayOfWeek: selectedDay })}
              className="min-h-[44px] px-5 rounded-xl bg-[#1769FF] hover:bg-[#1255D6] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>START WORKOUT</span>
            </button>
          )}
        </div>
      </div>

      {/* Day Switcher Strip */}
      <div className="grid grid-cols-7 gap-1.5">
        {DAYS_OF_WEEK.map((d) => {
          const item = schedules.find((s) => s.dayOfWeek === d);
          const active = d === selectedDay;
          return (
            <button
              key={d}
              type="button"
              onClick={() => setSelectedDay(d)}
              className={`min-h-[54px] rounded-2xl p-1.5 flex flex-col items-center justify-center border text-center transition ${
                active
                  ? 'bg-[#1769FF] text-white border-[#1769FF]'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              <span className="text-[11px] font-semibold">
                {d.slice(0, 3)}
                {d === todayDay ? '•' : ''}
              </span>
              <span className={`text-[10px] font-mono-num ${active ? 'text-blue-100' : 'text-slate-400'}`}>
                {item?.isRecoveryDay ? 'Rest' : `${item?.exercises.length || 0} ex`}
              </span>
            </button>
          );
        })}
      </div>

      {/* Recovery / Overtraining Warning if applicable */}
      {(targetedOvertrainedWarnings.length > 0 || recoverySummary.needsRecoveryDay) &&
        !schedule?.isRecoveryDay && (
          <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-900 dark:text-amber-200 space-y-0.5">
                <p className="font-semibold">Recovery Advisory</p>
                <p>
                  {targetedOvertrainedWarnings.length > 0
                    ? targetedOvertrainedWarnings.map((w) => w.warning).join(' ')
                    : recoverySummary.overallRecommendation}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setScreen({ type: 'recovery_tracker' })}
              className="min-h-[40px] px-3.5 rounded-xl bg-amber-600 text-white text-xs font-semibold whitespace-nowrap self-start sm:self-auto"
            >
              Check Recovery
            </button>
          </div>
        )}

      {/* Session Overview Strip */}
      {schedule && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Activity className="w-3.5 h-3.5 text-[#1769FF]" />
                <span>Target Muscles</span>
              </div>
              <div className="mt-1 font-semibold text-sm text-[#101828] dark:text-white">
                {schedule.muscleGroups.join(', ')}
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Clock className="w-3.5 h-3.5 text-[#1769FF]" />
                <span>Est. Duration</span>
              </div>
              <div className="mt-1 font-mono-num font-bold text-lg text-[#101828] dark:text-white">
                {schedule.durationMinutes} min
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Flame className="w-3.5 h-3.5 text-[#F97316]" />
                <span>Est. Session Burn</span>
              </div>
              <div className="mt-1 font-mono-num font-bold text-lg text-[#F97316]">
                Est. {formatEnergy(estSessionCalories, settings.energyUnit)}
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Layers className="w-3.5 h-3.5 text-[#16A34A]" />
                <span>Volume & Level</span>
              </div>
              <div className="mt-1 font-mono-num font-bold text-sm text-[#101828] dark:text-white">
                {items.length} ex · {totalSets} sets · {schedule.difficulty}
              </div>
            </div>
          </div>

          {/* Equipment Adaptation Row */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-500 dark:text-slate-400">
              My Equipment:{' '}
              <strong className="text-[#101828] dark:text-white">
                {(profile?.equipment || ['Bodyweight Only']).join(', ')}
              </strong>
            </span>
            <button
              type="button"
              onClick={() => void handleAutoAdapt()}
              className="min-h-[36px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 font-semibold text-[#1769FF] flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Adapt to My Equipment</span>
            </button>
          </div>
          {adaptMsg && <p className="text-xs font-medium text-[#16A34A]">{adaptMsg}</p>}
        </div>
      )}

      {/* Warm-Up Block */}
      {!schedule?.isRecoveryDay && warmupItems.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
          <div className="text-xs font-semibold text-[#16A34A]">
            Warm-Up Phase ({warmupItems.length})
          </div>
          <div className="flex flex-wrap gap-2">
            {warmupItems.map((w) => (
              <button
                key={w.scheduled.instanceId}
                type="button"
                onClick={() =>
                  setScreen({
                    type: 'exercise_detail',
                    exerciseId: w.exercise.id,
                    fromScreen: { type: 'daily_workout', dayOfWeek: selectedDay },
                  })
                }
                className="min-h-[36px] px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-medium text-[#101828] dark:text-white"
              >
                {w.exercise.name} · {w.scheduled.reps}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Exercises List */}
      {schedule?.isRecoveryDay && items.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-7 text-center space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#101828] dark:text-white">
            Active Recovery & Rest Day
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Your muscles rebuild strength during rest. Log sleep & recovery readiness, or go for a
            light walk to accumulate daily steps.
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => setScreen({ type: 'recovery_tracker' })}
              className="min-h-[44px] px-4 rounded-xl bg-[#16A34A] text-white text-xs font-semibold"
            >
              Log Recovery & Sleep
            </button>
            <button
              type="button"
              onClick={() => setScreen({ type: 'pedometer' })}
              className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
            >
              Open Step Counter
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map(({ scheduled, exercise, weightRec, latestRec, progression, calEstimate }, idx) => {
            const animOpen = expandedAnimId === scheduled.instanceId;
            const tipsOpen = expandedTipsId === scheduled.instanceId;

            return (
              <div
                key={scheduled.instanceId}
                className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="w-8 h-8 rounded-xl bg-[#1769FF]/10 text-[#1769FF] font-mono-num text-sm font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-xl font-bold text-[#101828] dark:text-white">
                          {exercise.name}
                        </h2>
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          · {exercise.difficulty}
                        </span>
                        <span className="text-[11px] font-mono-num font-bold text-[#F97316]">
                          · Est. {formatEnergy(calEstimate.estimatedCalories, settings.energyUnit)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Target: {exercise.primaryMuscle}
                        {exercise.targetMuscles.length > 0 ? ` (${exercise.targetMuscles.join(', ')})` : ''}
                        {' · '}
                        Equipment: {exercise.equipment}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setScreen({
                          type: 'live_training',
                          exerciseId: exercise.id,
                          targetSets: scheduled.sets,
                          targetReps: scheduled.reps,
                          restSeconds: scheduled.restSeconds,
                          fromScreen: { type: 'daily_workout', dayOfWeek: selectedDay },
                        })
                      }
                      className="min-h-[40px] px-3 rounded-xl bg-[#16A34A] text-white text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>Live Camera</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setScreen({
                          type: 'exercise_detail',
                          exerciseId: exercise.id,
                          fromScreen: { type: 'daily_workout', dayOfWeek: selectedDay },
                        })
                      }
                      className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#1769FF]"
                    >
                      Full Guide
                    </button>
                  </div>
                </div>

                {/* Sets / Reps / Recommended Weight / Rest */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3">
                    <span className="text-[11px] text-slate-500 block">Sets × Reps</span>
                    <span className="font-mono-num text-base font-bold text-[#101828] dark:text-white">
                      {scheduled.sets} × {scheduled.reps}
                    </span>
                  </div>
                  <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3">
                    <span className="text-[11px] text-slate-500 block">Recommended Weight</span>
                    <span className="font-mono-num text-base font-bold text-[#1769FF]">
                      {weightRec.recommendedKg !== null
                        ? formatWeight(weightRec.recommendedKg, settings.weightUnit)
                        : 'Bodyweight'}
                    </span>
                  </div>
                  <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3">
                    <span className="text-[11px] text-slate-500 block">Rest Period</span>
                    <span className="font-mono-num text-base font-bold text-[#101828] dark:text-white">
                      {scheduled.restSeconds > 0 ? `${scheduled.restSeconds} sec` : 'Continuous'}
                    </span>
                  </div>
                  <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3">
                    <span className="text-[11px] text-slate-500 block">Previous Best / Last</span>
                    <span className="font-mono-num text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {latestRec
                        ? `${latestRec.weightKg ? formatWeight(latestRec.weightKg, settings.weightUnit) : 'BW'} × ${latestRec.repsCompleted}`
                        : 'First session'}
                    </span>
                  </div>
                </div>

                {/* Progression Tip */}
                <div className="rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/60 dark:border-blue-900/50 px-3.5 py-2.5 flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200">
                  <TrendingUp className="w-4 h-4 text-[#1769FF] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-[#1769FF]">
                      {progression ? `${progression.improvementText} · ` : ''}
                    </span>
                    <span>{progression ? progression.recommendationText : weightRec.rationale}</span>
                  </div>
                </div>

                {/* Expandable Animation & Instructions */}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setExpandedAnimId(animOpen ? null : scheduled.instanceId)}
                    className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Dumbbell className="w-3.5 h-3.5 text-[#1769FF]" />
                    <span>{animOpen ? 'Hide Animation' : 'Watch Exercise Animation'}</span>
                    {animOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpandedTipsId(tipsOpen ? null : scheduled.instanceId)}
                    className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                    <span>{tipsOpen ? 'Hide Form & Mistakes' : 'Posture & Common Mistakes'}</span>
                    {tipsOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                </div>

                {animOpen && (
                  <div className="pt-1 space-y-3">
                    <ExerciseAnimator exercise={exercise} workoutCompact />
                    <InlineRestTimer
                      defaultSeconds={scheduled.restSeconds || exercise.defaultRestSeconds || 60}
                      compact
                    />
                  </div>
                )}

                {tipsOpen && (
                  <div className="grid sm:grid-cols-2 gap-3 pt-1 text-xs">
                    <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3.5 space-y-1.5">
                      <p className="font-semibold text-[#101828] dark:text-white">
                        Correct Posture & Step-by-Step Instructions
                      </p>
                      <p className="text-slate-600 dark:text-slate-300">
                        <span className="font-semibold">Starting Position:</span> {exercise.startingPosition}
                      </p>
                      {getExerciseAnimation(exercise.id)?.alignmentCue && (
                        <p className="text-[#1769FF] font-medium">
                          Posture Cue: {getExerciseAnimation(exercise.id)?.alignmentCue}
                        </p>
                      )}
                      <ol className="list-decimal pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                        {exercise.instructions.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ol>
                    </div>
                    <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3.5 space-y-1.5">
                      <p className="font-semibold text-[#101828] dark:text-white">
                        Common Mistakes & Breathing
                      </p>
                      <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                        {exercise.commonMistakes.map((m, i) => (
                          <li key={i}>{m}</li>
                        ))}
                      </ul>
                      <p className="pt-1 text-[#1769FF] font-medium">
                        Breathing: {exercise.breathingTechnique}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Cool-Down Block */}
      {cooldownItems.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
          <div className="text-xs font-semibold text-[#1769FF]">
            Cool-Down & Recovery Mobility ({cooldownItems.length})
          </div>
          <div className="flex flex-wrap gap-2">
            {cooldownItems.map((c) => (
              <button
                key={c.scheduled.instanceId}
                type="button"
                onClick={() =>
                  setScreen({
                    type: 'exercise_detail',
                    exerciseId: c.exercise.id,
                    fromScreen: { type: 'daily_workout', dayOfWeek: selectedDay },
                  })
                }
                className="min-h-[36px] px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-medium text-[#101828] dark:text-white"
              >
                {c.exercise.name} · {c.scheduled.reps}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
