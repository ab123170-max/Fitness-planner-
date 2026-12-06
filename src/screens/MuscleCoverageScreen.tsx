import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Calendar,
  ChevronRight,
  Clock,
  Cog,
  Dumbbell,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import {
  HumanMuscleMap,
  MuscleCoverageMetric,
  MuscleTrainingStatus,
} from '../components/HumanMuscleMap';
import { useFitness } from '../context/FitnessContext';
import { getExerciseById, getExercisesByMuscleId } from '../data/exercises';
import {
  getEffectiveAvailableMachineIds,
  getMachineById,
  getMachinesByMuscleId,
} from '../data/gymMachines';
import { getMuscleDefinition, MUSCLE_TAXONOMY } from '../data/muscleTaxonomy';
import { MuscleId } from '../types/fitness';
import { formatWeight } from '../utils/fitnessMath';
import { getRecoveryLabelForMuscle } from '../utils/machineGenerator';

export const MuscleCoverageScreen: React.FC<{ initialMuscleId?: MuscleId }> = ({
  initialMuscleId,
}) => {
  const {
    settings,
    completedWorkouts,
    exerciseRecords,
    machineLogs,
    chinUpProgress,
    pushUpProgress,
    plankRecords,
    cardioRecords,
    setScreen,
    navigateTab,
  } = useFitness();

  const [selectedMuscleId, setSelectedMuscleId] = useState<MuscleId>(
    initialMuscleId || 'mid_chest'
  );

  // Compute genuine coverage metrics from device-local history (including machineLogs)
  const { metricsMap, weeklyFrequencyMap, neglectedList, frequentList, maintainedList } =
    useMemo(() => {
      const cutoff14dMs = Date.now() - 14 * 24 * 60 * 60 * 1000;
      const cutoff7dMs = Date.now() - 7 * 24 * 60 * 60 * 1000;

      const acc: Record<
        MuscleId,
        {
          sets14d: number;
          sessions14d: Set<string>;
          sessions7d: Set<string>;
          lastTrainedAt: string | null;
        }
      > = {} as Record<
        MuscleId,
        {
          sets14d: number;
          sessions14d: Set<string>;
          sessions7d: Set<string>;
          lastTrainedAt: string | null;
        }
      >;

      MUSCLE_TAXONOMY.forEach((m) => {
        acc[m.id] = {
          sets14d: 0,
          sessions14d: new Set<string>(),
          sessions7d: new Set<string>(),
          lastTrainedAt: null,
        };
      });

      const recordHit = (
        muscleId: MuscleId,
        dateIso: string,
        setsWeight: number,
        sessionKey: string
      ) => {
        const bucket = acc[muscleId];
        if (!bucket) return;
        if (!bucket.lastTrainedAt || dateIso > bucket.lastTrainedAt) {
          bucket.lastTrainedAt = dateIso;
        }
        const ts = new Date(dateIso).getTime();
        if (ts >= cutoff14dMs) {
          bucket.sets14d += setsWeight;
          bucket.sessions14d.add(sessionKey);
        }
        if (ts >= cutoff7dMs) {
          bucket.sessions7d.add(sessionKey);
        }
      };

      // 1. Completed Workouts
      completedWorkouts.forEach((wk) => {
        wk.exercises.forEach((logged) => {
          if (logged.skipped || logged.completedSets <= 0) return;
          const ex = getExerciseById(logged.exerciseId);
          if (!ex) return;
          ex.muscleIds.forEach((mId) =>
            recordHit(mId, wk.date, logged.completedSets, wk.id)
          );
          ex.secondaryMuscleIds?.forEach((mId) =>
            recordHit(mId, wk.date, logged.completedSets * 0.5, wk.id)
          );
        });
      });

      // 2. Machine Tracker Logs
      machineLogs.forEach((mlog) => {
        if (!mlog.completed || mlog.sets <= 0) return;
        const machine = getMachineById(mlog.machineId);
        if (!machine) return;
        const daySessionKey = `mach-${mlog.date.slice(0, 10)}`;
        machine.muscleIds.forEach((mId) =>
          recordHit(mId, mlog.date, mlog.sets, daySessionKey)
        );
        machine.secondaryMuscleIds?.forEach((mId) =>
          recordHit(mId, mlog.date, mlog.sets * 0.5, daySessionKey)
        );
      });

      // 3. Specialized Calisthenics & Cardio Trainers
      chinUpProgress.forEach((s) => {
        ['lats', 'biceps', 'upper_back', 'forearms'].forEach((m) =>
          recordHit(m as MuscleId, s.date, s.sets || 3, `chin-${s.id}`)
        );
      });

      pushUpProgress.forEach((s) => {
        ['mid_chest', 'triceps', 'front_delts'].forEach((m) =>
          recordHit(m as MuscleId, s.date, s.sets || 3, `push-${s.id}`)
        );
      });

      plankRecords.forEach((s) => {
        ['deep_core', 'upper_abs', 'lower_abs'].forEach((m) =>
          recordHit(m as MuscleId, s.date, 2, `plank-${s.id}`)
        );
      });

      cardioRecords.forEach((s) => {
        recordHit('cardio_system', s.date, 3, `cardio-${s.id}`);
        if (s.activity === 'Running' || s.activity === 'Cycling' || s.activity === 'Walking') {
          recordHit('quadriceps', s.date, 1.5, `cardio-${s.id}`);
          recordHit('calves', s.date, 1.5, `cardio-${s.id}`);
        }
      });

      const map: Record<MuscleId, MuscleCoverageMetric> = {} as Record<
        MuscleId,
        MuscleCoverageMetric
      >;
      const weeklyMap: Record<MuscleId, number> = {} as Record<MuscleId, number>;
      const neglected: MuscleId[] = [];
      const maintained: MuscleId[] = [];
      const frequent: MuscleId[] = [];

      MUSCLE_TAXONOMY.forEach((m) => {
        const entry = acc[m.id];
        const sessions14d = entry.sessions14d.size;
        const sets14d = Math.round(entry.sets14d * 10) / 10;

        let status: MuscleTrainingStatus = 'neglected';
        if (sessions14d >= 3 || sets14d >= 10) {
          status = 'frequently';
          frequent.push(m.id);
        } else if (sessions14d >= 1 || sets14d >= 3) {
          status = 'maintained';
          maintained.push(m.id);
        } else {
          status = 'neglected';
          neglected.push(m.id);
        }

        map[m.id] = {
          muscleId: m.id,
          sets14d,
          sessions14d,
          lastTrainedAt: entry.lastTrainedAt,
          status,
        };
        weeklyMap[m.id] = entry.sessions7d.size;
      });

      return {
        metricsMap: map,
        weeklyFrequencyMap: weeklyMap,
        neglectedList: neglected,
        frequentList: frequent,
        maintainedList: maintained,
      };
    }, [
      completedWorkouts,
      machineLogs,
      chinUpProgress,
      pushUpProgress,
      plankRecords,
      cardioRecords,
    ]);

  const selectedDef = getMuscleDefinition(selectedMuscleId) || MUSCLE_TAXONOMY[0];
  const selectedMetric = metricsMap[selectedMuscleId];
  const selectedWeeklyFreq = weeklyFrequencyMap[selectedMuscleId] ?? 0;

  const recoveryStatus = useMemo(
    () => getRecoveryLabelForMuscle(selectedMuscleId, completedWorkouts, machineLogs),
    [selectedMuscleId, completedWorkouts, machineLogs]
  );

  const availableExercises = useMemo(
    () => getExercisesByMuscleId(selectedMuscleId, true),
    [selectedMuscleId]
  );

  const availableMachineIds = useMemo(
    () => getEffectiveAvailableMachineIds(settings.availableMachineIds),
    [settings.availableMachineIds]
  );
  const availableMachinesForMuscle = useMemo(
    () => getMachinesByMuscleId(selectedMuscleId, availableMachineIds),
    [selectedMuscleId, availableMachineIds]
  );

  // Logged history matching selected muscle (combined exerciseRecords + machineLogs)
  const muscleHistory = useMemo(() => {
    const exerciseIdsForMuscle = new Set(availableExercises.map((e) => e.id));
    return exerciseRecords
      .filter((r) => exerciseIdsForMuscle.has(r.exerciseId) && r.status !== 'skipped')
      .sort((a, b) => (a.date > b.date ? -1 : 1));
  }, [exerciseRecords, availableExercises]);

  const statusText =
    selectedMetric.status === 'frequently'
      ? 'Frequently Trained'
      : selectedMetric.status === 'maintained'
      ? 'Maintained'
      : 'Neglected (Needs Attention)';

  const statusColorClass =
    selectedMetric.status === 'frequently'
      ? 'text-[#16A34A]'
      : selectedMetric.status === 'maintained'
      ? 'text-[#1769FF]'
      : 'text-amber-600 dark:text-amber-400';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigateTab('progress')}
            aria-label="Back to progress"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <p className="text-xs font-medium text-[#1769FF]">
              14-Day Anatomical Coverage, Recovery & Machines
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101828] dark:text-white">
              Muscle Coverage Map
            </h1>
          </div>
        </div>
      </div>

      {/* 3-Stat Overview */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Frequently Trained</div>
          <div className="mt-1 font-mono-num text-2xl font-bold text-[#16A34A]">
            {frequentList.length}
          </div>
          <div className="text-[11px] text-slate-400">3+ sessions / 14d</div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Maintained</div>
          <div className="mt-1 font-mono-num text-2xl font-bold text-[#1769FF]">
            {maintainedList.length}
          </div>
          <div className="text-[11px] text-slate-400">1–2 sessions / 14d</div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Neglected</div>
          <div className="mt-1 font-mono-num text-2xl font-bold text-amber-600 dark:text-amber-400">
            {neglectedList.length}
          </div>
          <div className="text-[11px] text-slate-400">0–2 sets / 14d</div>
        </div>
      </div>

      {/* Interactive Human Map */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5">
        <HumanMuscleMap
          metricsMap={metricsMap}
          selectedMuscleId={selectedMuscleId}
          onSelectMuscle={setSelectedMuscleId}
        />
      </div>

      {/* Neglected Spotlight */}
      {neglectedList.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xs font-semibold text-amber-600 dark:text-amber-400">
              Under-Trained Regions ({neglectedList.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Tap a neglected muscle to inspect exercises, machines, or build a catch-up routine.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setScreen({
                type: 'smart_builder',
                initialMuscles: neglectedList.slice(0, 4),
              })
            }
            className="min-h-[42px] px-4 rounded-xl bg-[#1769FF] text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Build Routine for Neglected</span>
          </button>
        </div>
      )}

      {/* Selected Muscle Inspector Panel */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#1769FF]">
              {selectedDef.majorGroup} · {selectedDef.classification} Muscle · Recovery{' '}
              {selectedDef.recoveryHours}h
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#101828] dark:text-white">
              {selectedDef.name}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {selectedDef.description}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                setScreen({
                  type: 'smart_builder',
                  initialMuscles: [selectedMuscleId],
                })
              }
              className="min-h-[42px] px-4 rounded-xl bg-[#1769FF] text-white text-xs font-semibold whitespace-nowrap"
            >
              Build Workout
            </button>
            <button
              type="button"
              onClick={() =>
                setScreen({
                  type: 'machine_hub',
                  initialSection: 'library',
                })
              }
              className="min-h-[42px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold whitespace-nowrap"
            >
              Gym Machines
            </button>
          </div>
        </div>

        {/* 4-Card Metrics: Status, Recovery, Weekly Frequency, 14-Day Volume */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <Activity className="w-3.5 h-3.5" />
              <span>Coverage Status</span>
            </div>
            <div className={`mt-1 text-sm font-bold ${statusColorClass}`}>{statusText}</div>
          </div>
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Recovery Status</span>
            </div>
            <div
              className={`mt-1 text-xs sm:text-sm font-bold ${
                recoveryStatus.recovered
                  ? 'text-[#16A34A]'
                  : 'text-amber-600 dark:text-amber-400'
              }`}
            >
              {recoveryStatus.text}
            </div>
          </div>
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <Calendar className="w-3.5 h-3.5" />
              <span>Weekly Frequency</span>
            </div>
            <div className="mt-1 text-sm font-semibold font-mono-num text-[#101828] dark:text-white">
              {selectedWeeklyFreq} {selectedWeeklyFreq === 1 ? 'session' : 'sessions'} / wk
            </div>
            <div className="text-[11px] text-slate-400">
              Last:{' '}
              {selectedMetric.lastTrainedAt
                ? new Date(selectedMetric.lastTrainedAt).toLocaleDateString()
                : 'Not logged'}
            </div>
          </div>
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <Dumbbell className="w-3.5 h-3.5" />
              <span>14-Day Volume</span>
            </div>
            <div className="mt-1 text-sm font-semibold font-mono-num text-[#101828] dark:text-white">
              {selectedMetric.sets14d} sets · {selectedMetric.sessions14d} sessions
            </div>
          </div>
        </div>

        {/* Available Gym Machines for Selected Muscle */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold text-sm text-[#101828] dark:text-white flex items-center gap-2">
              <Cog className="w-4 h-4 text-[#1769FF]" />
              <span>
                Available Gym Machines for {selectedDef.name.split(' (')[0]} (
                {availableMachinesForMuscle.length})
              </span>
            </h3>
            <button
              type="button"
              onClick={() =>
                setScreen({ type: 'machine_hub', initialSection: 'equipment' })
              }
              className="text-xs font-semibold text-[#1769FF] hover:underline"
            >
              Manage Equipment
            </button>
          </div>
          {availableMachinesForMuscle.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No enabled gym machines directly target this region. Enable machines in My Gym
              Equipment or pick from the all-exercise list below.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {availableMachinesForMuscle.map((m) => (
                <button
                  key={m.machineId}
                  type="button"
                  onClick={() =>
                    setScreen({
                      type: 'machine_detail',
                      machineId: m.machineId,
                      fromScreen: { type: 'muscle_coverage', initialMuscleId: selectedMuscleId },
                    })
                  }
                  className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 flex items-center justify-between gap-2 hover:border-[#1769FF] transition"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-medium text-[#16A34A]">
                      {m.machineCategory} · {m.difficulty}
                    </div>
                    <div className="font-semibold text-sm text-[#101828] dark:text-white truncate">
                      {m.machineName}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate font-mono-num">
                      {m.recommendedSets} × {m.recommendedReps} · Start:{' '}
                      {settings.weightUnit === 'lbs' ? m.beginnerWeightLbs : m.beginnerWeightKg}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Available Exercises (Free Weights, Calisthenics, Machines) for Selected Muscle */}
        <div className="space-y-2.5">
          <h3 className="font-semibold text-sm text-[#101828] dark:text-white">
            All Exercises ({availableExercises.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {availableExercises.map((ex) => {
              const isPrimary = ex.muscleIds.includes(selectedMuscleId);
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() =>
                    setScreen({
                      type: 'exercise_detail',
                      exerciseId: ex.id,
                      fromScreen: { type: 'muscle_coverage', initialMuscleId: selectedMuscleId },
                    })
                  }
                  className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 flex items-center justify-between gap-2 hover:border-[#1769FF] transition"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-medium text-[#1769FF]">
                      {isPrimary ? 'Primary Target' : 'Secondary Assist'} · {ex.difficulty}
                    </div>
                    <div className="font-semibold text-sm text-[#101828] dark:text-white truncate">
                      {ex.name}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {ex.equipment} · {ex.defaultSets} × {ex.defaultReps}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Muscle Training History */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm text-[#101828] dark:text-white">
              Logged Training History
            </h3>
            <Clock className="w-4 h-4 text-slate-400" />
          </div>
          {muscleHistory.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No completed sets recorded for {selectedDef.name.split(' (')[0]} yet. Complete a
              workout or log a gym machine session to light up coverage.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {muscleHistory.slice(0, 6).map((rec) => (
                <div
                  key={rec.id}
                  className="py-2 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <span className="font-semibold text-[#101828] dark:text-white">
                      {rec.exerciseName}
                    </span>
                    <span className="text-slate-500 ml-2">
                      {new Date(rec.date).toLocaleDateString()}
                    </span>
                  </div>
                  <span className="font-mono-num font-semibold text-slate-700 dark:text-slate-200">
                    {rec.weightKg && rec.weightKg > 0
                      ? `${formatWeight(rec.weightKg, settings.weightUnit)} · `
                      : ''}
                    {rec.setsCompleted} × {rec.repsCompleted}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
