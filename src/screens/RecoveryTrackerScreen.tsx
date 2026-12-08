import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BedDouble,
  CheckCircle2,
  Clock,
  HeartPulse,
  ShieldCheck,
} from 'lucide-react';
import { useFitness } from '../context/FitnessContext';
import { toLocalDateKey } from '../utils/fitnessMath';
import { analyzeMuscleRecovery } from '../utils/progressionEngine';

export const RecoveryTrackerScreen: React.FC = () => {
  const { completedWorkouts, sleepRecoveryLogs, logSleepRecovery, navigateTab } = useFitness();

  const todayKey = toLocalDateKey(new Date());
  const existingToday = sleepRecoveryLogs.find((l) => l.dateKey === todayKey);

  const [sleepHours, setSleepHours] = useState(String(existingToday?.sleepHours ?? 7.5));
  const [sleepQuality, setSleepQuality] = useState<1 | 2 | 3 | 4 | 5>(
    existingToday?.sleepQuality ?? 4
  );
  const [readinessScore, setReadinessScore] = useState<1 | 2 | 3 | 4 | 5>(
    existingToday?.readinessScore ?? 4
  );
  const [sorenessLevel, setSorenessLevel] = useState<'Low' | 'Moderate' | 'High'>(
    existingToday?.sorenessLevel ?? 'Low'
  );
  const [isRecoveryDay, setIsRecoveryDay] = useState(existingToday?.isRecoveryDay ?? false);
  const [savedNotice, setSavedNotice] = useState(false);

  const recovery = useMemo(
    () => analyzeMuscleRecovery(completedWorkouts, sleepRecoveryLogs),
    [completedWorkouts, sleepRecoveryLogs]
  );

  const handleSaveSleepRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    await logSleepRecovery({
      id: todayKey,
      dateKey: todayKey,
      date: new Date().toISOString(),
      sleepHours: Math.max(0, Math.min(16, Number(sleepHours) || 7)),
      sleepQuality,
      readinessScore,
      isRecoveryDay,
      sorenessLevel,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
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
          <p className="text-xs font-semibold text-[#16A34A]">Sleep, Readiness & Training Load</p>
          <h1 className="font-display text-3xl font-bold text-[#101828] dark:text-white">
            Recovery & Rest System
          </h1>
        </div>
      </div>

      {/* Overtraining / Readiness Advisory */}
      <div
        className={`rounded-3xl border p-5 flex items-start gap-3 ${
          recovery.needsRecoveryDay
            ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
        }`}
      >
        {recovery.needsRecoveryDay ? (
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        ) : (
          <ShieldCheck className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
        )}
        <div className="space-y-1">
          <h2 className="font-semibold text-sm text-[#101828] dark:text-white">
            {recovery.needsRecoveryDay ? 'Recovery & Overtraining Warning' : 'Recovery Status Balanced'}
          </h2>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            {recovery.overallRecommendation}
          </p>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Clock className="w-3.5 h-3.5 text-[#1769FF]" />
            <span>Rest Since Last</span>
          </div>
          <div className="mt-1 font-mono-num text-2xl font-bold">
            {recovery.hoursSinceLastWorkout !== null ? `${recovery.hoursSinceLastWorkout}h` : '—'}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <HeartPulse className="w-3.5 h-3.5 text-[#16A34A]" />
            <span>7-Day Workouts</span>
          </div>
          <div className="mt-1 font-mono-num text-2xl font-bold">{recovery.recent7dWorkouts}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <BedDouble className="w-3.5 h-3.5 text-[#1769FF]" />
            <span>Avg Sleep</span>
          </div>
          <div className="mt-1 font-mono-num text-2xl font-bold">
            {recovery.avgSleepHours !== null ? `${recovery.avgSleepHours}h` : '—'}
          </div>
        </div>
      </div>

      {/* Muscle Training Frequency Matrix */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div>
          <h2 className="font-semibold text-base text-[#101828] dark:text-white">
            Muscle Group Recovery & Frequency (48h / 7 Days)
          </h2>
          <p className="text-xs text-slate-500">
            Tracks recovery intervals automatically from your completed workout sessions.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {recovery.groupReports.map((g) => (
            <div
              key={g.group}
              className={`rounded-2xl border p-3.5 space-y-1.5 ${
                g.status === 'high_frequency'
                  ? 'border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/20'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm text-[#101828] dark:text-white">
                  {g.group}
                </span>
                <span
                  className={`text-[11px] font-semibold ${
                    g.status === 'high_frequency'
                      ? 'text-amber-700 dark:text-amber-300'
                      : g.status === 'optimal'
                      ? 'text-[#16A34A]'
                      : 'text-slate-500'
                  }`}
                >
                  {g.status === 'high_frequency'
                    ? 'High Load'
                    : g.status === 'optimal'
                    ? 'Active'
                    : 'Fresh'}
                </span>
              </div>
              <div className="text-xs text-slate-500 font-mono-num">
                48h: {g.sessionsLast48h}× · 7d: {g.sessionsLast7d}× ({g.setsLast7d} sets)
              </div>
              <div className="text-[11px] text-slate-500">
                {g.hoursSinceLastTrained !== null
                  ? `Last trained ${g.hoursSinceLastTrained}h ago`
                  : 'Not trained yet'}
              </div>
              {g.warning && (
                <p className="text-[11px] text-amber-800 dark:text-amber-200 pt-1">{g.warning}</p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Sleep & Recovery Check-In Form */}
      <form
        onSubmit={handleSaveSleepRecovery}
        className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4"
      >
        <h2 className="font-semibold text-base">Log Today&apos;s Sleep & Recovery</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          <label className="block">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Sleep Duration (hours)
            </span>
            <input
              type="number"
              step="0.5"
              min="0"
              max="16"
              value={sleepHours}
              onChange={(e) => setSleepHours(e.target.value)}
              className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm font-mono-num"
            />
          </label>

          <div>
            <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Sleep Quality (1–5)
            </span>
            <div className="grid grid-cols-5 gap-1">
              {([1, 2, 3, 4, 5] as const).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setSleepQuality(q)}
                  className={`min-h-[44px] rounded-xl text-xs font-mono-num font-bold border ${
                    sleepQuality === q
                      ? 'bg-[#1769FF] text-white border-[#1769FF]'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Readiness (1–5)
            </span>
            <div className="grid grid-cols-5 gap-1">
              {([1, 2, 3, 4, 5] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setReadinessScore(r)}
                  className={`min-h-[44px] rounded-xl text-xs font-mono-num font-bold border ${
                    readinessScore === r
                      ? 'bg-[#16A34A] text-white border-[#16A34A]'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Soreness:
            </span>
            {(['Low', 'Moderate', 'High'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setSorenessLevel(lvl)}
                className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold border ${
                  sorenessLevel === lvl
                    ? 'bg-[#101828] dark:bg-white text-white dark:text-[#101828] border-transparent'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 cursor-pointer text-sm">
            <input
              type="checkbox"
              checked={isRecoveryDay}
              onChange={(e) => setIsRecoveryDay(e.target.checked)}
              className="w-4 h-4 accent-[#16A34A]"
            />
            <span>Mark today as Rest / Recovery Day</span>
          </label>
        </div>

        <div className="flex items-center justify-between gap-3">
          {savedNotice ? (
            <span className="text-xs font-semibold text-[#16A34A] flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>Recovery check-in saved</span>
            </span>
          ) : (
            <span />
          )}
          <button
            type="submit"
            className="min-h-[46px] px-5 rounded-xl bg-[#1769FF] text-white text-sm font-semibold"
          >
            Save Sleep & Recovery Log
          </button>
        </div>
      </form>
    </div>
  );
};
