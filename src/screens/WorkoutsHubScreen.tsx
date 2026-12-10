import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowDown,
  ArrowDownCircle,
  ArrowLeft,
  ArrowUp,
  ArrowUpCircle,
  Calendar,
  Camera,
  Check,
  ChevronRight,
  Clock,
  Dumbbell,
  Filter,
  Flame,
  Layers,
  Play,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  TrendingUp,
  Wind,
} from 'lucide-react';
import { ExerciseAnimator } from '../components/ExerciseAnimator';
import { ExerciseMuscleSpotlight } from '../components/ExerciseMuscleSpotlight';
import { ExercisePostureSequence } from '../components/ExercisePostureSequence';
import { InlineRestTimer } from '../components/InlineRestTimer';
import { useFitness } from '../context/FitnessContext';
import {
  ALL_DIFFICULTIES,
  ALL_ENVIRONMENT_FILTERS,
  ALL_EQUIPMENT_FILTERS,
  ALL_GOAL_FILTERS,
  EXERCISES,
  filterExercises,
  getExerciseById,
} from '../data/exercises';
import { getExerciseAnimation } from '../data/exerciseAnimations';
import { getMachineByExerciseId, GYM_MACHINES } from '../data/gymMachines';
import { getMuscleDefinition, MUSCLE_TAXONOMY } from '../data/muscleTaxonomy';
import { DAYS_OF_WEEK, WORKOUT_PROGRAMS, buildInitialScheduleFromProgram, scaleProgramForDifficulty } from '../data/programs';
import { CATEGORY_PROGRAM_TEMPLATES, WORKOUT_CATEGORIES } from '../data/workoutCategories';
import { getTodayDayOfWeek } from '../db/database';
import {
  AppScreen,
  DayOfWeek,
  EnvironmentTag,
  EquipmentFilterTag,
  Exercise,
  ExerciseCategory,
  GoalFilterTag,
  MajorMuscleCategory,
  MuscleId,
  ProgramCategoryId,
  ScheduledExercise,
  WorkoutDaySchedule,
  WorkoutProgram,
} from '../types/fitness';
import { estimateExerciseCalories } from '../utils/calorieEngine';
import { adaptWeekScheduleToEquipment } from '../utils/equipmentAdapter';
import { energyFromKcal, formatDistance, formatWeight } from '../utils/fitnessMath';
import {
  analyzeExerciseProgression,
  calculateRecommendedWeightKg,
} from '../utils/progressionEngine';

const MUSCLE_OPTIONS = [
  'Chest',
  'Back',
  'Shoulders',
  'Arms',
  'Legs',
  'Core & Abs',
  'Neck',
  'Full Body',
  'Cardio',
  'Mobility',
];

