import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Award,
  Camera,
  CheckCircle2,
  Clock,
  Dumbbell,
  Layers,
  Plus,
  Ruler,
  ShieldAlert,
  Sliders,
  Wind,
} from 'lucide-react';
import { ExerciseAnimator } from '../components/ExerciseAnimator';
import { ExerciseMuscleSpotlight } from '../components/ExerciseMuscleSpotlight';
import { ExercisePostureSequence } from '../components/ExercisePostureSequence';
import { InlineRestTimer } from '../components/InlineRestTimer';
import { useFitness } from '../context/FitnessContext';
import { getExerciseById } from '../data/exercises';
import { getExerciseAnimation } from '../data/exerciseAnimations';
import { getMachineByExerciseId, getMachineById } from '../data/gymMachines';
import { DAYS_OF_WEEK } from '../data/programs';
import { AppScreen, DayOfWeek, ScheduledExercise } from '../types/fitness';
import { formatWeight, weightToKg } from '../utils/fitnessMath';

export const MachineDetailScreen: React.FC<{
  machineId: string;
  fromScreen?: AppScreen;
}> = ({ machineId, fromScreen }) => {
  const {
    settings,
    schedules,
    machineLogs,
    logMachineWorkout,
    updateDaySchedule,
    setAvailableMachines,
    setScreen,
  } = useFitness();

  const machine = getMachineById(machineId);

  const [showDayPicker, setShowDayPicker] = useState(false);
  const [addedToDay, setAddedToDay] = useState<DayOfWeek | null>(null);

  const [weightInput, setWeightInput] = useState('');
  const [setsInput, setSetsInput] = useState(String(machine?.recommendedSets ?? 3));
  const [repsInput, setRepsInput] = useState(machine?.recommendedReps ?? '10–12');
  const [restInput, setRestInput] = useState(String(machine?.restSeconds ?? 60));
  const [logSavedBadge, setLogSavedBadge] = useState<string | null>(null);

  const isAvailableInGym = useMemo(() => {
    if (!settings.availableMachineIds) return true;
    return settings.availableMachineIds.includes(machineId);
  }, [settings.availableMachineIds, machineId]);

  const machineHistory = useMemo(
    () =>
      machineLogs
        .filter((l) => l.machineId === machineId)
        .sort((a, b) => (a.date > b.date ? -1 : 1)),
    [machineLogs, machineId]
  );

  const bestWeightKg = useMemo(
    () =>
      machineHistory
        .filter((h) => h.completed)
        .reduce((max, h) => Math.max(max, h.weightKg), 0),
    [machineHistory]
  );

  if (!machine) {
    return (
      <div className="p-6 text-center space-y-3">
        <p className="text-sm text-slate-500">Machine guide not found.</p>
        <button
          type="button"
          onClick={() => setScreen({ type: 'machine_hub' })}
          className="min-h-[44px] px-4 rounded-xl bg-[#1769FF] text-white text-xs font-semibold"
        >
          Back to Gym Machines
        </button>
      </div>
    );
  }

  const handleToggleEquipment = async () => {
    const current = settings.availableMachineIds;
    if (!current) {
      // Switching off one from default all
      const { ALL_MACHINE_IDS } = await import('../data/gymMachines');
      await setAvailableMachines(ALL_MACHINE_IDS.filter((id) => id !== machine.machineId));
      return;
    }
    const next = current.includes(machine.machineId)
      ? current.filter((id) => id !== machine.machineId)
      : [...current, machine.machineId];
    await setAvailableMachines(next);
  };

  const handleAddToScheduleDay = async (day: DayOfWeek) => {
    const targetDay = schedules.find((s) => s.dayOfWeek === day);
    if (!targetDay) return;
    const newItem: ScheduledExercise = {
      instanceId: `${machine.exerciseId}-${Date.now().toString(36)}`,
      exerciseId: machine.exerciseId,
      sets: machine.recommendedSets,
      reps: machine.recommendedReps,
      restSeconds: machine.restSeconds,
    };
    await updateDaySchedule({
      ...targetDay,
      isRecoveryDay: false,
      exercises: [...targetDay.exercises, newItem],
      updatedAt: new Date().toISOString(),
    });
    setAddedToDay(day);
    setShowDayPicker(false);
    setTimeout(() => setAddedToDay(null), 2500);
  };

  const handleQuickLogSet = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericWeight = Number(weightInput);
    const weightKg =
      !Number.isNaN(numericWeight) && numericWeight > 0
        ? Number(weightToKg(numericWeight, settings.weightUnit).toFixed(2))
        : 0;
    const record = await logMachineWorkout({
      machineId: machine.machineId,
      exerciseId: machine.exerciseId,
      machineName: machine.machineName,
      date: new Date().toISOString(),
      weightKg,
      sets: Math.max(1, Number(setsInput) || machine.recommendedSets),
      reps: repsInput.trim() || machine.recommendedReps,
      restSeconds: Math.max(0, Number(restInput) || machine.restSeconds),
      completed: true,
    });
    setWeightInput('');
    setLogSavedBadge(
      record.isPersonalBest
        ? 'Logged! New Personal Best!'
        : 'Logged to Machine Tracker.'
    );
    setTimeout(() => setLogSavedBadge(null), 3000);
  };

  const setupSteps = [
    { label: '1. Seat Height', value: machine.setupGuide.seatHeight },
    { label: '2. Backrest Position', value: machine.setupGuide.backrestPosition },
    { label: '3. Handle Position', value: machine.setupGuide.handlePosition },
    { label: '4. Foot Placement', value: machine.setupGuide.footPlacement },
    { label: '5. Safety Locks', value: machine.setupGuide.safetyLocks },
    { label: '6. Weight Stack Selection', value: machine.setupGuide.weightStackSelection },
    { label: '7. Range-of-Motion Adjustment', value: machine.setupGuide.rangeOfMotionAdjustment },
  ];

  const linkedExercise = getExerciseById(machine.exerciseId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setScreen(fromScreen || { type: 'machine_hub' })}
            aria-label="Back to Gym Machines"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <p className="text-xs font-medium text-[#1769FF]">
              {machine.machineCategory} · {machine.difficulty}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101828] dark:text-white">
              {machine.machineName}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {linkedExercise && (
            <button
              type="button"
              onClick={() =>
                setScreen({
                  type: 'live_training',
                  exerciseId: linkedExercise.id,
                  targetSets: machine.recommendedSets,
                  targetReps: machine.recommendedReps,
                  restSeconds: machine.restSeconds,
                  fromScreen: {
                    type: 'machine_detail',
                    machineId: machine.machineId,
                    fromScreen,
                  },
                })
              }
              className="min-h-[44px] px-4 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shadow-sm transition"
            >
              <Camera className="w-4 h-4" />
              <span>START LIVE TRAINING</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleToggleEquipment}
            className={`min-h-[44px] px-3.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition ${
              isAvailableInGym
                ? 'border-[#16A34A]/50 bg-emerald-50/70 dark:bg-emerald-950/30 text-[#16A34A]'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isAvailableInGym ? 'In My Gym' : 'Not In My Gym'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowDayPicker((prev) => !prev)}
            className="min-h-[44px] px-4 rounded-xl bg-[#1769FF] text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{addedToDay ? `Added to ${addedToDay}` : 'Add to Workout Day'}</span>
          </button>
        </div>
      </div>

      {showDayPicker && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Select a day to add {machine.machineName}:
          </p>
          <div className="grid grid-cols-7 gap-1.5">
            {DAYS_OF_WEEK.map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => handleAddToScheduleDay(day)}
                className="min-h-[40px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-[#1769FF] hover:text-white text-xs font-semibold transition"
              >
                {day.slice(0, 3)}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Real Human Machine Demonstration */}
      {linkedExercise && (
        <ExerciseAnimator
          exercise={linkedExercise}
          machineSetupBanner={`${machine.setupGuide.seatHeight} ${machine.setupGuide.handlePosition}`}
        />
      )}

      {/* Quick Key Specs (Sets/Reps, Rest, Beginner Weight) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Recommended Sets & Reps
          </div>
          <div className="mt-1 font-semibold text-sm font-mono-num text-[#101828] dark:text-white">
            {machine.recommendedSets} × {machine.recommendedReps}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Rest Duration</div>
          <div className="mt-1 font-semibold text-sm font-mono-num text-[#101828] dark:text-white">
            {machine.restSeconds}s between sets
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Beginner Weight Guide
          </div>
          <div className="mt-1 font-semibold text-sm font-mono-num text-[#1769FF]">
            {settings.weightUnit === 'lbs'
              ? machine.beginnerWeightLbs
              : machine.beginnerWeightKg}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Your Machine PR</div>
          <div className="mt-1 font-semibold text-sm font-mono-num text-[#16A34A]">
            {bestWeightKg > 0 ? formatWeight(bestWeightKg, settings.weightUnit) : 'Not logged yet'}
          </div>
        </div>
      </div>

      {/* Interactive Rest Timer */}
      <InlineRestTimer defaultSeconds={machine.restSeconds} />

      {/* Target Muscle & Secondary Muscles */}
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#1769FF]">
            <Activity className="w-4 h-4" />
            <span>Target Muscle</span>
          </div>
          <p className="font-semibold text-sm text-[#101828] dark:text-white">
            {machine.targetMuscle}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Layers className="w-4 h-4" />
            <span>Secondary Muscles</span>
          </div>
          <p className="font-semibold text-sm text-[#101828] dark:text-white">
            {machine.secondaryMuscles.length > 0
              ? machine.secondaryMuscles.join(' · ')
              : 'Isolated single-joint emphasis'}
          </p>
        </div>
      </div>

      {/* Posture Keyframes & Interactive Muscle Spotlight */}
      {linkedExercise && (
        <>
          <ExercisePostureSequence exercise={linkedExercise} />
          <ExerciseMuscleSpotlight
            exercise={linkedExercise}
            onInspectMuscle={(muscleId) =>
              setScreen({ type: 'muscle_coverage', initialMuscleId: muscleId })
            }
          />
        </>
      )}

      {/* Beginner Weight Note */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-start gap-3">
        <Dumbbell className="w-5 h-5 text-[#1769FF] shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          <span className="font-semibold text-[#101828] dark:text-white block">
            Beginner Weight Recommendation ({machine.beginnerWeightKg} / {machine.beginnerWeightLbs})
          </span>
          {machine.beginnerWeightNote}
        </div>
      </div>

      {/* Dedicated 7-Point Visual Machine Setup Guide */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-[#1769FF]">7-Step Ergonomic Alignment</p>
            <h2 className="font-display text-xl font-bold text-[#101828] dark:text-white">
              Machine Setup Guide
            </h2>
          </div>
          <Sliders className="w-5 h-5 text-[#1769FF]" />
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          {setupSteps.map((step) => (
            <div
              key={step.label}
              className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 p-3.5"
            >
              <div className="text-xs font-bold text-[#1769FF]">{step.label}</div>
              <p className="mt-1 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {step.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Adjustment Instructions, Seat & Pad Positioning, Starting Position, Range & Breathing */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-2">
          <h2 className="font-semibold text-base text-[#101828] dark:text-white">
            Machine Adjustment Instructions
          </h2>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {machine.adjustmentInstructions}
          </p>
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Seat & Pad Positioning
            </h3>
            <p className="mt-1 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {machine.seatAndPadPositioning}
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
          <div>
            <h2 className="font-semibold text-base text-[#101828] dark:text-white">
              Correct Posture & Starting Position
            </h2>
            <p className="mt-1 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {machine.startingPosition}
            </p>
            {linkedExercise && getExerciseAnimation(linkedExercise.id)?.alignmentCue && (
              <p className="mt-1.5 text-xs font-medium text-[#1769FF]">
                Posture Alignment: {getExerciseAnimation(linkedExercise.id)?.alignmentCue}
              </p>
            )}
          </div>
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Ruler className="w-3.5 h-3.5 text-[#1769FF]" />
              <span>Correct Movement Range</span>
            </h3>
            <p className="mt-1 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {machine.movementRange}
            </p>
          </div>
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Wind className="w-3.5 h-3.5 text-[#1769FF]" />
              <span>Breathing Technique</span>
            </h3>
            <p className="mt-1 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {machine.breathingTechnique}
            </p>
          </div>
        </div>
      </div>

      {/* Step-by-step Instructions, Common Mistakes & Safety Precautions */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
          <h2 className="font-semibold text-base flex items-center gap-2 text-[#101828] dark:text-white">
            <Dumbbell className="w-4 h-4 text-[#1769FF]" />
            <span>Step-by-Step Exercise Instructions</span>
          </h2>
          <ol className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
            {machine.stepByStepInstructions.map((step, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="font-mono-num text-xs font-bold text-[#1769FF] pt-0.5">
                  0{i + 1}.
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
            <h2 className="font-semibold text-base text-[#101828] dark:text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <span>Common Mistakes</span>
            </h2>
            <ul className="mt-2.5 space-y-2 text-sm text-slate-600 dark:text-slate-300 list-disc pl-5">
              {machine.commonMistakes.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
            <h2 className="font-semibold text-base text-[#101828] dark:text-white flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#16A34A]" />
              <span>Safety Precautions</span>
            </h2>
            <ul className="mt-2.5 space-y-2 text-sm text-slate-600 dark:text-slate-300 list-disc pl-5">
              {machine.safetyPrecautions.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Alternative Exercises */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
        <div>
          <h2 className="font-semibold text-base text-[#101828] dark:text-white">
            Alternative Exercises (If Machine Is Occupied or Unavailable)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Free-weight, bodyweight, or alternate machine movements targeting {machine.targetMuscle}.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {machine.alternativeExerciseIds.map((altExId) => {
            const altEx = getExerciseById(altExId);
            if (!altEx) return null;
            const altMachine = getMachineByExerciseId(altExId);
            return (
              <button
                key={altExId}
                type="button"
                onClick={() =>
                  altMachine
                    ? setScreen({
                        type: 'machine_detail',
                        machineId: altMachine.machineId,
                        fromScreen: { type: 'machine_detail', machineId: machine.machineId, fromScreen },
                      })
                    : setScreen({
                        type: 'exercise_detail',
                        exerciseId: altEx.id,
                        fromScreen: { type: 'machine_detail', machineId: machine.machineId, fromScreen },
                      })
                }
                className="min-h-[42px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#1769FF] text-xs font-semibold text-[#1769FF]"
              >
                {altEx.name} ({altEx.equipment})
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Log to Machine Workout Tracker */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-[#101828] dark:text-white">
              Log Machine Set
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Saves locally in IndexedDB and tracks Personal Bests automatically.
            </p>
          </div>
          {logSavedBadge && (
            <span className="text-xs font-semibold text-[#16A34A] flex items-center gap-1">
              <Award className="w-4 h-4" />
              <span>{logSavedBadge}</span>
            </span>
          )}
        </div>

        <form onSubmit={handleQuickLogSet} className="grid grid-cols-2 sm:grid-cols-5 gap-3 items-end">
          <label className="block">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Weight ({settings.weightUnit})
            </span>
            <input
              type="number"
              step="0.5"
              min="0"
              placeholder={settings.weightUnit === 'lbs' ? '45' : '20'}
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm tabular-nums"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Sets</span>
            <input
              type="number"
              min="1"
              max="12"
              value={setsInput}
              onChange={(e) => setSetsInput(e.target.value)}
              className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm tabular-nums"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Reps</span>
            <input
              type="text"
              value={repsInput}
              onChange={(e) => setRepsInput(e.target.value)}
              className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Rest (sec)
            </span>
            <input
              type="number"
              min="0"
              step="5"
              value={restInput}
              onChange={(e) => setRestInput(e.target.value)}
              className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm tabular-nums"
            />
          </label>
          <button
            type="submit"
            className="col-span-2 sm:col-span-1 min-h-[44px] rounded-xl bg-[#1769FF] text-white text-xs font-semibold hover:bg-[#1255D6] transition"
          >
            Save Log
          </button>
        </form>

        {/* Machine Log History */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Recent Logs on {machine.machineName}
            </h3>
            <Clock className="w-3.5 h-3.5 text-slate-400" />
          </div>
          {machineHistory.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No sets logged for this machine yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {machineHistory.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="py-2 flex items-center justify-between gap-2 text-xs sm:text-sm"
                >
                  <span className="text-slate-500 dark:text-slate-400">
                    {new Date(item.date).toLocaleDateString()}
                    {item.isPersonalBest ? ' · Personal Best' : ''}
                  </span>
                  <span className="font-mono-num font-semibold text-[#101828] dark:text-white">
                    {item.weightKg > 0
                      ? `${formatWeight(item.weightKg, settings.weightUnit)} · `
                      : 'Bodyweight · '}
                    {item.sets} × {item.reps} · {item.restSeconds}s rest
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
