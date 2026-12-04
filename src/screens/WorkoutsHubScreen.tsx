import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  ChevronRight,
  Clock,
  Dumbbell,
  Play,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ExerciseDiagram } from '../components/ExerciseDiagram';
import { useFitness } from '../context/FitnessContext';
import { EXERCISES, getExerciseById } from '../data/exercises';
import { DAYS_OF_WEEK, WORKOUT_PROGRAMS } from '../data/programs';
import { getTodayDayOfWeek } from '../db/database';
import {
  DayOfWeek,
  ExerciseCategory,
  ScheduledExercise,
  WorkoutDaySchedule,
} from '../types/fitness';

const MUSCLE_OPTIONS = [
  'Chest',
  'Back',
  'Shoulders',
  'Biceps',
  'Triceps',
  'Legs',
  'Core',
  'Full Body',
  'Cardio',
  'Flexibility',
];

export const WorkoutsCalendarScreen: React.FC = () => {
  const { schedules, settings, updateDaySchedule, setScreen } = useFitness();
  const todayDay = getTodayDayOfWeek();
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(todayDay);
  const [showCustomModal, setShowCustomModal] = useState(false);

  const [customTitle, setCustomTitle] = useState('');
  const [customDuration, setCustomDuration] = useState('35');
  const [customDifficulty, setCustomDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>(
    'Intermediate'
  );
  const [customMuscles, setCustomMuscles] = useState<string[]>(['Full Body']);
  const [customRecovery, setCustomRecovery] = useState(false);

  const selectedSchedule =
    schedules.find((s) => s.dayOfWeek === selectedDay) || schedules[0];

  const activeProgram = WORKOUT_PROGRAMS.find((p) => p.id === settings.activeProgramId);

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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Weekly Planner · {activeProgram ? activeProgram.name : 'Custom Schedule'}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#101828] dark:text-white">
            Workouts & Programs
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setScreen({ type: 'workout_programs' })}
            className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition whitespace-nowrap"
          >
            Programs
          </button>
          <button
            type="button"
            onClick={() => setScreen({ type: 'exercise_library' })}
            className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition whitespace-nowrap"
          >
            Exercise Library
          </button>
          <button
            type="button"
            onClick={() => setScreen({ type: 'ai_generator' })}
            className="min-h-[44px] px-3.5 rounded-xl bg-[#1769FF] text-xs font-semibold text-white flex items-center gap-1.5 hover:bg-[#1255D6] transition whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Plan</span>
          </button>
        </div>
      </div>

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
              <span className="text-[11px] font-semibold">
                {day.slice(0, 3)}
              </span>
              <span
                className={`mt-1 text-[10px] ${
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
                {selectedSchedule.muscleGroups.join(', ')} · {selectedSchedule.durationMinutes} min ·{' '}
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
                <span>Custom</span>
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
                {selectedSchedule.isRecoveryDay ? 'Scheduled Recovery Day' : 'No Exercises Scheduled'}
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Rest days support muscle repair. You can still add mobility work or build a custom session.
              </p>
              <button
                type="button"
                onClick={() =>
                  setScreen({ type: 'workout_detail', dayOfWeek: selectedSchedule.dayOfWeek })
                }
                className="mt-4 min-h-[44px] px-4 rounded-xl bg-[#101828] dark:bg-white text-white dark:text-[#101828] text-xs font-semibold"
              >
                Configure {selectedSchedule.dayOfWeek}
              </button>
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
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {ex.category} · {item.sets} sets × {item.reps} · {item.restSeconds}s rest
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
  const { settings, applyProgram, setScreen, navigateTab } = useFitness();
  const [appliedId, setAppliedId] = useState<string | null>(null);

  const handleApply = async (progId: string) => {
    const found = WORKOUT_PROGRAMS.find((p) => p.id === progId);
    if (!found) return;
    await applyProgram(found);
    setAppliedId(progId);
    setTimeout(() => {
      navigateTab('workouts');
    }, 500);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigateTab('workouts')}
          aria-label="Back to workouts"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Suggested Plans</p>
          <h1 className="font-display text-3xl font-bold text-[#101828] dark:text-white">
            Workout Programs
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {WORKOUT_PROGRAMS.map((prog) => {
          const isCurrent = settings.activeProgramId === prog.id;
          const justApplied = appliedId === prog.id;
          return (
            <div
              key={prog.id}
              className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="h-44 w-full bg-slate-200 dark:bg-slate-800 relative">
                  <img
                    src={prog.imageUrl}
                    alt={prog.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 text-white">
                    <span className="text-[11px] font-medium text-blue-200">
                      {prog.goalLabel} · {prog.daysPerWeek} days/week
                    </span>
                    <h2 className="font-display text-xl font-bold">{prog.name}</h2>
                  </div>
                </div>
                <div className="p-4">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Difficulty: {prog.difficulty}
                  </p>
                  <p className="mt-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {prog.description}
                  </p>
                </div>
              </div>

              <div className="px-4 pb-4">
                <button
                  type="button"
                  onClick={() => handleApply(prog.id)}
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
                      <span>Applied to Calendar</span>
                    </>
                  ) : isCurrent ? (
                    <span>Re-apply Active Program</span>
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
            Want a plan built around your exact equipment & logged history?
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Use the AI Workout Generator to assemble a custom Monday–Sunday split.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setScreen({ type: 'ai_generator' })}
          className="min-h-[44px] px-4 rounded-xl bg-[#1769FF] text-white text-xs font-semibold whitespace-nowrap"
        >
          Open AI Generator
        </button>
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
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#101828] dark:text-white">
            Exercises ({dayData.exercises.length})
          </h2>
          <button
            type="button"
            onClick={() => setScreen({ type: 'exercise_library', selectForDay: dayOfWeek })}
            className="min-h-[44px] px-4 rounded-xl bg-[#101828] dark:bg-white text-white dark:text-[#101828] text-xs font-semibold flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Exercise</span>
          </button>
        </div>

        {dayData.exercises.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 text-center text-sm text-slate-500">
            No exercises on this day. Tap &ldquo;Add Exercise&rdquo; to select from the Exercise Library.
          </div>
        ) : (
          dayData.exercises.map((item) => {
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
                      {ex.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {ex.category} · {ex.targetMuscles.slice(0, 2).join(', ')}
                    </p>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setScreen({
                          type: 'exercise_library',
                          selectForDay: dayOfWeek,
                          replaceInstanceId: item.instanceId,
                        })
                      }
                      className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Replace</span>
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

export const ExerciseLibraryScreen: React.FC<{
  selectForDay?: DayOfWeek;
  replaceInstanceId?: string;
}> = ({ selectForDay, replaceInstanceId }) => {
  const { schedules, updateDaySchedule, setScreen, navigateTab } = useFitness();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | ExerciseCategory>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EXERCISES.filter((ex) => {
      if (category !== 'All' && ex.category !== category) return false;
      if (!q) return true;
      return (
        ex.name.toLowerCase().includes(q) ||
        ex.subGroup.toLowerCase().includes(q) ||
        ex.targetMuscles.some((m) => m.toLowerCase().includes(q)) ||
        ex.equipment.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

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
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() =>
            selectForDay
              ? setScreen({ type: 'workout_detail', dayOfWeek: selectForDay })
              : navigateTab('workouts')
          }
          aria-label="Back"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <p className="text-xs text-[#1769FF] font-semibold">
            {selectForDay
              ? replaceInstanceId
                ? `Replace exercise in ${selectForDay}`
                : `Add exercise to ${selectForDay}`
              : `${EXERCISES.length} Verified Exercises`}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101828] dark:text-white">
            Exercise Library
          </h1>
        </div>
      </div>

      {/* Search & Category Filter */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by exercise, muscle, or equipment..."
            className="w-full min-h-[46px] pl-10 pr-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1769FF]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {(['All', 'Calisthenics', 'Strength', 'Cardio', 'Flexibility'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition ${
                category === cat
                  ? 'bg-[#1769FF] text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Exercise Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filtered.map((ex) => (
          <div
            key={ex.id}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center gap-4"
          >
            <ExerciseDiagram diagramType={ex.diagramType} compact />
            <div className="flex-1 min-w-0">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {ex.category} · {ex.difficulty}
              </div>
              <h3 className="font-semibold text-base text-[#101828] dark:text-white truncate">
                {ex.name}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {ex.targetMuscles.slice(0, 2).join(', ')} · {ex.equipment}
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
                      },
                    })
                  }
                  className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Guide
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ExerciseDetailScreen: React.FC<{
  exerciseId: string;
  fromScreen?: import('../types/fitness').AppScreen;
}> = ({ exerciseId, fromScreen }) => {
  const { exerciseRecords, setScreen } = useFitness();
  const exercise = getExerciseById(exerciseId);

  if (!exercise) {
    return (
      <div className="p-6 text-center">
        <p className="text-sm text-slate-500">Exercise not found.</p>
      </div>
    );
  }

  const history = exerciseRecords
    .filter((r) => r.exerciseId === exercise.id)
    .sort((a, b) => (a.date > b.date ? -1 : 1));

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setScreen(fromScreen || { type: 'exercise_library' })}
          aria-label="Back"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <p className="text-xs font-medium text-[#1769FF]">
            {exercise.category} · {exercise.subGroup}
          </p>
          <h1 className="font-display text-3xl font-bold text-[#101828] dark:text-white">
            {exercise.name}
          </h1>
        </div>
      </div>

      <ExerciseDiagram diagramType={exercise.diagramType} />

      {/* Specs Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Difficulty</div>
          <div className="mt-1 font-semibold text-sm">{exercise.difficulty}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Equipment</div>
          <div className="mt-1 font-semibold text-sm">{exercise.equipment}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Target Volume</div>
          <div className="mt-1 font-semibold text-sm tabular-nums">
            {exercise.defaultSets} × {exercise.defaultReps}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Rest Duration</div>
          <div className="mt-1 font-semibold text-sm tabular-nums">
            {exercise.defaultRestSeconds}s
          </div>
        </div>
      </div>

      {/* Target Muscles & Instructions */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
          <h2 className="font-semibold text-base flex items-center gap-2">
            <Dumbbell className="w-4 h-4 text-[#1769FF]" />
            <span>Step-by-Step Instructions</span>
          </h2>
          <ol className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
            {exercise.instructions.map((step, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="font-mono-num text-xs font-bold text-[#1769FF] pt-0.5">
                  0{i + 1}.
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            Target Muscles: {exercise.targetMuscles.join(' · ')}
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
            <h2 className="font-semibold text-base text-[#101828] dark:text-white">
              Common Mistakes
            </h2>
            <ul className="mt-2.5 space-y-2 text-sm text-slate-600 dark:text-slate-300 list-disc pl-5">
              {exercise.commonMistakes.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
            <h2 className="font-semibold text-base text-[#101828] dark:text-white">
              Safety Instructions
            </h2>
            <ul className="mt-2.5 space-y-2 text-sm text-slate-600 dark:text-slate-300 list-disc pl-5">
              {exercise.safetyInstructions.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Logged Exercise History */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-base">Your Logged Records</h2>
          <Clock className="w-4 h-4 text-slate-400" />
        </div>
        {history.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            No completed records for this exercise yet. Complete a workout containing it to log progress.
          </p>
        ) : (
          <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
            {history.slice(0, 6).map((rec) => (
              <div key={rec.id} className="py-2.5 flex items-center justify-between text-sm">
                <span className="text-slate-600 dark:text-slate-300">
                  {new Date(rec.date).toLocaleDateString()}
                </span>
                <span className="font-mono-num font-semibold text-[#101828] dark:text-white">
                  {rec.setsCompleted} sets × {rec.repsCompleted}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
