import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  ChevronDown,
  ChevronUp,
  Clock,
  Flame,
  Search,
} from 'lucide-react';
import { useFitness } from '../context/FitnessContext';
import { resolveLogCalories } from '../utils/calorieEngine';
import { formatEnergy, formatWeight } from '../utils/fitnessMath';

function formatSessionDuration(seconds: number): string {
  const mins = Math.max(1, Math.round(seconds / 60));
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export const WorkoutHistoryScreen: React.FC = () => {
  const { profile, settings, completedWorkouts, navigateTab, setScreen } = useFitness();
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const weightKg = profile?.weightKg || 72;

  const sorted = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...completedWorkouts]
      .sort((a, b) => (a.date < b.date ? 1 : -1))
      .filter((w) => {
        if (!q) return true;
        return (
          w.title.toLowerCase().includes(q) ||
          w.dayOfWeek.toLowerCase().includes(q) ||
          w.exercises.some((e) => e.exerciseName.toLowerCase().includes(q))
        );
      });
  }, [completedWorkouts, query]);

  const totals = useMemo(() => {
    let totalSeconds = 0;
    let totalExercises = 0;
    let totalCalories = 0;
    for (const w of completedWorkouts) {
      totalSeconds += w.durationSeconds;
      const completedEx = w.exercises.filter((e) => !e.skipped && e.completedSets > 0);
      totalExercises += completedEx.length;
      const exSum = completedEx.reduce(
        (sum, ex) => sum + resolveLogCalories(ex, weightKg).estimatedCalories,
        0
      );
      totalCalories += exSum > 0 ? exSum : w.caloriesBurned;
    }
    return {
      sessions: completedWorkouts.length,
      hours: (totalSeconds / 3600).toFixed(1),
      exercises: totalExercises,
      calories: totalCalories,
    };
  }, [completedWorkouts, weightKg]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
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
            <p className="text-xs font-semibold text-[#1769FF]">Complete Local Archive</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101828] dark:text-white">
              Workout History
            </h1>
          </div>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
          <div className="text-xs text-slate-500">Total Sessions</div>
          <div className="mt-1 font-mono-num text-2xl font-bold">{totals.sessions}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
          <div className="text-xs text-slate-500">Total Hours</div>
          <div className="mt-1 font-mono-num text-2xl font-bold">{totals.hours}h</div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
          <div className="text-xs text-slate-500">Exercises Completed</div>
          <div className="mt-1 font-mono-num text-2xl font-bold">{totals.exercises}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
          <div className="text-xs text-slate-500">Total Est. Burn</div>
          <div className="mt-1 font-mono-num text-2xl font-bold text-[#F97316]">
            {formatEnergy(totals.calories, settings.energyUnit)}
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by workout title, weekday, or exercise..."
          className="w-full min-h-[46px] pl-10 pr-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm"
        />
      </div>

      {/* Sessions List */}
      {sorted.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 text-center space-y-3">
          <Calendar className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm font-semibold text-[#101828] dark:text-white">
            No workout sessions found
          </p>
          <p className="text-xs text-slate-500">
            Start and complete a daily workout to build your training archive.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map((w) => {
            const isOpen = expandedId === w.id;
            const completedExercises = w.exercises.filter((e) => !e.skipped && e.completedSets > 0);
            const sessionKcal = completedExercises.reduce(
              (sum, ex) => sum + resolveLogCalories(ex, weightKg).estimatedCalories,
              0
            );
            const displayKcal = sessionKcal > 0 ? sessionKcal : w.caloriesBurned;

            return (
              <div
                key={w.id}
                className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : w.id)}
                  className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-[#1769FF]">{w.dayOfWeek}</span>
                      <span>·</span>
                      <span>{new Date(w.date).toLocaleDateString()}</span>
                      <span>·</span>
                      <span className="tabular-nums">{w.completionPercentage}% complete</span>
                    </div>
                    <h2 className="mt-1 font-semibold text-base text-[#101828] dark:text-white truncate">
                      {w.title}
                    </h2>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500 tabular-nums">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {formatSessionDuration(w.durationSeconds)}
                      </span>
                      <span className="flex items-center gap-1 text-[#F97316] font-semibold">
                        <Flame className="w-3.5 h-3.5" />
                        Est. {formatEnergy(displayKcal, settings.energyUnit)}
                      </span>
                      <span>{completedExercises.length} exercises</span>
                    </div>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-5 h-5 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-4 sm:px-5 pb-4 pt-2 border-t border-slate-100 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
                    {w.exercises.map((ex, idx) => {
                      const calc = resolveLogCalories(ex, weightKg);
                      return (
                        <div
                          key={`${w.id}-${ex.exerciseId}-${idx}`}
                          className="py-2.5 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() =>
                                setScreen({
                                  type: 'exercise_progress',
                                  initialExerciseId: ex.exerciseId,
                                })
                              }
                              className="font-semibold text-[#101828] dark:text-white hover:text-[#1769FF] text-left"
                            >
                              {ex.exerciseName}
                            </button>
                            <div className="text-slate-500 mt-0.5 tabular-nums">
                              {ex.skipped
                                ? 'Skipped'
                                : `${ex.completedSets}/${ex.targetSets} sets × ${ex.reps}${
                                    ex.weightKg
                                      ? ` · ${formatWeight(ex.weightKg, settings.weightUnit)}`
                                      : ''
                                  }${
                                    calc.activeDurationSeconds > 0
                                      ? ` · ${Math.round(calc.activeDurationSeconds)}s active`
                                      : ''
                                  }`}
                            </div>
                          </div>
                          {!ex.skipped && (
                            <div className="font-mono-num font-bold text-[#F97316] shrink-0">
                              Est. {formatEnergy(calc.estimatedCalories, settings.energyUnit)}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