export const WorkoutsCalendarScreen: React.FC = () => {
  const {
    schedules,
    customWorkouts,
    completedWorkouts,
    settings,
    updateDaySchedule,
    applyProgram,
    deleteCustomWorkout,
    setScreen,
  } = useFitness();
  const todayDay = getTodayDayOfWeek();
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(todayDay);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [assigningCustomId, setAssigningCustomId] = useState<string | null>(null);
  const [rescheduleFeedback, setRescheduleFeedback] = useState<string | null>(null);

  const [customTitle, setCustomTitle] = useState('');
  const [customDuration, setCustomDuration] = useState('35');
  const [customDifficulty, setCustomDifficulty] = useState<
    'Beginner' | 'Intermediate' | 'Advanced'
  >('Intermediate');
  const [customMuscles, setCustomMuscles] = useState<string[]>(['Full Body']);
  const [customRecovery, setCustomRecovery] = useState(false);

  const selectedSchedule =
    schedules.find((s) => s.dayOfWeek === selectedDay) || schedules[0];

  const activeProgram = WORKOUT_PROGRAMS.find((p) => p.id === settings.activeProgramId);

  // Detect scheduled workout days earlier this week that have no completed workout logged this week
  const missedEarlierWorkouts = useMemo(() => {
    const now = new Date();
    const diffToMon = now.getDay() === 0 ? 6 : now.getDay() - 1;
    const monday = new Date(now);
    monday.setHours(0, 0, 0, 0);
    monday.setDate(now.getDate() - diffToMon);

    const todayIdx = DAYS_OF_WEEK.indexOf(todayDay);
    const doneDaysThisWeek = new Set(
      completedWorkouts
        .filter((w) => new Date(w.date) >= monday)
        .map((w) => w.dayOfWeek)
    );

    return schedules.filter((s) => {
      const idx = DAYS_OF_WEEK.indexOf(s.dayOfWeek);
      return (
        idx >= 0 &&
        idx < todayIdx &&
        !s.isRecoveryDay &&
        s.exercises.length > 0 &&
        !doneDaysThisWeek.has(s.dayOfWeek)
      );
    });
  }, [schedules, completedWorkouts, todayDay]);

  const handleRescheduleMissedToToday = async (missedDay: WorkoutDaySchedule) => {
    const todaySchedule = schedules.find((s) => s.dayOfWeek === todayDay);
    if (!todaySchedule || missedDay.dayOfWeek === todayDay) return;

    await updateDaySchedule({
      ...todaySchedule,
      title: missedDay.title,
      muscleGroups: missedDay.muscleGroups,
      durationMinutes: missedDay.durationMinutes,
      difficulty: missedDay.difficulty,
      isRecoveryDay: false,
      exercises: missedDay.exercises.map((ex) => ({
        ...ex,
        instanceId: `${ex.exerciseId}-${Date.now().toString(36)}-${Math.random()
          .toString(36)
          .slice(2, 6)}`,
      })),
    });

    await updateDaySchedule({
      ...missedDay,
      title: 'Rescheduled / Rest',
      muscleGroups: ['Recovery'],
      durationMinutes: 0,
      isRecoveryDay: true,
      exercises: [],
    });

    setSelectedDay(todayDay);
    setRescheduleFeedback(`Moved ${missedDay.dayOfWeek}'s "${missedDay.title}" to Today (${todayDay}).`);
    setTimeout(() => setRescheduleFeedback(null), 4000);
  };

  const handleOpenCustomModal = () => {
    setCustomTitle('');
    setCustomDuration('35');
    setCustomDifficulty('Intermediate');
    setCustomMuscles(['Full Body']);
    setCustomRecovery(false);
    setShowCustomModal(true);
  };

  const handleCreateCustomWorkout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSchedule) return;
    const updated: WorkoutDaySchedule = {
      ...selectedSchedule,
      title: customTitle.trim() || `${selectedDay} Custom Workout`,
      muscleGroups: customRecovery
        ? ['Recovery']
        : customMuscles.length > 0
        ? customMuscles
        : ['Full Body'],
      durationMinutes: customRecovery ? 15 : Number(customDuration) || 35,
      difficulty: customDifficulty,
      isRecoveryDay: customRecovery,
      exercises: customRecovery ? [] : selectedSchedule.exercises,
      updatedAt: new Date().toISOString(),
    };
    await updateDaySchedule(updated);
    setShowCustomModal(false);
    setScreen({ type: 'workout_detail', dayOfWeek: selectedDay });
  };

  const handleClearDayToRest = async (day: WorkoutDaySchedule) => {
    await updateDaySchedule({
      ...day,
      title: 'Rest & Recovery Day',
      muscleGroups: ['Recovery'],
      durationMinutes: 0,
      isRecoveryDay: true,
      exercises: [],
      updatedAt: new Date().toISOString(),
    });
  };

  const handleAssignCustomToDay = async (customId: string, day: DayOfWeek) => {
    const custom = customWorkouts.find((c) => c.id === customId);
    const targetDay = schedules.find((s) => s.dayOfWeek === day);
    if (!custom || !targetDay) return;

    await updateDaySchedule({
      ...targetDay,
      title: custom.title,
      muscleGroups: custom.muscleGroups,
      durationMinutes: custom.durationMinutes,
      difficulty: custom.difficulty,
      isRecoveryDay: false,
      exercises: custom.exercises.map((ex) => ({
        ...ex,
        instanceId: `${ex.exerciseId}-${Date.now().toString(36)}-${Math.random()
          .toString(36)
          .slice(2, 6)}`,
      })),
      updatedAt: new Date().toISOString(),
    });
    setAssigningCustomId(null);
    setSelectedDay(day);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Weekly Planner · {activeProgram ? activeProgram.name : 'Custom Schedule'}
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold text-[#101828] dark:text-white">
              Workouts & Library
            </h1>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => setScreen({ type: 'daily_workout', dayOfWeek: selectedDay })}
              className="min-h-[44px] px-3.5 rounded-xl bg-[#16A34A] text-xs font-semibold text-white flex items-center gap-1.5 hover:bg-[#15803D] transition whitespace-nowrap shrink-0"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Daily View</span>
            </button>
            <button
              type="button"
              onClick={() => setScreen({ type: 'smart_builder', dayOfWeek: selectedDay })}
              className="min-h-[44px] px-3.5 rounded-xl bg-[#1769FF] text-xs font-semibold text-white flex items-center gap-1.5 hover:bg-[#1255D6] transition whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Smart Builder</span>
            </button>
            <button
              type="button"
              onClick={() => setScreen({ type: 'plan_generator' })}
              className="min-h-[44px] px-3.5 rounded-xl bg-[#101828] dark:bg-white text-xs font-semibold text-white dark:text-[#101828] flex items-center gap-1.5 hover:opacity-90 transition whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Plan Generator</span>
            </button>
            <button
              type="button"
              onClick={() => setScreen({ type: 'machine_hub' })}
              className="min-h-[44px] px-3.5 rounded-xl border border-[#1769FF]/40 bg-white dark:bg-slate-900 text-xs font-semibold text-[#1769FF] hover:bg-slate-50 dark:hover:bg-slate-800 transition whitespace-nowrap shrink-0"
            >
              Gym Machines ({GYM_MACHINES.length})
            </button>
            <button
              type="button"
              onClick={() => setScreen({ type: 'exercise_library' })}
              className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition whitespace-nowrap shrink-0"
            >
              Exercise Library ({EXERCISES.length})
            </button>
            <button
              type="button"
              onClick={() => setScreen({ type: 'muscle_coverage' })}
              className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition whitespace-nowrap shrink-0"
            >
              Muscle Map
            </button>
            <button
              type="button"
              onClick={() => setScreen({ type: 'workout_programs' })}
              className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition whitespace-nowrap shrink-0"
            >
              Programs
            </button>
            {settings.activeProgramId !== 'prog-7day-split' && (
              <button
                type="button"
                onClick={() => void applyProgram(WORKOUT_PROGRAMS[0])}
                className="min-h-[44px] px-3.5 rounded-xl border border-[#1769FF]/40 bg-blue-50 dark:bg-blue-950/30 text-xs font-semibold text-[#1769FF] whitespace-nowrap shrink-0"
              >
                Load 7-Day Split
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Missed Workout Reschedule Prompt */}
      {(missedEarlierWorkouts.length > 0 || rescheduleFeedback) && (
        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-2xl p-4 space-y-2.5">
          {rescheduleFeedback ? (
            <p className="text-xs font-semibold text-[#16A34A]">{rescheduleFeedback}</p>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="text-xs text-amber-900 dark:text-amber-200">
                <span className="font-semibold block">
                  Missed Earlier This Week ({missedEarlierWorkouts.length})
                </span>
                <span>
                  {missedEarlierWorkouts[0].dayOfWeek}: {missedEarlierWorkouts[0].title}
                </span>
              </div>
              <button
                type="button"
                onClick={() => void handleRescheduleMissedToToday(missedEarlierWorkouts[0])}
                className="min-h-[40px] px-3.5 rounded-xl bg-amber-600 text-white text-xs font-semibold whitespace-nowrap self-start sm:self-auto"
              >
                Reschedule {missedEarlierWorkouts[0].dayOfWeek} to Today ({todayDay})
              </button>
            </div>
          )}
        </div>
      )}

      {/* Horizontal Day Selector (Monday - Sunday) */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {DAYS_OF_WEEK.map((day) => {
          const item = schedules.find((s) => s.dayOfWeek === day);
          const isSelected = selectedDay === day;
          const isToday = day === todayDay;
          return (
            <button
              key={day}
              type="button"
              onClick={() => setSelectedDay(day)}
              className={`min-h-[60px] rounded-2xl p-2 flex flex-col items-center justify-center border transition ${
                isSelected
                  ? 'bg-[#1769FF] text-white border-[#1769FF] shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-[#1769FF]/50'
              }`}
            >
              <span className="text-[11px] font-semibold">{day.slice(0, 3)}</span>
              <span
                className={`mt-1 text-[10px] font-mono-num ${
                  isSelected
                    ? 'text-blue-100'
                    : isToday
                    ? 'text-[#1769FF] font-semibold'
                    : 'text-slate-400'
                }`}
              >
                {item?.isRecoveryDay ? 'Rest' : `${item?.exercises.length ?? 0} ex`}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Day Card */}
      {selectedSchedule && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 md:p-6">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#1769FF]">
                {selectedSchedule.dayOfWeek}
                {selectedSchedule.dayOfWeek === todayDay ? ' · Today' : ''}
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#101828] dark:text-white">
                {selectedSchedule.title}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {selectedSchedule.muscleGroups.join(', ')} · {selectedSchedule.durationMinutes} min
                {' · '}
                {selectedSchedule.difficulty}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!selectedSchedule.isRecoveryDay && selectedSchedule.exercises.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setScreen({ type: 'active_workout', dayOfWeek: selectedSchedule.dayOfWeek })
                  }
                  className="min-h-[44px] px-4 rounded-xl bg-[#1769FF] text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-[#1255D6] transition whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Start Workout</span>
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  setScreen({ type: 'workout_detail', dayOfWeek: selectedSchedule.dayOfWeek })
                }
                className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition whitespace-nowrap"
              >
                Edit Day
              </button>
              <button
                type="button"
                onClick={handleOpenCustomModal}
                className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition flex items-center gap-1 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Quick Custom</span>
              </button>
              {!selectedSchedule.isRecoveryDay && (
                <button
                  type="button"
                  onClick={() => handleClearDayToRest(selectedSchedule)}
                  aria-label="Clear workout to rest day"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-red-600 hover:border-red-300 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Exercise List */}
          {selectedSchedule.isRecoveryDay || selectedSchedule.exercises.length === 0 ? (
            <div className="mt-6 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-6 text-center">
              <Calendar className="w-8 h-8 text-[#16A34A] mx-auto" />
              <h3 className="mt-3 font-semibold text-sm text-[#101828] dark:text-white">
                {selectedSchedule.isRecoveryDay
                  ? 'Scheduled Recovery Day'
                  : 'No Exercises Scheduled'}
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Rest days support muscle repair. You can add mobility work or build a smart
                session for {selectedSchedule.dayOfWeek}.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setScreen({ type: 'smart_builder', dayOfWeek: selectedSchedule.dayOfWeek })
                  }
                  className="min-h-[44px] px-4 rounded-xl bg-[#1769FF] text-white text-xs font-semibold"
                >
                  Build Smart Workout
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setScreen({ type: 'workout_detail', dayOfWeek: selectedSchedule.dayOfWeek })
                  }
                  className="min-h-[44px] px-4 rounded-xl bg-[#101828] dark:bg-white text-white dark:text-[#101828] text-xs font-semibold"
                >
                  Configure Manually
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-5 divide-y divide-slate-100 dark:divide-slate-800">
              {selectedSchedule.exercises.map((item, idx) => {
                const ex = getExerciseById(item.exerciseId);
                if (!ex) return null;
                return (
                  <button
                    key={item.instanceId}
                    type="button"
                    onClick={() =>
                      setScreen({
                        type: 'exercise_detail',
                        exerciseId: ex.id,
                        fromScreen: { type: 'tab', tab: 'workouts' },
                      })
                    }
                    className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 px-2 rounded-xl transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-mono-num font-bold text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-[#101828] dark:text-white truncate">
                          {ex.name}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate font-mono-num">
                          {ex.majorGroup} · {ex.subGroup} · {item.sets} sets × {item.reps} ·{' '}
                          {item.restSeconds}s rest
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Saved Custom Workouts Library */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-[#101828] dark:text-white">
              Saved Custom Workouts ({customWorkouts.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Reusable routines built with the Smart Workout Builder.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setScreen({ type: 'smart_builder', dayOfWeek: selectedDay })}
            className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-[#1769FF] flex items-center gap-1 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Custom Routine</span>
          </button>
        </div>

        {customWorkouts.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No saved custom templates yet. Create a muscle-targeted workout in seconds using
              your available equipment.
            </p>
            <button
              type="button"
              onClick={() => setScreen({ type: 'smart_builder', dayOfWeek: selectedDay })}
              className="min-h-[40px] px-3.5 rounded-xl bg-[#1769FF] text-white text-xs font-semibold whitespace-nowrap self-start sm:self-auto"
            >
              Open Smart Builder
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {customWorkouts.map((cw) => (
              <div
                key={cw.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-medium text-[#1769FF]">
                        {cw.difficulty} · {cw.durationMinutes} min · {cw.exercises.length} exercises
                      </p>
                      <h4 className="mt-0.5 font-semibold text-base text-[#101828] dark:text-white">
                        {cw.title}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteCustomWorkout(cw.id)}
                      aria-label={`Delete ${cw.title}`}
                      className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">
                    {cw.muscleGroups.join(' · ')}
                  </p>
                </div>

                {assigningCustomId === cw.id ? (
                  <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-[11px] font-semibold text-slate-500 block">
                      Assign to which weekday?
                    </span>
                    <div className="grid grid-cols-7 gap-1">
                      {DAYS_OF_WEEK.map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => handleAssignCustomToDay(cw.id, d)}
                          className="min-h-[34px] rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-[#1769FF] hover:text-white text-[11px] font-semibold"
                        >
                          {d.slice(0, 3)}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setAssigningCustomId(cw.id)}
                      className="flex-1 min-h-[40px] rounded-xl bg-[#1769FF] text-white text-xs font-semibold"
                    >
                      Assign to Day
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setScreen({ type: 'smart_builder', editCustomId: cw.id })
                      }
                      className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Edit
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Full Week Overview */}
      <div>
        <h3 className="font-display text-lg font-bold text-[#101828] dark:text-white mb-3">
          Full Monday–Sunday Schedule
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {schedules.map((day) => (
            <button
              key={day.dayOfWeek}
              type="button"
              onClick={() => setScreen({ type: 'workout_detail', dayOfWeek: day.dayOfWeek })}
              className="text-left bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 hover:border-[#1769FF] transition"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#1769FF]">{day.dayOfWeek}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                  {day.isRecoveryDay ? 'Recovery' : `${day.durationMinutes} min`}
                </span>
              </div>
              <div className="mt-1 font-semibold text-sm text-[#101828] dark:text-white truncate">
                {day.title}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">
                {day.isRecoveryDay
                  ? 'Active rest & mobility'
                  : `${day.exercises.length} exercises · ${day.muscleGroups.join(', ')}`}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Create Custom Workout Modal */}
      {showCustomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <form
            onSubmit={handleCreateCustomWorkout}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xl"
          >
            <h3 className="font-display text-2xl font-bold text-[#101828] dark:text-white">
              Custom Workout · {selectedDay}
            </h3>

            <label className="block">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Workout Title
              </span>
              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder={`e.g., ${selectedDay} Upper Calisthenics`}
                className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-white"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Duration (min)
                </span>
                <input
                  type="number"
                  value={customDuration}
                  onChange={(e) => setCustomDuration(e.target.value)}
                  disabled={customRecovery}
                  className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm tabular-nums"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Difficulty
                </span>
                <select
                  value={customDifficulty}
                  onChange={(e) =>
                    setCustomDifficulty(
                      e.target.value as 'Beginner' | 'Intermediate' | 'Advanced'
                    )
                  }
                  className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </label>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Muscle Groups
              </span>
              <div className="flex flex-wrap gap-1.5">
                {MUSCLE_OPTIONS.map((m) => {
                  const active = customMuscles.includes(m);
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() =>
                        setCustomMuscles((prev) =>
                          prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]
                        )
                      }
                      className={`min-h-[36px] px-2.5 rounded-lg text-xs font-medium border ${
                        active
                          ? 'bg-[#1769FF] text-white border-[#1769FF]'
                          : 'bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      {m}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex items-center gap-2.5 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={customRecovery}
                onChange={(e) => setCustomRecovery(e.target.checked)}
                className="w-4 h-4 accent-[#1769FF]"
              />
              <span className="text-sm text-slate-700 dark:text-slate-300">
                Mark as Recovery / Rest Day
              </span>
            </label>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowCustomModal(false)}
                className="flex-1 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 min-h-[44px] rounded-xl bg-[#1769FF] text-white text-sm font-semibold"
              >
                Create & Edit
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export const WorkoutProgramsScreen: React.FC = () => {
  const { profile, settings, applyWeeklySchedules, setScreen, navigateTab } = useFitness();
  const [appliedId, setAppliedId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<'all' | ProgramCategoryId>('all');
  const defaultDifficulty: 'Beginner' | 'Intermediate' | 'Advanced' =
    profile?.experience === 'beginner'
      ? 'Beginner'
      : profile?.experience === 'advanced'
      ? 'Advanced'
      : 'Intermediate';
  const [targetDifficulty, setTargetDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>(
    defaultDifficulty
  );
  const [adaptEquipment, setAdaptEquipment] = useState<boolean>(true);
  const [expandedProgId, setExpandedProgId] = useState<string | null>(null);

  const userEquipment = useMemo(
    () => (profile?.equipment && profile.equipment.length > 0 ? profile.equipment : ['Bodyweight Only']),
    [profile?.equipment]
  );

  const allTemplates = useMemo(() => {
    const categoryBacked: Array<
      WorkoutProgram & { categoryId?: ProgramCategoryId; categoryTitle?: string; focusTags?: string[] }
    > = CATEGORY_PROGRAM_TEMPLATES.map((p) => p);
    const classic: Array<
      WorkoutProgram & { categoryId?: ProgramCategoryId; categoryTitle?: string; focusTags?: string[] }
    > = WORKOUT_PROGRAMS.map((p) => ({
      ...p,
      categoryId:
        p.id === 'prog-fat-loss'
          ? 'fat_loss'
          : p.id === 'prog-calisthenics'
          ? 'calisthenics'
          : p.id === 'prog-mobility'
          ? 'flexibility_mobility'
          : 'muscle_building',
      categoryTitle: p.goalLabel || 'Classic Split',
    }));
    return [...categoryBacked, ...classic];
  }, []);

  const visiblePrograms = useMemo(() => {
    if (selectedCategory === 'all') return allTemplates;
    return allTemplates.filter((p) => p.categoryId === selectedCategory);
  }, [allTemplates, selectedCategory]);

  const activeCategoryMeta = useMemo(
    () => WORKOUT_CATEGORIES.find((c) => c.id === selectedCategory) || null,
    [selectedCategory]
  );

  const handleApply = async (prog: WorkoutProgram) => {
    const scaled = scaleProgramForDifficulty(prog, targetDifficulty);
    const baseSchedules = buildInitialScheduleFromProgram(scaled);
    const finalSchedules = adaptEquipment
      ? adaptWeekScheduleToEquipment(baseSchedules, userEquipment).schedules
      : baseSchedules;

    await applyWeeklySchedules(finalSchedules, prog.id);
    setAppliedId(prog.id);
    setTimeout(() => {
      navigateTab('workouts');
    }, 550);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigateTab('workouts')}
            aria-label="Back to workouts"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <p className="text-xs text-[#1769FF] font-semibold">
              9 Complete Training Categories (A–I)
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101828] dark:text-white">
              Workout Programs & Splits
            </h1>
          </div>
        </div>

        {/* Difficulty Switcher */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 self-start sm:self-auto">
          {(['Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setTargetDifficulty(lvl)}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition ${
                targetDifficulty === lvl
                  ? 'bg-white dark:bg-slate-900 text-[#1769FF] shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Category Filter Strip (A-I) */}
      <div className="space-y-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition ${
              selectedCategory === 'all'
                ? 'bg-[#1769FF] text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            All Categories ({allTemplates.length})
          </button>
          {WORKOUT_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition ${
                selectedCategory === cat.id
                  ? 'bg-[#1769FF] text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {cat.code}. {cat.title}
            </button>
          ))}
        </div>

        {/* Category Overview + Equipment Adaptation Toggle */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#1769FF]">
              {activeCategoryMeta
                ? `${activeCategoryMeta.code}. ${activeCategoryMeta.title}`
                : 'All Goals & Modalities'}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              {activeCategoryMeta
                ? activeCategoryMeta.subtitle
                : 'Structured 7-day schedules with Warm-Up, Main Training, Cool-Down, and Recovery Days.'}
            </p>
            {activeCategoryMeta && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Includes: {activeCategoryMeta.subcategories.join(' · ')}
              </p>
            )}
          </div>

          <label className="flex items-center gap-2 shrink-0 cursor-pointer bg-slate-50 dark:bg-slate-950 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800">
            <input
              type="checkbox"
              checked={adaptEquipment}
              onChange={(e) => setAdaptEquipment(e.target.checked)}
              className="w-4 h-4 accent-[#1769FF]"
            />
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Adapt to my gear ({userEquipment.length === 1 ? userEquipment[0] : `${userEquipment.length} selected`})
            </span>
          </label>
        </div>
      </div>

      {/* Program Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {visiblePrograms.map((prog) => {
          const isCurrent = settings.activeProgramId === prog.id;
          const justApplied = appliedId === prog.id;
          const isExpanded = expandedProgId === prog.id;
          const scaledPreview = scaleProgramForDifficulty(prog, targetDifficulty);

          return (
            <div
              key={prog.id}
              className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="h-28 sm:h-36 w-full bg-slate-200 dark:bg-slate-800 relative">
                  <img
                    src={prog.imageUrl}
                    alt={prog.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 text-white">
                    <span className="text-[11px] font-medium text-blue-200">
                      {prog.categoryTitle || prog.goalLabel} · {prog.daysPerWeek} days/wk
                    </span>
                    <h2 className="font-display text-lg font-bold leading-snug">{prog.name}</h2>
                  </div>
                </div>
                <div className="p-4 space-y-2.5">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Applying as <span className="text-[#1769FF] font-semibold">{targetDifficulty}</span> · Warm-up + Cool-down included
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {prog.description}
                  </p>
                  {prog.focusTags && prog.focusTags.length > 0 && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {prog.focusTags.join(' · ')}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => setExpandedProgId(isExpanded ? null : prog.id)}
                    className="text-xs font-semibold text-[#1769FF] hover:underline pt-1"
                  >
                    {isExpanded ? 'Hide 7-Day Preview' : 'Preview 7-Day Schedule'}
                  </button>

                  {isExpanded && (
                    <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs">
                      {scaledPreview.days.map((d) => (
                        <div
                          key={d.dayOfWeek}
                          className="flex items-center justify-between gap-2 text-slate-700 dark:text-slate-300"
                        >
                          <span className="font-semibold w-10 shrink-0 text-slate-500 dark:text-slate-400">
                            {d.dayOfWeek.slice(0, 3)}
                          </span>
                          <span className="flex-1 truncate">{d.title}</span>
                          <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                            {d.isRecoveryDay ? 'Recovery' : `${d.exercises.length} ex · ${d.durationMinutes}m`}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="px-4 pb-4">
                <button
                  type="button"
                  onClick={() => handleApply(prog)}
                  className={`w-full min-h-[44px] rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition ${
                    justApplied
                      ? 'bg-[#16A34A] text-white'
                      : isCurrent
                      ? 'bg-[#101828] dark:bg-white text-white dark:text-[#101828]'
                      : 'bg-[#1769FF] text-white hover:bg-[#1255D6]'
                  }`}
                >
                  {justApplied ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Applied to Weekly Planner</span>
                    </>
                  ) : isCurrent ? (
                    <span>Re-apply ({targetDifficulty})</span>
                  ) : (
                    <span>Apply 7-Day Program</span>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-semibold text-sm text-[#101828] dark:text-white">
            Want a custom split built around your exact equipment & schedule?
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Choose from goal-matched archetypes or AI workout generation anytime.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setScreen({ type: 'plan_generator' })}
            className="min-h-[44px] px-4 rounded-xl bg-[#1769FF] text-white text-xs font-semibold whitespace-nowrap"
          >
            Open Plan Generator
          </button>
          <button
            type="button"
            onClick={() => setScreen({ type: 'ai_generator' })}
            className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold whitespace-nowrap"
          >
            AI Coach Generator
          </button>
        </div>
      </div>
    </div>
  );
};

export const WorkoutDetailScreen: React.FC<{ dayOfWeek: DayOfWeek }> = ({ dayOfWeek }) => {
  const { schedules, updateDaySchedule, setScreen, navigateTab } = useFitness();
  const dayData = schedules.find((s) => s.dayOfWeek === dayOfWeek) || schedules[0];

  const [title, setTitle] = useState(dayData?.title ?? `${dayOfWeek} Workout`);
  const [duration, setDuration] = useState(String(dayData?.durationMinutes ?? 30));
  const [difficulty, setDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>(
    dayData?.difficulty ?? 'Beginner'
  );
  const [muscleGroups, setMuscleGroups] = useState<string[]>(
    dayData?.muscleGroups ?? ['Full Body']
  );
  const [isRecovery, setIsRecovery] = useState(dayData?.isRecoveryDay ?? false);
  const [savedNotice, setSavedNotice] = useState(false);

  if (!dayData) return null;

  const persistDayMeta = async (patch: Partial<WorkoutDaySchedule>) => {
    await updateDaySchedule({
      ...dayData,
      title,
      durationMinutes: Number(duration) || 0,
      difficulty,
      muscleGroups,
      isRecoveryDay: isRecovery,
      ...patch,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1500);
  };

  const handleUpdateExercise = async (
    instanceId: string,
    patch: Partial<ScheduledExercise>
  ) => {
    const nextExercises = dayData.exercises.map((ex) =>
      ex.instanceId === instanceId ? { ...ex, ...patch } : ex
    );
    await updateDaySchedule({ ...dayData, exercises: nextExercises });
  };

  const handleRemoveExercise = async (instanceId: string) => {
    const nextExercises = dayData.exercises.filter((ex) => ex.instanceId !== instanceId);
    await updateDaySchedule({ ...dayData, exercises: nextExercises });
  };

  const handleMoveExercise = async (index: number, delta: -1 | 1) => {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= dayData.exercises.length) return;
    const next = [...dayData.exercises];
    const [moved] = next.splice(index, 1);
    next.splice(targetIdx, 0, moved);
    await updateDaySchedule({ ...dayData, exercises: next });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigateTab('workouts')}
            aria-label="Back to calendar"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <p className="text-xs text-[#1769FF] font-semibold">{dayOfWeek}</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101828] dark:text-white">
              Workout Details
            </h1>
          </div>
        </div>

        {!isRecovery && dayData.exercises.length > 0 && (
          <button
            type="button"
            onClick={() => setScreen({ type: 'active_workout', dayOfWeek })}
            className="min-h-[44px] px-4 rounded-xl bg-[#1769FF] text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Start Workout</span>
          </button>
        )}
      </div>

      {/* Day Configuration Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="block sm:col-span-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Workout Title
            </span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Duration (min)
            </span>
            <input
              type="number"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm tabular-nums"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
          <div>
            <span className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
              Difficulty
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(['Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDifficulty(lvl)}
                  className={`min-h-[40px] rounded-xl text-xs font-semibold border ${
                    difficulty === lvl
                      ? 'bg-[#1769FF] text-white border-[#1769FF]'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2.5 pt-3 cursor-pointer">
            <input
              type="checkbox"
              checked={isRecovery}
              onChange={(e) => setIsRecovery(e.target.checked)}
              className="w-4 h-4 accent-[#1769FF]"
            />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Set as Recovery Day
            </span>
          </label>
        </div>

        <div>
          <span className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
            Target Muscle Groups
          </span>
          <div className="flex flex-wrap gap-1.5">
            {MUSCLE_OPTIONS.map((m) => {
              const active = muscleGroups.includes(m);
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() =>
                    setMuscleGroups((prev) =>
                      prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]
                    )
                  }
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-medium border ${
                    active
                      ? 'bg-[#101828] dark:bg-white text-white dark:text-[#101828] border-transparent'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {m}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-[#16A34A] font-medium">
            {savedNotice ? 'Saved to device storage' : ''}
          </span>
          <button
            type="button"
            onClick={() => persistDayMeta({})}
            className="min-h-[44px] px-5 rounded-xl bg-[#1769FF] text-white text-xs font-semibold"
          >
            Save Day Settings
          </button>
        </div>
      </div>

      {/* Scheduled Exercises */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-[#101828] dark:text-white">
            Exercises ({dayData.exercises.length})
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setScreen({ type: 'smart_builder', dayOfWeek })}
              className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-[#1769FF]"
            >
              Auto-Fill with Smart Builder
            </button>
            <button
              type="button"
              onClick={() => setScreen({ type: 'exercise_library', selectForDay: dayOfWeek })}
              className="min-h-[44px] px-4 rounded-xl bg-[#101828] dark:bg-white text-white dark:text-[#101828] text-xs font-semibold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add Exercise</span>
            </button>
          </div>
        </div>

        {dayData.exercises.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 text-center text-sm text-slate-500">
            No exercises on this day. Tap &ldquo;Add Exercise&rdquo; to browse all {EXERCISES.length}{' '}
            exercises or use Smart Builder.
          </div>
        ) : (
          dayData.exercises.map((item, idx) => {
            const ex = getExerciseById(item.exerciseId);
            if (!ex) return null;
            return (
              <div
                key={item.instanceId}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setScreen({
                        type: 'exercise_detail',
                        exerciseId: ex.id,
                        fromScreen: { type: 'workout_detail', dayOfWeek },
                      })
                    }
                    className="text-left"
                  >
                    <h3 className="font-semibold text-base text-[#101828] dark:text-white hover:text-[#1769FF]">
                      <span className="font-mono-num text-xs text-[#1769FF] mr-1.5">#{idx + 1}</span>
                      {ex.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {ex.majorGroup} · {ex.subGroup} · {ex.primaryMuscle}
                    </p>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => void handleMoveExercise(idx, -1)}
                      disabled={idx === 0}
                      aria-label={`Move ${ex.name} up`}
                      className="min-h-[40px] min-w-[36px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-30"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleMoveExercise(idx, 1)}
                      disabled={idx === dayData.exercises.length - 1}
                      aria-label={`Move ${ex.name} down`}
                      className="min-h-[40px] min-w-[36px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-30"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setScreen({
                          type: 'exercise_library',
                          selectForDay: dayOfWeek,
                          replaceInstanceId: item.instanceId,
                        })
                      }
                      className="min-h-[40px] px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Replace</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveExercise(item.instanceId)}
                      aria-label={`Remove ${ex.name}`}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <label className="block">
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">Sets</span>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={item.sets}
                      onChange={(e) =>
                        handleUpdateExercise(item.instanceId, {
                          sets: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                      className="mt-1 w-full min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 text-sm tabular-nums"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Reps / Time
                    </span>
                    <input
                      type="text"
                      value={item.reps}
                      onChange={(e) =>
                        handleUpdateExercise(item.instanceId, { reps: e.target.value })
                      }
                      className="mt-1 w-full min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 text-sm"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">Rest (s)</span>
                    <input
                      type="number"
                      min={0}
                      step={5}
                      value={item.restSeconds}
                      onChange={(e) =>
                        handleUpdateExercise(item.instanceId, {
                          restSeconds: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="mt-1 w-full min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 text-sm tabular-nums"
                    />
                  </label>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

interface LibraryCategoryPreset {
  id: string;
  label: string;
  majorGroup: 'All' | MajorMuscleCategory;
  muscleId: 'All' | MuscleId;
  equipment: 'All' | EquipmentFilterTag;
  category: 'All' | ExerciseCategory;
}

const LIBRARY_CATEGORY_PRESETS: LibraryCategoryPreset[] = [
  { id: 'all', label: 'All', majorGroup: 'All', muscleId: 'All', equipment: 'All', category: 'All' },
  { id: 'chest', label: 'Chest', majorGroup: 'Chest', muscleId: 'All', equipment: 'All', category: 'All' },
  { id: 'back', label: 'Back', majorGroup: 'Back', muscleId: 'All', equipment: 'All', category: 'All' },
  { id: 'shoulders', label: 'Shoulders', majorGroup: 'Shoulders', muscleId: 'All', equipment: 'All', category: 'All' },
  { id: 'biceps', label: 'Biceps', majorGroup: 'Arms', muscleId: 'biceps', equipment: 'All', category: 'All' },
  { id: 'triceps', label: 'Triceps', majorGroup: 'Arms', muscleId: 'triceps', equipment: 'All', category: 'All' },
  { id: 'forearms', label: 'Forearms', majorGroup: 'Arms', muscleId: 'forearms', equipment: 'All', category: 'All' },
  { id: 'abs', label: 'Abs', majorGroup: 'Core & Abs', muscleId: 'All', equipment: 'All', category: 'All' },
  { id: 'legs', label: 'Legs', majorGroup: 'Legs', muscleId: 'All', equipment: 'All', category: 'All' },
  { id: 'glutes', label: 'Glutes', majorGroup: 'Legs', muscleId: 'glutes', equipment: 'All', category: 'All' },
  { id: 'neck', label: 'Neck', majorGroup: 'Neck', muscleId: 'All', equipment: 'All', category: 'All' },
  { id: 'calisthenics', label: 'Calisthenics', majorGroup: 'All', muscleId: 'All', equipment: 'All', category: 'Calisthenics' },
  { id: 'cardio', label: 'Cardio', majorGroup: 'Cardio & Conditioning', muscleId: 'All', equipment: 'All', category: 'All' },
  { id: 'stretching', label: 'Stretching', majorGroup: 'Mobility & Flexibility', muscleId: 'All', equipment: 'All', category: 'All' },
  { id: 'machine', label: 'Machine', majorGroup: 'All', muscleId: 'All', equipment: 'Machine', category: 'All' },
  { id: 'dumbbell', label: 'Dumbbell', majorGroup: 'All', muscleId: 'All', equipment: 'Dumbbells', category: 'All' },
  { id: 'barbell', label: 'Barbell', majorGroup: 'All', muscleId: 'All', equipment: 'Barbell', category: 'All' },
];

export const ExerciseLibraryScreen: React.FC<{
  selectForDay?: DayOfWeek;
  replaceInstanceId?: string;
  initialGroup?: MajorMuscleCategory;
}> = ({ selectForDay, replaceInstanceId, initialGroup }) => {
  const { schedules, updateDaySchedule, setScreen, navigateTab } = useFitness();
  const [query, setQuery] = useState('');
  const [majorGroup, setMajorGroup] = useState<'All' | MajorMuscleCategory>(
    initialGroup || 'All'
  );
  const [muscleId, setMuscleId] = useState<'All' | MuscleId>('All');
  const [category, setCategory] = useState<'All' | ExerciseCategory>('All');
  const [environment, setEnvironment] = useState<'All' | EnvironmentTag>('All');
  const [equipment, setEquipment] = useState<'All' | EquipmentFilterTag>('All');
  const [difficulty, setDifficulty] = useState<'All' | Exercise['difficulty']>('All');
  const [goal, setGoal] = useState<'All' | GoalFilterTag>('All');
  const [showFiltersPanel, setShowFiltersPanel] = useState(false);

  const subMusclesForGroup = useMemo(() => {
    if (majorGroup === 'All') return MUSCLE_TAXONOMY;
    return MUSCLE_TAXONOMY.filter((m) => m.majorGroup === majorGroup);
  }, [majorGroup]);

  const activeFilterCount =
    (muscleId !== 'All' ? 1 : 0) +
    (category !== 'All' ? 1 : 0) +
    (environment !== 'All' ? 1 : 0) +
    (equipment !== 'All' ? 1 : 0) +
    (difficulty !== 'All' ? 1 : 0) +
    (goal !== 'All' ? 1 : 0);

  const filtered = useMemo(() => {
    return filterExercises({
      query,
      majorGroup,
      muscleId,
      category,
      environment,
      equipment,
      difficulty,
      goal,
    });
  }, [query, majorGroup, muscleId, category, environment, equipment, difficulty, goal]);

  const handleCategoryPreset = (preset: LibraryCategoryPreset) => {
    setMajorGroup(preset.majorGroup);
    setMuscleId(preset.muscleId);
    setEquipment(preset.equipment);
    setCategory(preset.category);
  };

  const resetAllFilters = () => {
    setQuery('');
    setMajorGroup('All');
    setMuscleId('All');
    setCategory('All');
    setEnvironment('All');
    setEquipment('All');
    setDifficulty('All');
    setGoal('All');
  };

  const handleSelectExerciseForWorkout = async (exerciseId: string) => {
    if (!selectForDay) return;
    const ex = getExerciseById(exerciseId);
    const targetDay = schedules.find((s) => s.dayOfWeek === selectForDay);
    if (!ex || !targetDay) return;

    const newItem: ScheduledExercise = {
      instanceId: `${ex.id}-${Date.now().toString(36)}`,
      exerciseId: ex.id,
      sets: ex.defaultSets,
      reps: ex.defaultReps,
      restSeconds: ex.defaultRestSeconds,
    };

    const nextExercises = replaceInstanceId
      ? targetDay.exercises.map((item) =>
          item.instanceId === replaceInstanceId ? newItem : item
        )
      : [...targetDay.exercises, newItem];

    await updateDaySchedule({
      ...targetDay,
      isRecoveryDay: false,
      exercises: nextExercises,
    });

    setScreen({ type: 'workout_detail', dayOfWeek: selectForDay });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() =>
              selectForDay
                ? setScreen({ type: 'workout_detail', dayOfWeek: selectForDay })
                : navigateTab('workouts')
            }
            aria-label="Back"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <p className="text-xs text-[#1769FF] font-semibold truncate">
              {selectForDay
                ? replaceInstanceId
                  ? `Replace exercise in ${selectForDay}`
                  : `Add exercise to ${selectForDay}`
                : `${EXERCISES.length} Complete Muscle-Group Exercises`}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101828] dark:text-white">
              Exercise Library
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setScreen({ type: 'muscle_coverage' })}
          className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap shrink-0"
        >
          Muscle Map
        </button>
      </div>

      {/* Search & Filter Toggle */}
      <div className="space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search exercise, target muscle, or equipment..."
              className="w-full min-h-[46px] pl-10 pr-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1769FF]"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowFiltersPanel((prev) => !prev)}
            className={`min-h-[46px] px-3.5 rounded-2xl border text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition ${
              showFiltersPanel || activeFilterCount > 0
                ? 'bg-[#1769FF] text-white border-[#1769FF]'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200'
            }`}
          >
            <Filter className="w-4 h-4" />
            <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
          </button>
        </div>

        {/* All Category Tabs (Chest, Back, Shoulders, Biceps, Triceps, Forearms, Abs, Legs, Glutes, Calisthenics, Cardio, Stretching, Machine, Dumbbell, Barbell) */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {LIBRARY_CATEGORY_PRESETS.map((preset) => {
            const isActive =
              majorGroup === preset.majorGroup &&
              muscleId === preset.muscleId &&
              equipment === preset.equipment &&
              category === preset.category;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleCategoryPreset(preset)}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition ${
                  isActive
                    ? 'bg-[#1769FF] text-white'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Sub-Muscle Quick Strip when a Major Group is selected */}
        {majorGroup !== 'All' && subMusclesForGroup.length > 1 && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => setMuscleId('All')}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 border ${
                muscleId === 'All'
                  ? 'bg-[#101828] dark:bg-white text-white dark:text-[#101828] border-transparent'
                  : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              All {majorGroup}
            </button>
            {subMusclesForGroup.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setMuscleId(sub.id)}
                className={`min-h-[34px] px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 border ${
                  muscleId === sub.id
                    ? 'bg-[#101828] dark:bg-white text-white dark:text-[#101828] border-transparent'
                    : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {sub.name.split(' (')[0]}
              </button>
            ))}
          </div>
        )}

        {/* Expanded Multi-Attribute Filters */}
        {showFiltersPanel && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <label className="block">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Specific Muscle
                </span>
                <select
                  value={muscleId}
                  onChange={(e) => setMuscleId(e.target.value as 'All' | MuscleId)}
                  className="mt-1 w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-xs font-medium"
                >
                  <option value="All">All Muscles (33)</option>
                  {subMusclesForGroup.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Training Environment
                </span>
                <select
                  value={environment}
                  onChange={(e) => setEnvironment(e.target.value as 'All' | EnvironmentTag)}
                  className="mt-1 w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-xs font-medium"
                >
                  <option value="All">Home & Gym (All)</option>
                  {ALL_ENVIRONMENT_FILTERS.map((env) => (
                    <option key={env} value={env}>
                      {env}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Equipment
                </span>
                <select
                  value={equipment}
                  onChange={(e) => setEquipment(e.target.value as 'All' | EquipmentFilterTag)}
                  className="mt-1 w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-xs font-medium"
                >
                  <option value="All">All Equipment</option>
                  {ALL_EQUIPMENT_FILTERS.map((eq) => (
                    <option key={eq} value={eq}>
                      {eq}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Training Goal
                </span>
                <select
                  value={goal}
                  onChange={(e) => setGoal(e.target.value as 'All' | GoalFilterTag)}
                  className="mt-1 w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-xs font-medium"
                >
                  <option value="All">All Goals</option>
                  {ALL_GOAL_FILTERS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1">
                  Difficulty:
                </span>
                {(['All', ...ALL_DIFFICULTIES] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setDifficulty(lvl)}
                    className={`min-h-[34px] px-3 rounded-lg text-xs font-medium border ${
                      difficulty === lvl
                        ? 'bg-[#1769FF] text-white border-[#1769FF]'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={resetAllFilters}
                className="min-h-[34px] px-3 rounded-lg text-xs font-semibold text-[#1769FF] hover:underline"
              >
                Reset All
              </button>
            </div>
          </div>
        )}

        {/* Active Count */}
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
          <span className="font-mono-num">
            Showing {filtered.length} of {EXERCISES.length} exercises
          </span>
          {(query || majorGroup !== 'All' || activeFilterCount > 0) && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="font-semibold text-[#1769FF] hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Exercise Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center space-y-3">
          <p className="font-semibold text-sm text-[#101828] dark:text-white">
            No exercises match your current filter combination.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Try clearing the equipment or goal filter to expand matching movements.
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="min-h-[44px] px-4 rounded-xl bg-[#1769FF] text-white text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((ex) => (
            <div
              key={ex.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center gap-4"
            >
              <ExerciseAnimator exercise={ex} cardPreview />
              <div className="flex-1 min-w-0">
                <div className="text-[11px] font-medium text-[#1769FF] truncate">
                  {ex.majorGroup} · {ex.subGroup} · {ex.difficulty}
                </div>
                <h3 className="font-semibold text-base text-[#101828] dark:text-white truncate">
                  {ex.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {ex.primaryMuscle} · {ex.equipment}
                </p>

                <div className="mt-2.5 flex items-center gap-2">
                  {selectForDay ? (
                    <button
                      type="button"
                      onClick={() => handleSelectExerciseForWorkout(ex.id)}
                      className="min-h-[38px] px-3.5 rounded-xl bg-[#1769FF] text-white text-xs font-semibold"
                    >
                      {replaceInstanceId ? 'Select Replacement' : 'Add to Workout'}
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() =>
                      setScreen({
                        type: 'exercise_detail',
                        exerciseId: ex.id,
                        fromScreen: {
                          type: 'exercise_library',
                          selectForDay,
                          replaceInstanceId,
                          initialGroup: majorGroup === 'All' ? undefined : majorGroup,
                        },
                      })
                    }
                    className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#1769FF]"
                  >
                    Full Guide
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const ExerciseDetailScreen: React.FC<{
  exerciseId: string;
  fromScreen?: AppScreen;
}> = ({ exerciseId, fromScreen }) => {
  const {
    exerciseRecords,
    machineLogs,
    sleepRecoveryLogs,
    profile,
    schedules,
    settings,
    updateDaySchedule,
    setScreen,
  } = useFitness();
  const exercise = getExerciseById(exerciseId);
  const [addedToDay, setAddedToDay] = useState<DayOfWeek | null>(null);
  const [showDayPicker, setShowDayPicker] = useState(false);

  if (!exercise) {
    return (
      <div className="p-6 text-center">
        <p className="text-sm text-slate-500">Exercise not found.</p>
      </div>
    );
  }

  const easierEx = exercise.easierExerciseId ? getExerciseById(exercise.easierExerciseId) : undefined;
  const harderEx = exercise.harderExerciseId ? getExerciseById(exercise.harderExerciseId) : undefined;

  const history = exerciseRecords
    .filter((r) => r.exerciseId === exercise.id)
    .sort((a, b) => (a.date > b.date ? -1 : 1));

  const weightRec = calculateRecommendedWeightKg(
    exercise,
    exerciseRecords,
    machineLogs,
    profile
  );
  const latestRec = history.find((r) => r.status !== 'skipped');
  const latestProgression = latestRec
    ? analyzeExerciseProgression(exercise.id, latestRec, exerciseRecords, sleepRecoveryLogs)
    : null;

  const handleAddToScheduleDay = async (day: DayOfWeek) => {
    const targetDay = schedules.find((s) => s.dayOfWeek === day);
    if (!targetDay) return;
    const newItem: ScheduledExercise = {
      instanceId: `${exercise.id}-${Date.now().toString(36)}`,
      exerciseId: exercise.id,
      sets: exercise.defaultSets,
      reps: exercise.defaultReps,
      restSeconds: exercise.defaultRestSeconds,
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

  const handleStartExerciseWorkout = async () => {
    const today = getTodayDayOfWeek();
    const todaySchedule = schedules.find((s) => s.dayOfWeek === today);
    if (todaySchedule) {
      const alreadyScheduled = todaySchedule.exercises.some(
        (item) => item.exerciseId === exercise.id
      );
      if (!alreadyScheduled) {
        const newItem: ScheduledExercise = {
          instanceId: `${exercise.id}-${Date.now().toString(36)}`,
          exerciseId: exercise.id,
          sets: exercise.defaultSets,
          reps: exercise.defaultReps,
          restSeconds: exercise.defaultRestSeconds,
        };
        await updateDaySchedule({
          ...todaySchedule,
          isRecoveryDay: false,
          exercises: [newItem, ...todaySchedule.exercises],
          updatedAt: new Date().toISOString(),
        });
      }
    }
    setScreen({ type: 'active_workout', dayOfWeek: today });
  };

  const linkedMachine = getMachineByExerciseId(exercise.id);
  const animationSpec = getExerciseAnimation(exercise.id);
  const stabilizerLabels = (animationSpec?.stabilizerMuscleIds || [])
    .filter(
      (id) =>
        !exercise.muscleIds.includes(id) &&
        !(exercise.secondaryMuscleIds || []).includes(id)
    )
    .map((id) => getMuscleDefinition(id)?.name)
    .filter((name): name is string => Boolean(name));

  const catalogIdx = EXERCISES.findIndex((e) => e.id === exercise.id);
  const prevCatalogEx = catalogIdx > 0 ? EXERCISES[catalogIdx - 1] : undefined;
  const nextCatalogEx =
    catalogIdx >= 0 && catalogIdx < EXERCISES.length - 1 ? EXERCISES[catalogIdx + 1] : undefined;

  const estimatedSessionCal = estimateExerciseCalories({
    exercise,
    weightKg: profile?.weightKg || 72,
    setsCompleted: exercise.defaultSets,
    reps: exercise.defaultReps,
    loadKg: weightRec.recommendedKg ?? undefined,
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setScreen(fromScreen || { type: 'exercise_library' })}
            aria-label="Back"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <p className="text-xs font-medium text-[#1769FF]">
              {exercise.majorGroup} · {exercise.subGroup} · {exercise.category}
            </p>
            <h1 className="font-display text-3xl font-bold text-[#101828] dark:text-white">
              {exercise.name}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleStartExerciseWorkout}
            className="min-h-[44px] px-4 rounded-xl bg-[#1769FF] hover:bg-[#1255D6] text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shadow-sm transition"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Start Workout</span>
          </button>
          <button
            type="button"
            onClick={() =>
              setScreen({
                type: 'live_training',
                exerciseId: exercise.id,
                targetSets: exercise.defaultSets,
                targetReps: exercise.defaultReps,
                restSeconds: exercise.defaultRestSeconds,
                fromScreen: { type: 'exercise_detail', exerciseId: exercise.id, fromScreen },
              })
            }
            className="min-h-[44px] px-4 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shadow-sm transition"
          >
            <Camera className="w-4 h-4" />
            <span>START LIVE TRAINING</span>
          </button>
          {linkedMachine && (
            <button
              type="button"
              onClick={() =>
                setScreen({
                  type: 'machine_detail',
                  machineId: linkedMachine.machineId,
                  fromScreen: { type: 'exercise_detail', exerciseId: exercise.id, fromScreen },
                })
              }
              className="min-h-[44px] px-4 rounded-xl border border-[#1769FF]/50 text-[#1769FF] text-xs font-semibold whitespace-nowrap"
            >
              Machine Setup & Log
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowDayPicker((prev) => !prev)}
            className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-[#101828] dark:text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{addedToDay ? `Added to ${addedToDay}` : 'Add to Day'}</span>
          </button>
        </div>
      </div>

      {showDayPicker && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Select a day to add {exercise.name}:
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

      {/* Prominent Real Human Demonstration Video & Instruction Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 space-y-4">
          <ExerciseAnimator
            exercise={exercise}
            prescribedMeta={`${exercise.defaultSets} × ${exercise.defaultReps}`}
            prevDisabled={!prevCatalogEx}
            nextDisabled={!nextCatalogEx}
            onPrevExercise={
              prevCatalogEx
                ? () =>
                    setScreen({
                      type: 'exercise_detail',
                      exerciseId: prevCatalogEx.id,
                      fromScreen,
                    })
                : undefined
            }
            onNextExercise={
              nextCatalogEx
                ? () =>
                    setScreen({
                      type: 'exercise_detail',
                      exerciseId: nextCatalogEx.id,
                      fromScreen,
                    })
                : undefined
            }
            machineSetupBanner={
              linkedMachine
                ? `${linkedMachine.setupGuide.seatHeight} ${linkedMachine.setupGuide.handlePosition}`
                : undefined
            }
          />
        </div>

        {/* Right-Hand Structured Instruction Panel */}
        <aside className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#1769FF]">
                Exercise Instruction Panel
              </p>
              <h2 className="font-display text-xl font-bold text-[#101828] dark:text-white">
                {exercise.name}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {exercise.difficulty} · {exercise.equipment}
              </p>
            </div>
            <div className="text-right shrink-0">
              <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-end gap-1">
                <Layers className="w-3.5 h-3.5 text-[#1769FF]" />
                <span>Volume & Rest</span>
              </div>
              <div className="font-mono-num text-sm font-bold text-[#101828] dark:text-white">
                {exercise.defaultSets} × {exercise.defaultReps}
              </div>
              <div className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400">
                {exercise.defaultRestSeconds > 0
                  ? `${exercise.defaultRestSeconds}s rest`
                  : 'Minimal rest'}
              </div>
            </div>
          </div>

          {/* Estimated Calorie Consumption (Active Work Only) */}
          <div className="rounded-2xl bg-orange-50/70 dark:bg-orange-950/20 border border-orange-200/80 dark:border-orange-900/50 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#101828] dark:text-white flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-[#F97316]" />
              <span>Est. Calorie Consumption</span>
            </span>
            <span className="font-mono-num font-bold text-[#F97316]">
              Est. {energyFromKcal(estimatedSessionCal.estimatedCalories, settings.energyUnit)}{' '}
              {settings.energyUnit} · {Math.max(1, Math.round(estimatedSessionCal.activeDurationSeconds / 60))}m active
            </span>
          </div>

          {/* Interactive Rest Timer */}
          <InlineRestTimer defaultSeconds={exercise.defaultRestSeconds || 60} compact />

          {/* Recommended Weight & Progression Insight */}
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 p-3.5 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#1769FF] flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Recommended Load & Progression</span>
              </span>
              <span className="font-mono-num text-xs font-bold text-[#101828] dark:text-white">
                {weightRec.recommendedKg !== null
                  ? formatWeight(weightRec.recommendedKg, settings.weightUnit)
                  : 'Bodyweight'}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {latestProgression
                ? `${latestProgression.improvementText}: ${latestProgression.recommendationText}`
                : weightRec.rationale}
            </p>
          </div>

          {/* Target, Secondary & Stabilizer Muscles */}
          <div className="space-y-1.5 text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-[#1769FF]">
              <Activity className="w-3.5 h-3.5" />
              <span>Muscles Engaged</span>
            </div>
            <p className="text-slate-700 dark:text-slate-200">
              <span className="font-semibold">Target:</span> {exercise.primaryMuscle} (
              {exercise.targetMuscles.join(', ')})
            </p>
            <p className="text-slate-600 dark:text-slate-300">
              <span className="font-semibold">Secondary:</span>{' '}
              {exercise.secondaryMuscles.length > 0
                ? exercise.secondaryMuscles.join(', ')
                : 'Single-joint isolation'}
            </p>
            {stabilizerLabels.length > 0 && (
              <p className="text-slate-600 dark:text-slate-300">
                <span className="font-semibold">Stabilizers:</span> {stabilizerLabels.join(', ')}
              </p>
            )}
          </div>

          {/* Neck Safety Callout when relevant */}
          {exercise.majorGroup === 'Neck' && (
            <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 p-3.5 flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                <span className="font-semibold block">Cervical Spine Safety Notice</span>
                Beginners must use gentle isometric hand resistance and avoid heavy neck loading or
                sudden ballistic movement.
              </div>
            </div>
          )}

          {/* Correct Posture & Starting Position */}
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 p-3.5 space-y-1.5">
            <h3 className="text-xs font-semibold text-[#101828] dark:text-white">
              Correct Posture & Starting Position
            </h3>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              {exercise.startingPosition}
            </p>
            {animationSpec?.alignmentCue && (
              <p className="text-xs font-medium text-[#1769FF] leading-relaxed">
                Spine & Joint Alignment: {animationSpec.alignmentCue}
              </p>
            )}
            {animationSpec?.correctReason && (
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                Why This Form Works: {animationSpec.correctReason}
              </p>
            )}
          </div>

          {/* Step-by-Step Instructions */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold flex items-center gap-1.5 text-[#101828] dark:text-white">
              <Dumbbell className="w-3.5 h-3.5 text-[#1769FF]" />
              <span>Step-by-Step Execution</span>
            </h3>
            <ol className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
              {exercise.instructions.map((step, i) => (
                <li key={i} className="flex gap-2">
                  <span className="font-mono-num text-[11px] font-bold text-[#1769FF] pt-0.5 shrink-0">
                    0{i + 1}.
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Breathing Technique */}
          <div className="rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-900/50 p-3.5 space-y-1">
            <h3 className="text-xs font-semibold text-[#101828] dark:text-white flex items-center gap-1.5">
              <Wind className="w-3.5 h-3.5 text-[#1769FF]" />
              <span>Breathing Technique</span>
            </h3>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              {exercise.breathingTechnique}
            </p>
          </div>

          {/* Common Mistakes & Safety Precautions */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-3 pt-1">
            <div className="space-y-1.5">
              <h3 className="text-xs font-semibold text-[#101828] dark:text-white flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                <span>Common Mistakes</span>
              </h3>
              <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
                {exercise.commonMistakes.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-xs font-semibold text-[#101828] dark:text-white flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-[#16A34A]" />
                <span>Safety Precautions</span>
              </h3>
              <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
                {exercise.safetyInstructions.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          </div>
        </aside>
      </div>

      {/* Starting, Mid-Movement, Ending & Correct vs Incorrect Posture Cards */}
      <ExercisePostureSequence exercise={exercise} />

      {/* Interactive Front & Back Muscle Spotlight */}
      <ExerciseMuscleSpotlight
        exercise={exercise}
        onInspectMuscle={(muscleId) =>
          setScreen({ type: 'muscle_coverage', initialMuscleId: muscleId })
        }
      />

      {/* Easier & Harder Variations */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#16A34A]">
              <ArrowDownCircle className="w-4 h-4" />
              <span>Easier Variation (Regression)</span>
            </div>
            <p className="mt-2 text-sm font-medium text-[#101828] dark:text-white">
              {exercise.easierVariation}
            </p>
          </div>
          {easierEx && (
            <button
              type="button"
              onClick={() =>
                setScreen({
                  type: 'exercise_detail',
                  exerciseId: easierEx.id,
                  fromScreen,
                })
              }
              className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#1769FF] self-start"
            >
              View {easierEx.name} Guide
            </button>
          )}
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1769FF]">
              <ArrowUpCircle className="w-4 h-4" />
              <span>Harder Variation (Progression)</span>
            </div>
            <p className="mt-2 text-sm font-medium text-[#101828] dark:text-white">
              {exercise.harderVariation}
            </p>
          </div>
          {harderEx && (
            <button
              type="button"
              onClick={() =>
                setScreen({
                  type: 'exercise_detail',
                  exerciseId: harderEx.id,
                  fromScreen,
                })
              }
              className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#1769FF] self-start"
            >
              View {harderEx.name} Guide
            </button>
          )}
        </div>
      </div>

      {/* Logged Exercise History */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-base text-[#101828] dark:text-white">
            Your Logged Records
          </h2>
          <Clock className="w-4 h-4 text-slate-400" />
        </div>
        {history.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            No completed records for this exercise yet. Complete a workout containing it to log
            sets, weight, duration, and progress.
          </p>
        ) : (
          <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
            {history.slice(0, 8).map((rec) => {
              const details: string[] = [`${rec.setsCompleted} sets × ${rec.repsCompleted}`];
              if (rec.weightKg && rec.weightKg > 0) {
                details.push(formatWeight(rec.weightKg, settings.weightUnit));
              }
              if (rec.durationSeconds && rec.durationSeconds > 0) {
                details.push(`${Math.round(rec.durationSeconds)}s`);
              }
              if (rec.distanceKm && rec.distanceKm > 0) {
                details.push(formatDistance(rec.distanceKm, settings.distanceUnit));
              }
              if (rec.status === 'skipped') {
                details.push('Skipped');
              }
              return (
                <div
                  key={rec.id}
                  className="py-2.5 flex items-center justify-between gap-3 text-sm"
                >
                  <span className="text-slate-600 dark:text-slate-300">
                    {new Date(rec.date).toLocaleDateString()}
                  </span>
                  <span className="font-mono-num font-semibold text-[#101828] dark:text-white text-right">
                    {details.join(' · ')}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
