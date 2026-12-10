import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowLeftRight,
  Award,
  BarChart3,
  Camera,
  Check,
  ChevronRight,
  Clock,
  Flame,
  Footprints,
  History,
  Info,
  Moon,
  Plus,
  Ruler,
  Scale,
  Trash2,
  TrendingUp,
  Trophy,
  Utensils,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFitness } from '../context/FitnessContext';
import { DAYS_OF_WEEK } from '../data/programs';
import { BodyMeasurementUnit, HeightUnit, WeightUnit } from '../types/fitness';
import {
  calculateBMI,
  calculateWorkoutStreak,
  cmToFeetInches,
  feetInchesToCm,
  formatHeight,
  formatLength,
  formatWeight,
  getSortedWeightHistory,
  heightFromCm,
  lengthFromCm,
  lengthToCm,
  toLocalDateKey,
  weightFromKg,
  weightToKg,
} from '../utils/fitnessMath';
import { buildCalorieAnalyticsReport } from '../utils/calorieEngine';
import {
  analyzeExerciseProgression,
  analyzeMuscleRecovery,
  calculateBodyFatUSNavy,
  computeTotalRepsFromWorkouts,
  getPersonalRecords,
} from '../utils/progressionEngine';

function heightToCm(value: number, unit: HeightUnit): number {
  if (unit === 'm') return value * 100;
  if (unit === 'in') return value * 2.54;
  if (unit === 'ft_in') return value * 30.48;
  return value;
}

function formatTotalHoursMinutes(totalSeconds: number): string {
  const totalMins = Math.round(totalSeconds / 60);
  if (totalMins < 60) return `${totalMins}m`;
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
}

