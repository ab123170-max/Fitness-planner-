import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Clock,
  Dumbbell,
  Flame,
  Footprints,
  Info,
  Target,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFitness } from '../context/FitnessContext';
import {
  buildCalorieAnalyticsReport,
  CalorieReportRange,
} from '../utils/calorieEngine';
import { formatEnergy } from '../utils/fitnessMath';

function formatMinutesLabel(totalSeconds: number): string {
  const mins = Math.round(totalSeconds / 60);
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export const CalorieAnalyticsScreen: React.FC = () => {
  const {
    profile,
    settings,
    completedWorkouts,
    cardioRecords,
    dailySteps,
    navigateTab,
    setScreen,
  } = useFitness();

  const [range, setRange] = useState<CalorieReportRange>('daily');

  const weightKg = profile?.weightKg || 72;
  const dailyTargetKcal = settings.dailyBurnTargetKcal ?? 350;

  const report = useMemo(
    () =>
      buildCalorieAnalyticsReport({
        range,
        completedWorkouts,
        cardioRecords,
        dailySteps,
        weightKg,
        dailyTargetKcal,
      }),
    [range, completedWorkouts, cardioRecords, dailySteps, weightKg, dailyTargetKcal]
  );

  const workoutAndCardioTotal = report.totalWorkoutCalories + report.standaloneCardioCalories;

  const ringRadius = 38;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc - (ringCirc * Math.min(100, report.targetCompletionPct)) / 100;

  return (
    <div className="space-y-6">
      {/* Header */}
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
            <p className="text-xs font-semibold text-[#F97316]">
              Estimated Energy Expenditure · Excludes Rest
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101828] dark:text-white">
              Calorie Burn Analytics
            </h1>
          </div>
        </div>

        {/* Daily / Weekly / Monthly / Yearly Period Switcher */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
          {(['daily', 'weekly', 'monthly', 'yearly'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold capitalize transition ${
                range === r
                  ? 'bg-white dark:bg-slate-900 text-[#1769FF] shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Samsung Health-Inspired Summary Ring + KPI Grid */}
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 flex items-center gap-5">
          <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 96 96" className="w-24 h-24 -rotate-90">
              <circle
                cx="48"
                cy="48"
                r={ringRadius}
                fill="none"
                stroke="currentColor"
                className="text-slate-100 dark:text-slate-800"
                strokeWidth="9"
              />
              <circle
                cx="48"
                cy="48"
                r={ringRadius}
                fill="none"
                stroke="#F97316"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={ringCirc}
                strokeDashoffset={ringOffset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono-num text-lg font-bold text-[#101828] dark:text-white">
                {report.targetCompletionPct}%
              </span>
              <span className="text-[10px] text-slate-500">Target</span>
            </div>
          </div>

          <div className="min-w-0">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Est. Workout Burn ({range})
            </div>
            <div className="mt-1 font-mono-num text-2xl sm:text-3xl font-bold text-[#101828] dark:text-white">
              {formatEnergy(workoutAndCardioTotal, settings.energyUnit)}
            </div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-[#1769FF]" />
              <span className="tabular-nums">
                Daily goal: {formatEnergy(dailyTargetKcal, settings.energyUnit)}
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Strength & Calis.</span>
              <Dumbbell className="w-4 h-4 text-[#1769FF]" />
            </div>
            <div className="mt-2 font-mono-num text-xl font-bold text-[#101828] dark:text-white">
              {formatEnergy(
                report.strengthCalories + report.calisthenicsCalories,
                settings.energyUnit
              )}
            </div>
            <div className="mt-1 text-[11px] text-slate-500 tabular-nums">
              {workoutAndCardioTotal > 0
                ? `${Math.round(
                    ((report.strengthCalories + report.calisthenicsCalories) /
                      workoutAndCardioTotal) *
                      100
                  )}% of burn`
                : 'No sets logged'}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Cardio & HIIT</span>
              <Activity className="w-4 h-4 text-[#F97316]" />
            </div>
            <div className="mt-2 font-mono-num text-xl font-bold text-[#101828] dark:text-white">
              {formatEnergy(report.cardioCalories, settings.energyUnit)}
            </div>
            <div className="mt-1 text-[11px] text-slate-500 tabular-nums">
              {workoutAndCardioTotal > 0
                ? `${Math.round((report.cardioCalories / workoutAndCardioTotal) * 100)}% of burn`
                : 'No cardio logged'}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Active Work Time</span>
              <Clock className="w-4 h-4 text-[#16A34A]" />
            </div>
            <div className="mt-2 font-mono-num text-xl font-bold text-[#101828] dark:text-white">
              {formatMinutesLabel(report.totalActiveSeconds)}
            </div>
            <div className="mt-1 text-[11px] text-slate-500">Excludes rest timers</div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Steps Activity</span>
              <Footprints className="w-4 h-4 text-[#0EA5E9]" />
            </div>
            <div className="mt-2 font-mono-num text-xl font-bold text-[#101828] dark:text-white">
              {formatEnergy(report.stepActivityCalories, settings.energyUnit)}
            </div>
            <div className="mt-1 text-[11px] text-slate-500">Tracked separately</div>
          </div>
        </div>
      </div>

      {/* Period Calorie Timeline Chart */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-semibold text-base text-[#101828] dark:text-white">
              Strength vs Cardio Calorie Burn ({range.charAt(0).toUpperCase() + range.slice(1)})
            </h2>
            <p className="text-xs text-slate-500">
              Estimated kcal derived from MET × body weight × active work time
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateTab('profile')}
            className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#1769FF]"
          >
            Edit Daily Burn Target
          </button>
        </div>

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={report.timelineBuckets}>
              <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar
                dataKey="strengthCalories"
                name="Strength & Calis. (Est. kcal)"
                stackId="kcal"
                fill="#1769FF"
                radius={[0, 0, 0, 0]}
              />
              <Bar
                dataKey="cardioCalories"
                name="Cardio (Est. kcal)"
                stackId="kcal"
                fill="#F97316"
                radius={[0, 0, 0, 0]}
              />
              <Bar
                dataKey="mobilityCalories"
                name="Mobility (Est. kcal)"
                stackId="kcal"
                fill="#16A34A"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Breakdown by Workout Category & Individual Exercises */}
      <div className="grid lg:grid-cols-2 gap-4">
        {/* Category Breakdown */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-base text-[#101828] dark:text-white">
              Burn by Muscle / Category
            </h2>
            <span className="text-xs text-slate-500">
              {report.perCategoryBreakdown.length} groups
            </span>
          </div>

          {report.perCategoryBreakdown.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">
              Complete a workout or cardio log in this period to see category calorie distribution.
            </p>
          ) : (
            <div className="space-y-3">
              {report.perCategoryBreakdown.map((row) => (
                <div key={row.category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-[#101828] dark:text-white">{row.category}</span>
                    <span className="font-mono-num text-slate-600 dark:text-slate-300">
                      Est. {formatEnergy(row.estimatedCalories, settings.energyUnit)} ·{' '}
                      {row.percentage}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#1769FF]"
                      style={{ width: `${Math.max(4, row.percentage)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Exercise-by-Exercise Breakdown */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-semibold text-base text-[#101828] dark:text-white flex items-center gap-2">
              <Flame className="w-4 h-4 text-[#F97316]" />
              <span>Calories by Individual Exercise</span>
            </h2>
            <button
              type="button"
              onClick={() => setScreen({ type: 'exercise_progress' })}
              className="text-xs font-semibold text-[#1769FF]"
            >
              Exercise Progress
            </button>
          </div>

          {report.perExerciseBreakdown.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">
              No completed exercises logged in this {range} window yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-80 overflow-y-auto pr-1">
              {report.perExerciseBreakdown.map((ex) => (
                <div
                  key={ex.exerciseId}
                  className="py-2.5 flex items-center justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-[#101828] dark:text-white truncate">
                      {ex.exerciseName}
                    </div>
                    <div className="text-xs text-slate-500 tabular-nums">
                      {ex.categoryLabel} · {ex.totalSets} sets ·{' '}
                      {formatMinutesLabel(ex.totalActiveSeconds)} active
                    </div>
                  </div>
                  <div className="font-mono-num font-bold text-[#F97316] shrink-0">
                    Est. {formatEnergy(ex.estimatedCalories, settings.energyUnit)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Explicit Estimation Transparency Notice */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-start gap-3">
        <Info className="w-4 h-4 text-[#1769FF] shrink-0 mt-0.5" />
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          All calorie expenditure figures are labeled <strong>Estimated</strong> and calculated
          scientifically from your body weight ({weightKg} kg), exercise MET intensity, load/speed,
          and active exercise time only. Rest timer intervals are strictly excluded, and workout
          totals equal the exact sum of their individual logged exercises without double-counting
          daily steps.
        </p>
      </div>
    </div>
  );
};
