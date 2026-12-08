import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Flame,
  Search,
  TrendingUp,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFitness } from '../context/FitnessContext';
import { EXERCISES, getExerciseById } from '../data/exercises';
import { computeHistoricalExerciseCalories } from '../utils/calorieEngine';
import { formatEnergy, formatWeight, weightFromKg } from '../utils/fitnessMath';
import { analyzeExerciseProgression, parseRepString } from '../utils/progressionEngine';

export const ExerciseProgressScreen: React.FC<{ initialExerciseId?: string }> = ({
  initialExerciseId,
}) => {
  const {
    profile,
    settings,
    exerciseRecords,
    sleepRecoveryLogs,
    navigateTab,
    setScreen,
  } = useFitness();

  const [query, setQuery] = useState('');
  const [onlyLogged, setOnlyLogged] = useState(true);

  const loggedExerciseIds = useMemo(() => {
    const ids = new Set<string>();
    exerciseRecords.forEach((r) => {
      if (r.status !== 'skipped' && r.setsCompleted > 0) ids.add(r.exerciseId);
    });
    return ids;
  }, [exerciseRecords]);

  const [selectedId, setSelectedId] = useState<string>(() => {
    if (initialExerciseId) return initialExerciseId;
    const firstLogged = exerciseRecords.find((r) => r.status !== 'skipped' && r.setsCompleted > 0);
    return firstLogged?.exerciseId || 'chest-bench-press';
  });

  const exerciseList = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EXERCISES.filter((ex) => {
      if (onlyLogged && loggedExerciseIds.size > 0 && !loggedExerciseIds.has(ex.id)) {
        return false;
      }
      if (!q) return true;
      return (
        ex.name.toLowerCase().includes(q) ||
        ex.majorGroup.toLowerCase().includes(q) ||
        ex.primaryMuscle.toLowerCase().includes(q)
      );
    }).slice(0, 60);
  }, [query, onlyLogged, loggedExerciseIds]);

  const selectedExercise = getExerciseById(selectedId) || EXERCISES[0];
  const weightKg = profile?.weightKg || 72;

  const history = useMemo(() => {
    return exerciseRecords
      .filter((r) => r.exerciseId === selectedExercise.id && r.status !== 'skipped' && r.setsCompleted > 0)
      .sort((a, b) => (a.date > b.date ? 1 : -1));
  }, [exerciseRecords, selectedExercise.id]);

  const latest = history[history.length - 1];
  const previous = history.length >= 2 ? history[history.length - 2] : undefined;

  const progression = useMemo(() => {
    if (!latest) return null;
    return analyzeExerciseProgression(
      selectedExercise.id,
      latest,
      exerciseRecords,
      sleepRecoveryLogs
    );
  }, [selectedExercise.id, latest, exerciseRecords, sleepRecoveryLogs]);

  const chartData = useMemo(() => {
    return history.map((r) => {
      const repsNum = parseRepString(r.repsCompleted).numeric;
      const kcal = computeHistoricalExerciseCalories(r, weightKg);
      return {
        date: new Date(r.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        weight: r.weightKg ? weightFromKg(r.weightKg, settings.weightUnit) : 0,
        reps: repsNum,
        calories: kcal,
      };
    });
  }, [history, settings.weightUnit, weightKg]);

  const bestPr = useMemo(() => {
    if (history.length === 0) return null;
    const maxWeight = Math.max(...history.map((h) => h.weightKg || 0));
    if (maxWeight > 0) {
      const bestAtMax = history
        .filter((h) => (h.weightKg || 0) === maxWeight)
        .sort((a, b) => parseRepString(b.repsCompleted).numeric - parseRepString(a.repsCompleted).numeric)[0];
      return `${formatWeight(maxWeight, settings.weightUnit)} × ${bestAtMax.repsCompleted}`;
    }
    const maxReps = Math.max(...history.map((h) => parseRepString(h.repsCompleted).numeric));
    return `${maxReps} reps/sec`;
  }, [history, settings.weightUnit]);

  const improvementPct = useMemo(() => {
    if (history.length < 2) return null;
    const first = history[0];
    const last = history[history.length - 1];
    const firstScore = (first.weightKg || 1) * Math.max(1, parseRepString(first.repsCompleted).numeric);
    const lastScore = (last.weightKg || 1) * Math.max(1, parseRepString(last.repsCompleted).numeric);
    if (firstScore <= 0) return null;
    return Math.round(((lastScore - firstScore) / firstScore) * 100);
  }, [history]);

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
            <p className="text-xs font-semibold text-[#1769FF]">Exercise-by-Exercise Analytics</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101828] dark:text-white">
              Exercise Progress
            </h1>
          </div>
        </div>
      </div>

      {/* Selector & Search */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search exercise name or muscle group..."
              className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
            />
          </div>
          <button
            type="button"
            onClick={() => setOnlyLogged((prev) => !prev)}
            className={`min-h-[44px] px-4 rounded-xl border text-xs font-semibold whitespace-nowrap ${
              onlyLogged
                ? 'bg-[#1769FF] text-white border-[#1769FF]'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            {onlyLogged ? `Logged (${loggedExerciseIds.size})` : `All (${EXERCISES.length})`}
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {exerciseList.map((ex) => {
            const active = ex.id === selectedExercise.id;
            return (
              <button
                key={ex.id}
                type="button"
                onClick={() => setSelectedId(ex.id)}
                className={`min-h-[38px] px-3 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 transition ${
                  active
                    ? 'bg-[#101828] dark:bg-white text-white dark:text-[#101828] border-transparent'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {ex.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Exercise Metrics */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#1769FF]">
              {selectedExercise.majorGroup} · {selectedExercise.primaryMuscle}
            </p>
            <h2 className="font-display text-2xl font-bold text-[#101828] dark:text-white mt-0.5">
              {selectedExercise.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={() =>
              setScreen({
                type: 'exercise_detail',
                exerciseId: selectedExercise.id,
                fromScreen: { type: 'exercise_progress', initialExerciseId: selectedExercise.id },
              })
            }
            className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#1769FF]"
          >
            View Form & Animation
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
            <div className="text-xs text-slate-500">Previous Session</div>
            <div className="mt-1 font-mono-num font-bold text-base">
              {previous
                ? `${previous.weightKg ? formatWeight(previous.weightKg, settings.weightUnit) : 'BW'} × ${previous.repsCompleted}`
                : '—'}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {previous ? `${previous.setsCompleted} sets` : 'Baseline'}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
            <div className="text-xs text-slate-500">Latest Session</div>
            <div className="mt-1 font-mono-num font-bold text-base text-[#1769FF]">
              {latest
                ? `${latest.weightKg ? formatWeight(latest.weightKg, settings.weightUnit) : 'BW'} × ${latest.repsCompleted}`
                : 'Not logged yet'}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {latest
                ? `${latest.setsCompleted} sets · Est. ${formatEnergy(
                    computeHistoricalExerciseCalories(latest, weightKg),
                    settings.energyUnit
                  )}`
                : 'Complete a set to track'}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Personal Record</span>
              <Award className="w-3.5 h-3.5 text-[#F97316]" />
            </div>
            <div className="mt-1 font-mono-num font-bold text-base">{bestPr || '—'}</div>
            <div className="text-[11px] text-[#16A34A] mt-0.5 tabular-nums">
              {improvementPct !== null
                ? `${improvementPct >= 0 ? '+' : ''}${improvementPct}% since first log`
                : `${history.length} total sessions`}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Total Est. Burn</span>
              <Flame className="w-3.5 h-3.5 text-[#F97316]" />
            </div>
            <div className="mt-1 font-mono-num font-bold text-base">
              {formatEnergy(
                history.reduce(
                  (sum, rec) => sum + computeHistoricalExerciseCalories(rec, weightKg),
                  0
                ),
                settings.energyUnit
              )}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">Active work only</div>
          </div>
        </div>

        {/* Next-Session Progressive Overload Recommendation */}
        {progression && (
          <div className="rounded-2xl bg-[#1769FF]/10 border border-[#1769FF]/20 p-4 flex items-start gap-3">
            <TrendingUp className="w-5 h-5 text-[#1769FF] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="text-xs font-semibold text-[#1769FF]">
                Next-Session Recommendation · {progression.improvementText}
              </div>
              <p className="text-sm text-[#101828] dark:text-slate-100">
                {progression.recommendationText}
              </p>
            </div>
          </div>
        )}

        {/* Progression Charts */}
        {chartData.length > 0 ? (
          <div className="grid lg:grid-cols-2 gap-4">
            <div className="h-56">
              <p className="text-xs font-medium text-slate-500 mb-2">
                {chartData.some((c) => c.weight > 0)
                  ? `Load Progression (${settings.weightUnit})`
                  : 'Reps / Duration Progression'}
              </p>
              <ResponsiveContainer width="100%" height="90%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey={chartData.some((c) => c.weight > 0) ? 'weight' : 'reps'}
                    stroke="#1769FF"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="h-56">
              <p className="text-xs font-medium text-slate-500 mb-2">
                Estimated Calories per Session ({settings.energyUnit})
              </p>
              <ResponsiveContainer width="100%" height="90%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="calories"
                    stroke="#F97316"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 p-6 text-center text-sm text-slate-500">
            No sessions recorded for {selectedExercise.name} yet. Complete sets during a workout to
            chart strength, reps, and estimated calories over time.
          </div>
        )}

        {/* Session Log Table */}
        {history.length > 0 && (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {[...history].reverse().map((rec) => {
              const kcal = computeHistoricalExerciseCalories(rec, weightKg);
              const activeSec = rec.activeDurationSeconds || rec.durationSeconds;
              return (
                <div
                  key={rec.id}
                  className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="font-semibold text-[#101828] dark:text-white">
                      {new Date(rec.date).toLocaleDateString()} ·{' '}
                      {new Date(rec.date).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                    <div className="text-slate-500 mt-0.5">
                      {rec.setsCompleted} sets × {rec.repsCompleted}
                      {rec.weightKg ? ` · ${formatWeight(rec.weightKg, settings.weightUnit)}` : ''}
                      {activeSec ? ` · ${Math.round(activeSec / 60 * 10) / 10}m active` : ''}
                      {rec.goodForm === false ? ' · Form check needed' : ''}
                    </div>
                  </div>
                  <div className="font-mono-num font-bold text-[#F97316]">
                    Est. {formatEnergy(kcal, settings.energyUnit)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