export const ProgressDashboardScreen: React.FC = () => {
  const {
    profile,
    settings,
    schedules,
    completedWorkouts,
    cardioRecords,
    exerciseRecords,
    machineLogs,
    weightHistory,
    dailySteps,
    nutritionLogs,
    sleepRecoveryLogs,
    milestones,
    progressPhotos,
    setScreen,
  } = useFitness();

  const [chartPeriod, setChartPeriod] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('weekly');

  const { bmi, category } = calculateBMI(
    profile?.weightKg || 0,
    profile?.heightCm || 0
  );

  const streak = useMemo(() => calculateWorkoutStreak(completedWorkouts), [completedWorkouts]);
  const { totalSets, totalReps } = useMemo(
    () => computeTotalRepsFromWorkouts(completedWorkouts),
    [completedWorkouts]
  );
  const totalExercisesCompleted = useMemo(
    () =>
      completedWorkouts.reduce(
        (sum, w) => sum + w.exercises.filter((e) => !e.skipped && e.completedSets > 0).length,
        0
      ),
    [completedWorkouts]
  );
  const totalTrainingSeconds = useMemo(
    () => completedWorkouts.reduce((sum, w) => sum + w.durationSeconds, 0),
    [completedWorkouts]
  );

  const yearlyCalorieReport = useMemo(
    () =>
      buildCalorieAnalyticsReport({
        range: 'yearly',
        completedWorkouts,
        cardioRecords,
        dailySteps,
        weightKg: profile?.weightKg || 72,
        dailyTargetKcal: settings.dailyBurnTargetKcal || 350,
      }),
    [completedWorkouts, cardioRecords, dailySteps, profile?.weightKg, settings.dailyBurnTargetKcal]
  );

  const activeScheduleDays = useMemo(
    () => schedules.filter((s) => !s.isRecoveryDay && s.exercises.length > 0).length || 6,
    [schedules]
  );

  const completionMetrics = useMemo(() => {
    const now = new Date();
    const day = now.getDay();
    const diffToMonday = day === 0 ? 6 : day - 1;
    const monday = new Date(now);
    monday.setHours(0, 0, 0, 0);
    monday.setDate(now.getDate() - diffToMonday);

    const monthCutoff = new Date(now);
    monthCutoff.setDate(now.getDate() - 28);
    monthCutoff.setHours(0, 0, 0, 0);

    const weekWorkouts = completedWorkouts.filter((w) => new Date(w.date) >= monday);
    const monthWorkouts = completedWorkouts.filter((w) => new Date(w.date) >= monthCutoff);

    const weekUniqueDays = new Set(weekWorkouts.map((w) => toLocalDateKey(w.date))).size;
    const monthUniqueDays = new Set(monthWorkouts.map((w) => toLocalDateKey(w.date))).size;

    const weeklyPct = Math.min(100, Math.round((weekUniqueDays / Math.max(1, activeScheduleDays)) * 100));
    const monthlyPct = Math.min(
      100,
      Math.round((monthUniqueDays / Math.max(1, activeScheduleDays * 4)) * 100)
    );

    return {
      weekWorkoutsCount: weekWorkouts.length,
      monthWorkoutsCount: monthWorkouts.length,
      weeklyPct,
      monthlyPct,
    };
  }, [completedWorkouts, activeScheduleDays]);

  // Daily (last 7 days), Weekly (Mon..Sun), Monthly (4 rolling weeks), Yearly (12 months)
  const periodChartData = useMemo(() => {
    const now = new Date();
    if (chartPeriod === 'daily') {
      return Array.from({ length: 7 }, (_, i) => {
        const dt = new Date(now);
        dt.setDate(now.getDate() - (6 - i));
        const key = toLocalDateKey(dt);
        const slice = completedWorkouts.filter((w) => toLocalDateKey(w.date) === key);
        const cardioSlice = cardioRecords.filter((c) => toLocalDateKey(c.date) === key);
        return {
          label: dt.toLocaleDateString(undefined, { weekday: 'short' }),
          sessions: slice.length + cardioSlice.length,
          sets: slice.reduce((sum, w) => sum + w.exercises.reduce((s, e) => s + e.completedSets, 0), 0),
          calories:
            slice.reduce((sum, w) => sum + w.caloriesBurned, 0) +
            cardioSlice.reduce((sum, c) => sum + c.caloriesBurned, 0),
        };
      });
    }

    if (chartPeriod === 'weekly') {
      const day = now.getDay();
      const diffToMonday = day === 0 ? 6 : day - 1;
      const monday = new Date(now);
      monday.setHours(0, 0, 0, 0);
      monday.setDate(now.getDate() - diffToMonday);

      const thisWeek = completedWorkouts.filter((w) => new Date(w.date) >= monday);
      const source = thisWeek.length > 0 ? thisWeek : completedWorkouts;

      const byDay: Record<string, { sessions: number; sets: number; calories: number }> = {};
      DAYS_OF_WEEK.forEach((d) => {
        byDay[d] = { sessions: 0, sets: 0, calories: 0 };
      });
      source.forEach((w) => {
        const slot = byDay[w.dayOfWeek];
        if (!slot) return;
        slot.sessions += 1;
        slot.sets += w.exercises.reduce((s, e) => s + e.completedSets, 0);
        slot.calories += w.caloriesBurned;
      });
      return DAYS_OF_WEEK.map((d) => ({
        label: d.slice(0, 3),
        sessions: byDay[d].sessions,
        sets: byDay[d].sets,
        calories: byDay[d].calories,
      }));
    }

    if (chartPeriod === 'monthly') {
      return [3, 2, 1, 0].map((weeksAgo) => {
        const end = new Date(now);
        end.setHours(23, 59, 59, 999);
        end.setDate(now.getDate() - weeksAgo * 7);
        const start = new Date(end);
        start.setDate(end.getDate() - 6);
        start.setHours(0, 0, 0, 0);

        const slice = completedWorkouts.filter((w) => {
          const dt = new Date(w.date);
          return dt >= start && dt <= end;
        });

        return {
          label: weeksAgo === 0 ? 'This Wk' : `Wk -${weeksAgo}`,
          sessions: slice.length,
          sets: slice.reduce(
            (sum, w) => sum + w.exercises.reduce((s, e) => s + e.completedSets, 0),
            0
          ),
          calories: slice.reduce((sum, w) => sum + w.caloriesBurned, 0),
        };
      });
    }

    // Yearly: Jan..Dec of current year
    const yr = now.getFullYear();
    return Array.from({ length: 12 }, (_, m) => {
      const label = new Date(yr, m, 1).toLocaleDateString(undefined, { month: 'short' });
      const slice = completedWorkouts.filter((w) => {
        const dt = new Date(w.date);
        return dt.getFullYear() === yr && dt.getMonth() === m;
      });
      const cardioSlice = cardioRecords.filter((c) => {
        const dt = new Date(c.date);
        return dt.getFullYear() === yr && dt.getMonth() === m;
      });
      return {
        label,
        sessions: slice.length + cardioSlice.length,
        sets: slice.reduce(
          (sum, w) => sum + w.exercises.reduce((s, e) => s + e.completedSets, 0),
          0
        ),
        calories:
          slice.reduce((sum, w) => sum + w.caloriesBurned, 0) +
          cardioSlice.reduce((sum, c) => sum + c.caloriesBurned, 0),
      };
    });
  }, [completedWorkouts, cardioRecords, chartPeriod]);

  // Personal records & latest strength progression feedback
  const personalRecords = useMemo(
    () => getPersonalRecords(exerciseRecords, machineLogs).slice(0, 6),
    [exerciseRecords, machineLogs]
  );

  const recentImprovements = useMemo(() => {
    const seen = new Set<string>();
    const items = [];
    const descending = [...exerciseRecords]
      .filter((r) => r.status !== 'skipped' && r.setsCompleted > 0)
      .sort((a, b) => (a.date < b.date ? 1 : -1));

    for (const r of descending) {
      if (seen.has(r.exerciseId)) continue;
      seen.add(r.exerciseId);
      const fb = analyzeExerciseProgression(r.exerciseId, r, exerciseRecords, sleepRecoveryLogs);
      if (fb.deltaType !== 'baseline') {
        items.push(fb);
      }
      if (items.length >= 4) break;
    }
    return items;
  }, [exerciseRecords, sleepRecoveryLogs]);

  const recoverySummary = useMemo(
    () => analyzeMuscleRecovery(completedWorkouts, sleepRecoveryLogs),
    [completedWorkouts, sleepRecoveryLogs]
  );

  const todayKey = toLocalDateKey(new Date());
  const todaySteps = dailySteps.find((s) => s.dateKey === todayKey)?.totalSteps || 0;
  const todayIntakeKcal = nutritionLogs
    .filter((l) => l.dateKey === todayKey)
    .reduce((sum, l) => sum + l.calories, 0);

  const unlockedCount = milestones.filter((m) => m.unlocked).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Analytics, Strength & Body Metrics
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#101828] dark:text-white">
            Progress Tracker
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setScreen({ type: 'unit_converter' })}
          className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold flex items-center gap-1.5 text-[#101828] dark:text-white hover:border-[#1769FF] transition shrink-0"
        >
          <ArrowLeftRight className="w-4 h-4 text-[#1769FF]" />
          <span>Unit Converter</span>
        </button>
      </div>

      {/* Deep-Dive Analytics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => setScreen({ type: 'calorie_analytics' })}
          className="text-left bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-2 hover:border-[#1769FF] transition"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F97316]">
              <Flame className="w-4 h-4 shrink-0" />
              <span>Calorie Analytics</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
              ~{yearlyCalorieReport.combinedTotalCalories.toLocaleString()} est. kcal YTD
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => setScreen({ type: 'exercise_progress' })}
          className="text-left bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-2 hover:border-[#1769FF] transition"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1769FF]">
              <BarChart3 className="w-4 h-4 shrink-0" />
              <span>Exercise Progress</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
              {totalExercisesCompleted} logged exercises · PR trends
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => setScreen({ type: 'workout_history' })}
          className="text-left bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-2 hover:border-[#1769FF] transition"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#16A34A]">
              <History className="w-4 h-4 shrink-0" />
              <span>Workout History</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
              {completedWorkouts.length} sessions · Past logs
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
        </button>
      </div>

      {/* Training Analytics KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Total Workouts</span>
            <Flame className="w-4 h-4 text-[#F97316]" />
          </div>
          <div className="mt-2 font-mono-num text-2xl font-bold text-[#101828] dark:text-white">
            {completedWorkouts.length}
          </div>
          <div className="mt-1 text-xs text-slate-500 tabular-nums">
            {streak}d streak · {totalExercisesCompleted} exercises
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Training Time</span>
            <Clock className="w-4 h-4 text-[#1769FF]" />
          </div>
          <div className="mt-2 font-mono-num text-2xl font-bold text-[#101828] dark:text-white">
            {formatTotalHoursMinutes(totalTrainingSeconds)}
          </div>
          <div className="mt-1 text-xs text-slate-500 tabular-nums">
            {completionMetrics.weeklyPct}% wk · {completionMetrics.monthlyPct}% mo
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Strength vs Cardio Burn</span>
            <TrendingUp className="w-4 h-4 text-[#16A34A]" />
          </div>
          <div className="mt-2 font-mono-num text-xl font-bold text-[#101828] dark:text-white">
            {yearlyCalorieReport.strengthCalories + yearlyCalorieReport.calisthenicsCalories} / {yearlyCalorieReport.cardioCalories}
          </div>
          <div className="mt-1 text-xs text-[#16A34A] font-medium tabular-nums">
            Est. kcal · {totalSets} sets · {totalReps.toLocaleString()} reps
          </div>
        </div>

        <button
          type="button"
          onClick={() => setScreen({ type: 'weight_tracker' })}
          className="text-left bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 hover:border-[#1769FF] transition"
        >
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Body Weight & BMI</span>
            <Scale className="w-4 h-4 text-[#1769FF]" />
          </div>
          <div className="mt-2 font-mono-num text-2xl font-bold">
            {profile ? formatWeight(profile.weightKg, settings.weightUnit) : '—'}
          </div>
          <div className="mt-1 text-xs text-[#1769FF] font-medium tabular-nums">
            BMI {bmi || '—'} · {weightHistory.length} logs
          </div>
        </button>
      </div>

      {/* Interactive Daily, Weekly, Monthly & Yearly Analytics Charts */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-base text-[#101828] dark:text-white">
              {chartPeriod === 'daily'
                ? 'Daily Activity (Last 7 Days)'
                : chartPeriod === 'weekly'
                ? 'Weekly Frequency & Volume'
                : chartPeriod === 'monthly'
                ? 'Monthly Training Progression (4 Weeks)'
                : 'Yearly Performance Overview (12 Months)'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {chartPeriod === 'daily'
                ? 'Day-by-day sessions, sets, and estimated calorie burn'
                : chartPeriod === 'weekly'
                ? `${completionMetrics.weekWorkoutsCount} workouts this week (${completionMetrics.weeklyPct}% of schedule)`
                : chartPeriod === 'monthly'
                ? `${completionMetrics.monthWorkoutsCount} workouts in last 28 days (${completionMetrics.monthlyPct}% adherence)`
                : `${new Date().getFullYear()} annual sessions, set volume & estimated calorie burn`}
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            {(['daily', 'weekly', 'monthly', 'yearly'] as const).map((period) => (
              <button
                key={period}
                type="button"
                onClick={() => setChartPeriod(period)}
                className={`min-h-[36px] px-2.5 sm:px-3 rounded-lg text-xs font-semibold capitalize transition ${
                  chartPeriod === period
                    ? 'bg-white dark:bg-slate-900 text-[#1769FF] shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {period}
              </button>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-4">
          <div className="h-56">
            <p className="text-xs font-medium text-slate-500 mb-2">Completed Sessions</p>
            <ResponsiveContainer width="100%" height="90%">
              <BarChart data={periodChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="sessions" fill="#1769FF" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="h-56">
            <p className="text-xs font-medium text-slate-500 mb-2">Total Sets Volume</p>
            <ResponsiveContainer width="100%" height="90%">
              <LineChart data={periodChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="sets"
                  stroke="#16A34A"
                  strokeWidth={3}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="h-56">
            <p className="text-xs font-medium text-slate-500 mb-2">Est. Calories Burned (kcal)</p>
            <ResponsiveContainer width="100%" height="90%">
              <BarChart data={periodChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="calories" fill="#F97316" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Personal Records & Strength Improvements */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-base flex items-center gap-2">
              <Trophy className="w-4 h-4 text-[#F97316]" />
              <span>Personal Strength Records</span>
            </h2>
            <span className="text-xs text-slate-500">{personalRecords.length} PRs</span>
          </div>
          {personalRecords.length === 0 ? (
            <p className="text-sm text-slate-500">
              Complete strength exercises to automatically track your personal best loads and reps.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {personalRecords.map((pr) => (
                <div key={pr.exerciseId} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                  <div>
                    <div className="font-medium text-[#101828] dark:text-white">{pr.exerciseName}</div>
                    <div className="text-xs text-slate-500">
                      {pr.majorGroup} · {new Date(pr.date).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="font-mono-num font-bold text-[#1769FF]">{pr.bestLabel}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#16A34A]" />
              <span>Recent Strength Improvements</span>
            </h2>
            <span className="text-xs text-slate-500">Session deltas</span>
          </div>
          {recentImprovements.length === 0 ? (
            <p className="text-sm text-slate-500">
              Log the same exercise across two sessions to see automatic weight and repetition gains.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentImprovements.map((imp) => (
                <div key={imp.exerciseId} className="py-2.5 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-medium text-[#101828] dark:text-white">{imp.exerciseName}</span>
                    <span
                      className={`text-xs font-semibold tabular-nums ${
                        imp.deltaType === 'decline'
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-[#16A34A]'
                      }`}
                    >
                      {imp.improvementText}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500">{imp.recommendationText}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Muscle-Group Training History */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="font-semibold text-base">Muscle-Group Training History (7 Days)</h2>
            <p className="text-xs text-slate-500">
              Weekly sets & session frequency by muscle group
            </p>
          </div>
          <button
            type="button"
            onClick={() => setScreen({ type: 'muscle_coverage' })}
            className="min-h-[36px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#1769FF]"
          >
            Body Map
          </button>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {recoverySummary.groupReports.map((g) => (
            <div
              key={g.group}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 flex items-center justify-between gap-2"
            >
              <div>
                <div className="font-semibold text-sm text-[#101828] dark:text-white">{g.group}</div>
                <div className="text-xs text-slate-500 tabular-nums mt-0.5">
                  {g.sessionsLast7d} sessions · {g.setsLast7d} sets
                </div>
              </div>
              <span
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg ${
                  g.status === 'high_frequency'
                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                    : g.status === 'optimal'
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {g.status === 'high_frequency'
                  ? 'High Freq'
                  : g.status === 'optimal'
                  ? 'Trained'
                  : 'Fresh'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Explicit BMI Screening Notice */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-start gap-3">
        <Info className="w-4 h-4 text-[#1769FF] shrink-0 mt-0.5" />
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          BMI ({bmi || '—'} · {category}) is only a general screening measure based on height and weight, not a
          direct measurement of body fat or muscle mass. Pair it with waist measurements, body fat estimates,
          strength progression, and recovery metrics.
        </p>
      </div>

      {/* Complete Health, Nutrition, Recovery & Assessment Hub Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {[
          {
            title: 'Calorie & Nutrition Tracker',
            sub: `${todayIntakeKcal} kcal logged today · Macros & meals`,
            icon: <Utensils className="w-4 h-4 text-[#16A34A]" />,
            screen: { type: 'nutrition_tracker' } as const,
          },
          {
            title: 'Pedometer & Step Counter',
            sub: `${todaySteps.toLocaleString()} steps today · 7-day history`,
            icon: <Footprints className="w-4 h-4 text-[#1769FF]" />,
            screen: { type: 'pedometer' } as const,
          },
          {
            title: 'Weekly Fitness Tests',
            sub: 'Max push-ups, pull-ups, plank hold & 1.5 km run',
            icon: <Activity className="w-4 h-4 text-[#F97316]" />,
            screen: { type: 'fitness_tests' } as const,
          },
          {
            title: 'Sleep & Recovery Tracker',
            sub:
              recoverySummary.avgSleepHours !== null
                ? `${recoverySummary.avgSleepHours}h avg sleep · Muscle frequency`
                : 'Log sleep, soreness & recovery readiness',
            icon: <Moon className="w-4 h-4 text-[#1769FF]" />,
            screen: { type: 'recovery_tracker' } as const,
          },
          {
            title: 'Body Measurements & Body Fat',
            sub: 'Waist, chest, arms, thighs & U.S. Navy BF%',
            icon: <Ruler className="w-4 h-4 text-[#1769FF]" />,
            screen: { type: 'measurements_tracker' } as const,
          },
          {
            title: 'Weight Tracker',
            sub: 'Weekly & monthly weight trend charts',
            icon: <Scale className="w-4 h-4 text-[#1769FF]" />,
            screen: { type: 'weight_tracker' } as const,
          },
          {
            title: 'Muscle Coverage Map',
            sub: 'Front & back heatmap of trained vs neglected muscles',
            icon: <Activity className="w-4 h-4 text-[#16A34A]" />,
            screen: { type: 'muscle_coverage' } as const,
          },
          {
            title: 'Progress Photographs',
            sub: `${progressPhotos.length} local check-in photos`,
            icon: <Camera className="w-4 h-4 text-[#1769FF]" />,
            screen: { type: 'progress_photos' } as const,
          },
          {
            title: 'Milestones & Personal Goals',
            sub: `${unlockedCount}/${milestones.length} achievements unlocked`,
            icon: <Award className="w-4 h-4 text-[#16A34A]" />,
            screen: { type: 'milestones' } as const,
          },
        ].map((row) => (
          <button
            key={row.title}
            type="button"
            onClick={() => setScreen(row.screen)}
            className="min-h-[68px] bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3 text-left hover:border-[#1769FF] transition"
          >
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 mt-0.5">
                {row.icon}
              </div>
              <div>
                <div className="font-semibold text-sm text-[#101828] dark:text-white">{row.title}</div>
                <div className="text-xs text-slate-500 mt-0.5">{row.sub}</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </button>
        ))}
      </div>
    </div>
  );
};

export const WeightTrackerScreen: React.FC = () => {
  const { weightHistory, profile, settings, addWeightEntry, updateSettings, setScreen, navigateTab } =
    useFitness();
  const [range, setRange] = useState<'weekly' | 'monthly'>('weekly');
  const [weightInput, setWeightInput] = useState(() =>
    profile?.weightKg ? String(weightFromKg(profile.weightKg, settings.weightUnit)) : ''
  );
  const [error, setError] = useState('');

  const sorted = useMemo(() => getSortedWeightHistory(weightHistory), [weightHistory]);
  const latestEntry = sorted[sorted.length - 1];

  const chartData = useMemo(() => {
    const daysBack = range === 'weekly' ? 7 : 30;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - daysBack);
    const filtered = sorted.filter((w) => new Date(w.date) >= cutoff);
    const source = filtered.length > 0 ? filtered : sorted;
    return source.map((w) => ({
      date: new Date(w.date).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      }),
      weight: weightFromKg(w.weightKg, settings.weightUnit),
    }));
  }, [sorted, range, settings.weightUnit]);

  const handleUnitSwitch = async (nextUnit: WeightUnit) => {
    if (nextUnit === settings.weightUnit) return;
    const numeric = Number(weightInput);
    if (numeric > 0) {
      const canonicalKg = weightToKg(numeric, settings.weightUnit);
      setWeightInput(String(weightFromKg(canonicalKg, nextUnit)));
    } else if (profile?.weightKg) {
      setWeightInput(String(weightFromKg(profile.weightKg, nextUnit)));
    }
    setError('');
    await updateSettings({ weightUnit: nextUnit });
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(weightInput);
    if (!val || !Number.isFinite(val)) {
      setError(`Enter a valid weight in ${settings.weightUnit}.`);
      return;
    }
    const kg = weightToKg(val, settings.weightUnit);
    if (kg < 25 || kg > 350) {
      setError('Weight must be equivalent to 25–350 kg.');
      return;
    }
    setError('');
    await addWeightEntry(Number(kg.toFixed(2)));
  };

  return (
    <div className="space-y-6">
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
            <p className="text-xs font-semibold text-[#1769FF]">Weight History</p>
            <h1 className="font-display text-3xl font-bold">Weight Tracker</h1>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setScreen({ type: 'unit_converter' })}
          className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold flex items-center gap-1.5"
        >
          <ArrowLeftRight className="w-4 h-4 text-[#1769FF]" />
          <span className="hidden sm:inline">Converter</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-base">
              {range === 'weekly' ? 'Weekly Weight Chart' : 'Monthly Weight Chart'} ({settings.weightUnit})
            </h2>
            {latestEntry && (
              <p className="text-xs text-slate-500 mt-0.5">
                Latest: <span className="font-mono-num font-semibold text-[#101828] dark:text-white">{formatWeight(latestEntry.weightKg, settings.weightUnit)}</span>
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
              {(['kg', 'lbs', 'st'] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => handleUnitSwitch(u)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold ${
                    settings.weightUnit === u
                      ? 'bg-white dark:bg-slate-900 text-[#1769FF] shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setRange('weekly')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  range === 'weekly'
                    ? 'bg-white dark:bg-slate-900 text-[#1769FF] shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Weekly
              </button>
              <button
                type="button"
                onClick={() => setRange('monthly')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  range === 'monthly'
                    ? 'bg-white dark:bg-slate-900 text-[#1769FF] shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Monthly
              </button>
            </div>
          </div>
        </div>

        <div className="h-60">
          {chartData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-slate-500">
              Log your first weight entry below to visualize trends.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis domain={['auto', 'auto']} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="weight"
                  stroke="#1769FF"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 px-3.5 py-2 text-xs text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleAdd} className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <input
            type="number"
            step="0.1"
            value={weightInput}
            onChange={(e) => setWeightInput(e.target.value)}
            placeholder={`Weight (${settings.weightUnit})`}
            className="flex-1 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm tabular-nums"
          />
          <button
            type="submit"
            className="min-h-[44px] px-5 rounded-xl bg-[#1769FF] text-white text-sm font-semibold"
          >
            Log Weight
          </button>
        </form>
      </div>
    </div>
  );
};

export const MeasurementsTrackerScreen: React.FC = () => {
  const {
    bodyMeasurements,
    profile,
    settings,
    addBodyMeasurement,
    updateSettings,
    setScreen,
    navigateTab,
  } = useFitness();
  const sortedMeasurements = useMemo(
    () => [...bodyMeasurements].sort((a, b) => (a.date > b.date ? 1 : -1)),
    [bodyMeasurements]
  );
  const firstEntry = sortedMeasurements[0];
  const latest = sortedMeasurements[sortedMeasurements.length - 1];

  const baseWeightKg = latest?.weightKg ?? profile?.weightKg ?? 74;
  const baseHeightCm = latest?.heightCm ?? profile?.heightCm ?? 175;

  const [weightVal, setWeightVal] = useState(() =>
    String(weightFromKg(baseWeightKg, settings.weightUnit))
  );
  const [heightVal, setHeightVal] = useState(() =>
    String(heightFromCm(baseHeightCm, settings.heightUnit))
  );
  const [heightFeet, setHeightFeet] = useState(() =>
    String(cmToFeetInches(baseHeightCm).feet)
  );
  const [heightInches, setHeightInches] = useState(() =>
    String(cmToFeetInches(baseHeightCm).inches)
  );
  const [waistVal, setWaistVal] = useState(() =>
    latest?.waistCm ? String(lengthFromCm(latest.waistCm, settings.bodyMeasurementUnit)) : ''
  );
  const [chestVal, setChestVal] = useState(() =>
    latest?.chestCm ? String(lengthFromCm(latest.chestCm, settings.bodyMeasurementUnit)) : ''
  );
  const [armsVal, setArmsVal] = useState(() =>
    latest?.armsCm ? String(lengthFromCm(latest.armsCm, settings.bodyMeasurementUnit)) : ''
  );
  const [thighsVal, setThighsVal] = useState(() =>
    latest?.thighsCm ? String(lengthFromCm(latest.thighsCm, settings.bodyMeasurementUnit)) : ''
  );
  const [bodyFatVal, setBodyFatVal] = useState(() =>
    latest?.bodyFatPercent !== undefined ? String(latest.bodyFatPercent) : ''
  );
  const [showNavyCalc, setShowNavyCalc] = useState(false);
  const [neckVal, setNeckVal] = useState('');
  const [hipVal, setHipVal] = useState('');
  const [navyGender, setNavyGender] = useState<'male' | 'female'>(() =>
    profile?.gender?.toLowerCase().includes('fem') ? 'female' : 'male'
  );
  const [navyHint, setNavyHint] = useState('');

  const canonicalWeightKg = useMemo(() => {
    const num = Number(weightVal);
    return num > 0 ? weightToKg(num, settings.weightUnit) : 0;
  }, [weightVal, settings.weightUnit]);

  const canonicalHeightCm = useMemo(() => {
    if (settings.heightUnit === 'ft_in') {
      const f = Number(heightFeet) || 0;
      const inc = Number(heightInches) || 0;
      return f > 0 || inc > 0 ? feetInchesToCm(f, inc) : 0;
    }
    const num = Number(heightVal);
    return num > 0 ? heightToCm(num, settings.heightUnit) : 0;
  }, [heightVal, heightFeet, heightInches, settings.heightUnit]);

  const { bmi, category } = calculateBMI(canonicalWeightKg, canonicalHeightCm);

  const handleWeightUnitSwitch = async (nextUnit: WeightUnit) => {
    if (nextUnit === settings.weightUnit) return;
    const num = Number(weightVal);
    if (num > 0) {
      const kg = weightToKg(num, settings.weightUnit);
      setWeightVal(String(weightFromKg(kg, nextUnit)));
    }
    await updateSettings({ weightUnit: nextUnit });
  };

  const handleHeightUnitSwitch = async (nextUnit: HeightUnit) => {
    if (nextUnit === settings.heightUnit) return;
    const currentCm = canonicalHeightCm || baseHeightCm;
    if (nextUnit === 'ft_in') {
      const { feet, inches } = cmToFeetInches(currentCm);
      setHeightFeet(String(feet));
      setHeightInches(String(inches));
    } else {
      setHeightVal(String(heightFromCm(currentCm, nextUnit)));
    }
    await updateSettings({ heightUnit: nextUnit });
  };

  const handleBodyUnitSwitch = async (nextUnit: BodyMeasurementUnit) => {
    if (nextUnit === settings.bodyMeasurementUnit) return;
    const convertField = (raw: string) => {
      const num = Number(raw);
      if (!raw || !num) return raw;
      const cm = lengthToCm(num, settings.bodyMeasurementUnit);
      return String(lengthFromCm(cm, nextUnit));
    };
    setWaistVal((v) => convertField(v));
    setChestVal((v) => convertField(v));
    setArmsVal((v) => convertField(v));
    setThighsVal((v) => convertField(v));
    setNeckVal((v) => convertField(v));
    setHipVal((v) => convertField(v));
    await updateSettings({ bodyMeasurementUnit: nextUnit });
  };

  const handleApplyNavyEstimate = () => {
    const waistNum = Number(waistVal);
    const neckNum = Number(neckVal);
    const hipNum = Number(hipVal);
    if (!waistNum || !neckNum || canonicalHeightCm <= 0) {
      setNavyHint('Enter Waist, Neck, and Height first.');
      return;
    }
    const waistCm = lengthToCm(waistNum, settings.bodyMeasurementUnit);
    const neckCm = lengthToCm(neckNum, settings.bodyMeasurementUnit);
    const hipCm = hipNum > 0 ? lengthToCm(hipNum, settings.bodyMeasurementUnit) : undefined;
    const est = calculateBodyFatUSNavy({
      gender: navyGender,
      heightCm: canonicalHeightCm,
      waistCm,
      neckCm,
      hipCm,
    });
    if (est === null) {
      setNavyHint(
        navyGender === 'female'
          ? 'Enter valid waist, neck, and hip measurements (waist > neck).'
          : 'Waist must be greater than neck circumference.'
      );
      return;
    }
    setBodyFatVal(String(est));
    setNavyHint(`Estimated ${est}% body fat (U.S. Navy method) applied.`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalWeightKg =
      canonicalWeightKg > 0 ? Number(canonicalWeightKg.toFixed(2)) : profile?.weightKg || 70;
    const finalHeightCm =
      canonicalHeightCm > 0 ? Number(canonicalHeightCm.toFixed(1)) : profile?.heightCm || 175;

    const toCmOpt = (raw: string) => {
      const n = Number(raw);
      if (!raw || !n) return undefined;
      return Number(lengthToCm(n, settings.bodyMeasurementUnit).toFixed(1));
    };

    const bfNum = Number(bodyFatVal);
    const bodyFatPercent =
      bodyFatVal.trim() !== '' && Number.isFinite(bfNum) && bfNum >= 3 && bfNum <= 65
        ? Number(bfNum.toFixed(1))
        : undefined;

    await addBodyMeasurement({
      date: new Date().toISOString(),
      weightKg: finalWeightKg,
      heightCm: finalHeightCm,
      waistCm: toCmOpt(waistVal),
      chestCm: toCmOpt(chestVal),
      armsCm: toCmOpt(armsVal),
      thighsCm: toCmOpt(thighsVal),
      bodyFatPercent,
    });
  };

  const bodyUnit = settings.bodyMeasurementUnit;

  const comparisonDeltas = useMemo(() => {
    if (sortedMeasurements.length < 2 || !firstEntry || !latest) return null;
    const weightDelta = latest.weightKg - firstEntry.weightKg;
    const waistDelta =
      latest.waistCm !== undefined && firstEntry.waistCm !== undefined
        ? latest.waistCm - firstEntry.waistCm
        : null;
    const bfDelta =
      latest.bodyFatPercent !== undefined && firstEntry.bodyFatPercent !== undefined
        ? Number((latest.bodyFatPercent - firstEntry.bodyFatPercent).toFixed(1))
        : null;
    return { weightDelta, waistDelta, bfDelta };
  }, [sortedMeasurements, firstEntry, latest]);

  const measurementChartData = useMemo(
    () =>
      sortedMeasurements.map((m) => ({
        date: new Date(m.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        weight: weightFromKg(m.weightKg, settings.weightUnit),
        waist: m.waistCm ? lengthFromCm(m.waistCm, bodyUnit) : undefined,
        bodyFat: m.bodyFatPercent,
      })),
    [sortedMeasurements, settings.weightUnit, bodyUnit]
  );

  return (
    <div className="space-y-6">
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
            <p className="text-xs font-semibold text-[#1769FF]">Anthropometrics</p>
            <h1 className="font-display text-3xl font-bold">Body Measurements</h1>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setScreen({ type: 'unit_converter' })}
          className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold flex items-center gap-1.5"
        >
          <ArrowLeftRight className="w-4 h-4 text-[#1769FF]" />
          <span className="hidden sm:inline">Converter</span>
        </button>
      </div>

      {/* Live BMI Screening Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs text-slate-500">Calculated BMI</div>
            <div className="font-mono-num text-3xl font-bold text-[#101828] dark:text-white">
              {bmi || '—'}{' '}
              <span className="text-sm font-sans font-medium text-[#1769FF]">{category}</span>
            </div>
          </div>
          {latest?.bodyFatPercent !== undefined && (
            <div className="text-right">
              <div className="text-xs text-slate-500">Latest Body Fat</div>
              <div className="font-mono-num text-2xl font-bold text-[#16A34A]">
                {latest.bodyFatPercent}%
              </div>
            </div>
          )}
        </div>
        <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
          Important: BMI is only a screening measure based on height and total weight, not a direct
          measurement of body fat or lean muscle.
        </p>
      </div>

      {/* Baseline vs Latest Comparison */}
      {comparisonDeltas && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="text-xs font-semibold text-slate-500 mb-3">
            Baseline vs Latest Comparison ({sortedMeasurements.length} check-ins)
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <div className="text-xs text-slate-500">Weight Delta</div>
              <div className="font-mono-num text-lg font-bold text-[#101828] dark:text-white">
                {comparisonDeltas.weightDelta > 0 ? '+' : ''}
                {weightFromKg(comparisonDeltas.weightDelta, settings.weightUnit)} {settings.weightUnit}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Waist Delta</div>
              <div className="font-mono-num text-lg font-bold text-[#101828] dark:text-white">
                {comparisonDeltas.waistDelta !== null
                  ? `${comparisonDeltas.waistDelta > 0 ? '+' : ''}${lengthFromCm(
                      comparisonDeltas.waistDelta,
                      bodyUnit
                    )} ${bodyUnit}`
                  : '—'}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Body Fat Delta</div>
              <div className="font-mono-num text-lg font-bold text-[#101828] dark:text-white">
                {comparisonDeltas.bfDelta !== null
                  ? `${comparisonDeltas.bfDelta > 0 ? '+' : ''}${comparisonDeltas.bfDelta}%`
                  : '—'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Body Measurement Trend Chart */}
      {measurementChartData.length >= 2 && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5">
          <h2 className="font-semibold text-base mb-3">
            Body Weight ({settings.weightUnit}) & Waist ({bodyUnit}) Trend
          </h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={measurementChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis domain={['auto', 'auto']} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="weight"
                  name={`Weight (${settings.weightUnit})`}
                  stroke="#1769FF"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="waist"
                  name={`Waist (${bodyUnit})`}
                  stroke="#16A34A"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="bodyFat"
                  name="Body Fat (%)"
                  stroke="#F97316"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold text-base">Record Measurements</h2>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
              {(['kg', 'lbs', 'st'] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => handleWeightUnitSwitch(u)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-semibold ${
                    settings.weightUnit === u
                      ? 'bg-white dark:bg-slate-900 text-[#1769FF] shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
              {(
                [
                  { id: 'cm', label: 'cm' },
                  { id: 'ft_in', label: 'ft/in' },
                  { id: 'in', label: 'in' },
                  { id: 'm', label: 'm' },
                ] as const
              ).map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => handleHeightUnitSwitch(u.id)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-semibold ${
                    settings.heightUnit === u.id
                      ? 'bg-white dark:bg-slate-900 text-[#1769FF] shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {u.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
              {(['cm', 'in'] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => handleBodyUnitSwitch(u)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                    bodyUnit === u
                      ? 'bg-white dark:bg-slate-900 text-[#1769FF] shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Body: {u}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <label className="block">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Weight ({settings.weightUnit})
            </span>
            <input
              type="number"
              step="0.1"
              value={weightVal}
              onChange={(e) => setWeightVal(e.target.value)}
              className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm tabular-nums"
            />
          </label>

          {settings.heightUnit === 'ft_in' ? (
            <div>
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Height (ft / in)
              </span>
              <div className="mt-1 grid grid-cols-2 gap-1.5">
                <input
                  type="number"
                  aria-label="Height feet"
                  value={heightFeet}
                  onChange={(e) => setHeightFeet(e.target.value)}
                  placeholder="ft"
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 text-sm tabular-nums"
                />
                <input
                  type="number"
                  aria-label="Height inches"
                  min={0}
                  max={11}
                  value={heightInches}
                  onChange={(e) => setHeightInches(e.target.value)}
                  placeholder="in"
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 text-sm tabular-nums"
                />
              </div>
            </div>
          ) : (
            <label className="block">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Height ({settings.heightUnit})
              </span>
              <input
                type="number"
                step={settings.heightUnit === 'm' ? '0.01' : '0.1'}
                value={heightVal}
                onChange={(e) => setHeightVal(e.target.value)}
                className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm tabular-nums"
              />
            </label>
          )}

          {[
            { label: `Waist (${bodyUnit})`, val: waistVal, set: setWaistVal },
            { label: `Chest (${bodyUnit})`, val: chestVal, set: setChestVal },
            { label: `Arms (${bodyUnit})`, val: armsVal, set: setArmsVal },
            { label: `Thighs (${bodyUnit})`, val: thighsVal, set: setThighsVal },
          ].map((field) => (
            <label key={field.label} className="block">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                {field.label}
              </span>
              <input
                type="number"
                step="0.1"
                value={field.val}
                onChange={(e) => field.set(e.target.value)}
                className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm tabular-nums"
              />
            </label>
          ))}

          <label className="block">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Body Fat (%)
            </span>
            <input
              type="number"
              step="0.1"
              min="3"
              max="65"
              value={bodyFatVal}
              onChange={(e) => setBodyFatVal(e.target.value)}
              placeholder="Optional"
              className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm tabular-nums"
            />
          </label>
        </div>

        {/* Collapsible Optional U.S. Navy Body Fat Estimator */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-3 bg-slate-50/70 dark:bg-slate-950/40">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-[#101828] dark:text-white">
                U.S. Navy Body Fat Estimator (Optional)
              </div>
              <div className="text-[11px] text-slate-500">
                Estimates body fat % using your Height, Waist, Neck {navyGender === 'female' ? '& Hip' : ''}.
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowNavyCalc((prev) => !prev)}
              className="min-h-[36px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-[#1769FF] bg-white dark:bg-slate-900"
            >
              {showNavyCalc ? 'Hide' : 'Estimate BF%'}
            </button>
          </div>

          {showNavyCalc && (
            <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                {(['male', 'female'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setNavyGender(g)}
                    className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold capitalize ${
                      navyGender === g
                        ? 'bg-[#1769FF] text-white'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 items-end">
                <label className="block">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    Neck ({bodyUnit})
                  </span>
                  <input
                    type="number"
                    step="0.1"
                    value={neckVal}
                    onChange={(e) => setNeckVal(e.target.value)}
                    placeholder={bodyUnit === 'in' ? '15.0' : '38.0'}
                    className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm tabular-nums"
                  />
                </label>
                {navyGender === 'female' && (
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                      Hip ({bodyUnit})
                    </span>
                    <input
                      type="number"
                      step="0.1"
                      value={hipVal}
                      onChange={(e) => setHipVal(e.target.value)}
                      placeholder={bodyUnit === 'in' ? '38.0' : '96.0'}
                      className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm tabular-nums"
                    />
                  </label>
                )}
                <button
                  type="button"
                  onClick={handleApplyNavyEstimate}
                  className="min-h-[44px] px-4 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold"
                >
                  Calculate & Fill
                </button>
              </div>
              {navyHint && (
                <p className="text-xs text-[#1769FF] font-medium">{navyHint}</p>
              )}
            </div>
          )}
        </div>

        <button
          type="submit"
          className="w-full min-h-[48px] rounded-xl bg-[#1769FF] text-white text-sm font-semibold"
        >
          Save Body Measurements
        </button>
      </form>

      {/* History */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
        <h2 className="font-semibold text-base mb-3">Measurement History</h2>
        {bodyMeasurements.length === 0 ? (
          <p className="text-sm text-slate-500">No measurements logged yet.</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {[...sortedMeasurements].reverse().map((m) => (
              <div key={m.id} className="py-3 text-sm flex flex-wrap justify-between gap-2">
                <span className="font-medium">{new Date(m.date).toLocaleDateString()}</span>
                <span className="font-mono-num text-xs text-slate-600 dark:text-slate-300">
                  {formatWeight(m.weightKg, settings.weightUnit)} ·{' '}
                  {formatHeight(m.heightCm, settings.heightUnit)} · Waist{' '}
                  {formatLength(m.waistCm, bodyUnit)} · Chest {formatLength(m.chestCm, bodyUnit)} ·
                  Arms {formatLength(m.armsCm, bodyUnit)} · Thighs{' '}
                  {formatLength(m.thighsCm, bodyUnit)}
                  {m.bodyFatPercent !== undefined ? ` · BF ${m.bodyFatPercent}%` : ''}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const ProgressPhotosScreen: React.FC = () => {
  const {
    progressPhotos,
    profile,
    settings,
    addProgressPhoto,
    deleteProgressPhoto,
    navigateTab,
  } = useFitness();
  const [label, setLabel] = useState<'Front' | 'Side' | 'Back' | 'Check-in'>('Front');
  const [notes, setNotes] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        await addProgressPhoto({
          date: new Date().toISOString(),
          label,
          dataUrl: reader.result,
          weightKg: profile?.weightKg,
          notes: notes.trim() || undefined,
        });
        setNotes('');
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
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
          <p className="text-xs font-semibold text-[#1769FF]">Stored Privately in IndexedDB</p>
          <h1 className="font-display text-3xl font-bold">Progress Photographs</h1>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="grid sm:grid-cols-2 gap-3">
          <label className="block">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Pose Label
            </span>
            <select
              value={label}
              onChange={(e) => setLabel(e.target.value as typeof label)}
              className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm"
            >
              <option value="Front">Front</option>
              <option value="Side">Side</option>
              <option value="Back">Back</option>
              <option value="Check-in">Check-in</option>
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Note (optional)
            </span>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Week 4 morning check-in"
              className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm"
            />
          </label>
        </div>

        <label className="min-h-[52px] w-full rounded-xl bg-[#1769FF] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer">
          <Camera className="w-4 h-4" />
          <span>Add Progress Photo</span>
          <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
        </label>
      </div>

      {progressPhotos.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 text-center text-sm text-slate-500">
          No progress photos saved yet. Photos never leave your device.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...progressPhotos].reverse().map((p) => (
            <div
              key={p.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
            >
              <img
                src={p.dataUrl}
                alt={`${p.label} progress check-in`}
                className="w-full h-40 sm:h-48 object-cover bg-slate-100 dark:bg-slate-800"
              />
              <div className="p-3.5 flex items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-sm">
                    {p.label} · {new Date(p.date).toLocaleDateString()}
                  </div>
                  <div className="text-xs text-slate-500">
                    {p.weightKg ? formatWeight(p.weightKg, settings.weightUnit) : ''}{' '}
                    {p.notes ? `· ${p.notes}` : ''}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteProgressPhoto(p.id)}
                  aria-label="Delete photo"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const MilestonesScreen: React.FC = () => {
  const {
    milestones,
    fitnessGoals,
    completedWorkouts,
    pushUpProgress,
    chinUpProgress,
    plankRecords,
    fitnessTests,
    cardioRecords,
    weightHistory,
    bodyMeasurements,
    addFitnessGoal,
    toggleFitnessGoal,
    deleteFitnessGoal,
    navigateTab,
  } = useFitness();
  const [title, setTitle] = useState('');
  const [targetValue, setTargetValue] = useState('');

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await addFitnessGoal({
      title: title.trim(),
      targetMetric: 'Custom Target',
      currentValue: 'In progress',
      targetValue: targetValue.trim() || 'Complete',
      completed: false,
    });
    setTitle('');
    setTargetValue('');
  };

  const progressMap = useMemo(() => {
    const streak = calculateWorkoutStreak(completedWorkouts);
    const maxPushUps = Math.max(
      0,
      ...pushUpProgress.map((p) => (p.stageIndex >= 3 ? p.repsPerSet : 0)),
      ...fitnessTests.filter((t) => t.testType === 'pushups').map((t) => t.score)
    );
    const maxPullUps = Math.max(
      0,
      ...fitnessTests.filter((t) => t.testType === 'pullups').map((t) => t.score)
    );
    const maxChinUps = Math.max(
      0,
      ...chinUpProgress.map((c) => (c.stageIndex >= 4 ? c.maxRepsOrSeconds : 0)),
      ...fitnessTests.filter((t) => t.testType === 'chinups').map((t) => t.score)
    );
    const maxPlank = Math.max(
      0,
      ...plankRecords.map((p) => p.heldSeconds),
      ...fitnessTests.filter((t) => t.testType === 'plank').map((t) => t.score)
    );
    const sortedWeights = getSortedWeightHistory(weightHistory);
    const lostKg =
      sortedWeights.length >= 2
        ? Math.max(0, Number((sortedWeights[0].weightKg - sortedWeights[sortedWeights.length - 1].weightKg).toFixed(1)))
        : 0;

    return {
      'ms-first-workout': { cur: Math.min(1, completedWorkouts.length), target: 1, unit: 'workout' },
      'ms-streak-3': { cur: Math.min(3, streak), target: 3, unit: 'days' },
      'ms-streak-7': { cur: Math.min(7, streak), target: 7, unit: 'days' },
      'ms-streak-30': { cur: Math.min(30, streak), target: 30, unit: 'days' },
      'ms-pushup-standard': { cur: Math.min(10, maxPushUps), target: 10, unit: 'reps' },
      'ms-pullup-first': { cur: Math.min(1, maxPullUps), target: 1, unit: 'rep' },
      'ms-chinup-full': { cur: Math.min(1, maxChinUps), target: 1, unit: 'rep' },
      'ms-plank-60': { cur: Math.min(60, maxPlank), target: 60, unit: 'sec' },
      'ms-plank-120': { cur: Math.min(120, maxPlank), target: 120, unit: 'sec' },
      'ms-strength-pr': { cur: milestones.find((m) => m.id === 'ms-strength-pr')?.unlocked ? 1 : 0, target: 1, unit: 'PR' },
      'ms-weight-loss-2kg': { cur: Math.min(2, lostKg), target: 2, unit: 'kg' },
      'ms-cardio-5': { cur: Math.min(5, cardioRecords.length), target: 5, unit: 'sessions' },
      'ms-measure-log': { cur: Math.min(1, bodyMeasurements.length > 0 || weightHistory.length > 0 ? 1 : 0), target: 1, unit: 'entry' },
    } as Record<string, { cur: number; target: number; unit: string }>;
  }, [
    completedWorkouts,
    pushUpProgress,
    chinUpProgress,
    plankRecords,
    fitnessTests,
    weightHistory,
    cardioRecords,
    bodyMeasurements,
    milestones,
  ]);

  return (
    <div className="space-y-6">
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
          <p className="text-xs font-semibold text-[#1769FF]">Achievements & Goals</p>
          <h1 className="font-display text-3xl font-bold">Fitness Milestones</h1>
        </div>
      </div>

      {/* Personal Goals */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <h2 className="font-semibold text-base">Personal Fitness Goals</h2>
        <form onSubmit={handleAddGoal} className="grid sm:grid-cols-3 gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., 10 strict chin-ups"
            className="min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm"
          />
          <input
            type="text"
            value={targetValue}
            onChange={(e) => setTargetValue(e.target.value)}
            placeholder="Target (e.g., 10 reps)"
            className="min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm"
          />
          <button
            type="submit"
            className="min-h-[44px] rounded-xl bg-[#1769FF] text-white text-sm font-semibold flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Goal</span>
          </button>
        </form>

        {fitnessGoals.length > 0 && (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {fitnessGoals.map((g) => (
              <div key={g.id} className="py-2.5 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => toggleFitnessGoal(g.id)}
                  className="flex items-center gap-3 text-left"
                >
                  <div
                    className={`w-6 h-6 rounded-lg flex items-center justify-center border ${
                      g.completed
                        ? 'bg-[#16A34A] border-[#16A34A] text-white'
                        : 'border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {g.completed && <Check className="w-4 h-4" />}
                  </div>
                  <div>
                    <div
                      className={`text-sm font-medium ${
                        g.completed ? 'line-through text-slate-400' : ''
                      }`}
                    >
                      {g.title}
                    </div>
                    <div className="text-xs text-slate-500">Target: {g.targetValue}</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => deleteFitnessGoal(g.id)}
                  aria-label="Delete goal"
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Automatic Milestones with Progress Indicators */}
      <div className="grid sm:grid-cols-2 gap-3">
        {milestones.map((m) => {
          const prog = progressMap[m.id] || {
            cur: m.unlocked ? 1 : 0,
            target: 1,
            unit: 'goal',
          };
          const pct = m.unlocked
            ? 100
            : Math.min(100, Math.round((prog.cur / Math.max(1, prog.target)) * 100));

          return (
            <div
              key={m.id}
              className={`rounded-2xl border p-4 flex items-start gap-3 ${
                m.unlocked
                  ? 'bg-white dark:bg-slate-900 border-[#16A34A]/50'
                  : 'bg-white/80 dark:bg-slate-900/70 border-slate-200 dark:border-slate-800'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  m.unlocked
                    ? 'bg-[#16A34A]/15 text-[#16A34A]'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                }`}
              >
                <Award className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-slate-500">
                    {m.category} · {m.unlocked ? 'Unlocked' : 'In Progress'}
                  </span>
                  <span className="font-mono-num text-[11px] font-semibold text-slate-500">
                    {m.unlocked ? `${prog.target}/${prog.target}` : `${prog.cur}/${prog.target}`} {prog.unit}
                  </span>
                </div>
                <div className="font-semibold text-sm text-[#101828] dark:text-white">{m.title}</div>
                <div className="text-xs text-slate-500 mt-0.5">{m.description}</div>
                <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      m.unlocked ? 'bg-[#16A34A]' : 'bg-[#1769FF]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

