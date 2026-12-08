import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Check,
  Play,
  Square,
  Timer,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { useFitness } from '../context/FitnessContext';
import { FitnessTestType } from '../types/fitness';

const TEST_CATALOG: {
  id: FitnessTestType;
  label: string;
  unitLabel: string;
  unit: 'reps' | 'seconds' | 'minutes';
  description: string;
}[] = [
  {
    id: 'pushups',
    label: 'Max Push-Ups',
    unitLabel: 'reps',
    unit: 'reps',
    description: 'Maximum strict chest-to-floor push-ups in a single unbroken set.',
  },
  {
    id: 'pullups',
    label: 'Max Pull-Ups',
    unitLabel: 'reps',
    unit: 'reps',
    description: 'Strict overhand pull-ups from dead hang to chin over bar.',
  },
  {
    id: 'chinups',
    label: 'Max Chin-Ups',
    unitLabel: 'reps',
    unit: 'reps',
    description: 'Strict underhand chin-ups with controlled lowering.',
  },
  {
    id: 'plank',
    label: 'Plank Duration',
    unitLabel: 'seconds',
    unit: 'seconds',
    description: 'Strict forearm plank hold without hip sag. Use built-in stopwatch.',
  },
  {
    id: 'squats',
    label: 'Max Squat Reps',
    unitLabel: 'reps',
    unit: 'reps',
    description: 'Maximum clean bodyweight squats in 2 minutes or single continuous set.',
  },
  {
    id: 'endurance_walk_run',
    label: 'Run / Walk Endurance',
    unitLabel: 'minutes',
    unit: 'minutes',
    description: 'Continuous brisk walk or steady run duration + optional distance covered.',
  },
];

export const FitnessTestsScreen: React.FC = () => {
  const { fitnessTests, settings, logFitnessTest, deleteFitnessTest, navigateTab } = useFitness();
  const [selectedTest, setSelectedTest] = useState<FitnessTestType>('pushups');
  const [scoreInput, setScoreInput] = useState('');
  const [distanceInput, setDistanceInput] = useState('');
  const [goodForm, setGoodForm] = useState(true);
  const [notes, setNotes] = useState('');

  // Built-in test stopwatch (helpful for plank & endurance)
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => setTimerSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const activeConfig = TEST_CATALOG.find((t) => t.id === selectedTest)!;

  // Compute comparison deltas against previous test result of same type
  const testComparisons = useMemo(() => {
    return TEST_CATALOG.map((cfg) => {
      const entries = fitnessTests
        .filter((t) => t.testType === cfg.id)
        .sort((a, b) => (a.date < b.date ? 1 : -1));
      const latest = entries[0];
      const previous = entries[1];
      const delta = latest && previous ? Number((latest.score - previous.score).toFixed(1)) : null;
      return { cfg, latest, previous, delta, count: entries.length };
    });
  }, [fitnessTests]);

  const handleStopAndFillTimer = () => {
    setTimerRunning(false);
    if (selectedTest === 'plank') {
      setScoreInput(String(timerSeconds));
    } else if (selectedTest === 'endurance_walk_run') {
      setScoreInput(String(Math.max(1, Math.round(timerSeconds / 60))));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericScore = Number(scoreInput);
    if (!numericScore || numericScore <= 0) return;

    await logFitnessTest({
      date: new Date().toISOString(),
      testType: selectedTest,
      score: numericScore,
      unit: activeConfig.unit,
      distanceKm: distanceInput ? Number(distanceInput) : undefined,
      durationSeconds: selectedTest === 'plank' ? numericScore : timerSeconds || undefined,
      goodForm,
      notes: notes.trim() || undefined,
    });

    setScoreInput('');
    setDistanceInput('');
    setNotes('');
    setTimerSeconds(0);
    setTimerRunning(false);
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
          <p className="text-xs font-semibold text-[#1769FF]">Benchmark Assessments</p>
          <h1 className="font-display text-3xl font-bold text-[#101828] dark:text-white">
            Weekly Fitness Tests
          </h1>
        </div>
      </div>

      {/* Latest Benchmarks & Previous Comparisons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {testComparisons.map(({ cfg, latest, previous, delta, count }) => (
          <button
            key={cfg.id}
            type="button"
            onClick={() => setSelectedTest(cfg.id)}
            className={`text-left rounded-2xl border p-4 transition ${
              selectedTest === cfg.id
                ? 'bg-white dark:bg-slate-900 border-[#1769FF] shadow-sm'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-[#1769FF]/50'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-sm text-[#101828] dark:text-white">
                {cfg.label}
              </span>
              <span className="text-[11px] text-slate-400 font-mono-num">{count} tests</span>
            </div>

            <div className="mt-2 font-mono-num text-2xl font-bold text-[#101828] dark:text-white">
              {latest ? `${latest.score} ${cfg.unitLabel}` : 'Not tested'}
            </div>

            <div className="mt-1 text-xs">
              {delta !== null ? (
                <span
                  className={`font-semibold font-mono-num ${
                    delta > 0 ? 'text-[#16A34A]' : delta < 0 ? 'text-amber-600' : 'text-slate-500'
                  }`}
                >
                  {delta > 0 ? `+${delta}` : delta} {cfg.unitLabel} vs previous ({previous?.score})
                </span>
              ) : latest ? (
                <span className="text-slate-500">Baseline benchmark saved</span>
              ) : (
                <span className="text-slate-400">Tap to record assessment</span>
              )}
            </div>
          </button>
        ))}
      </div>

      {/* Assessment Logger + Timer */}
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-[#101828] dark:text-white">
              Record: {activeConfig.label}
            </h2>
            <p className="text-xs text-slate-500">{activeConfig.description}</p>
          </div>
          <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-950 rounded-2xl px-3.5 py-2 border border-slate-200/70 dark:border-slate-800">
            <Timer className="w-4 h-4 text-[#1769FF]" />
            <span className="font-mono-num text-sm font-bold">{timerSeconds}s</span>
            {!timerRunning ? (
              <button
                type="button"
                onClick={() => {
                  setTimerSeconds(0);
                  setTimerRunning(true);
                }}
                className="min-h-[32px] px-2.5 rounded-lg bg-[#1769FF] text-white text-[11px] font-semibold flex items-center gap-1"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>Start</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStopAndFillTimer}
                className="min-h-[32px] px-2.5 rounded-lg bg-[#EF4444] text-white text-[11px] font-semibold flex items-center gap-1"
              >
                <Square className="w-3 h-3 fill-current" />
                <span>Stop & Use</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          <label className="block">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Result ({activeConfig.unitLabel})
            </span>
            <input
              type="number"
              required
              min="1"
              step="1"
              value={scoreInput}
              onChange={(e) => setScoreInput(e.target.value)}
              placeholder={`Enter ${activeConfig.unitLabel}`}
              className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm font-mono-num"
            />
          </label>

          {selectedTest === 'endurance_walk_run' ? (
            <label className="block">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Distance ({settings.distanceUnit === 'mi' ? 'mi' : 'km'})
              </span>
              <input
                type="number"
                min="0"
                step="0.1"
                value={distanceInput}
                onChange={(e) => setDistanceInput(e.target.value)}
                placeholder="e.g., 3.2"
                className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm font-mono-num"
              />
            </label>
          ) : (
            <label className="block">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Notes (optional)
              </span>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Fresh morning test"
                className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm"
              />
            </label>
          )}

          <div className="flex items-end">
            <button
              type="button"
              onClick={() => setGoodForm((v) => !v)}
              className={`w-full min-h-[44px] rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 ${
                goodForm
                  ? 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/40'
                  : 'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/30 dark:text-amber-300'
              }`}
            >
              <Check className="w-4 h-4" />
              <span>{goodForm ? 'Strict Form Verified' : 'Partial / Fatigue Reps'}</span>
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="w-full min-h-[48px] rounded-xl bg-[#1769FF] text-white text-sm font-semibold flex items-center justify-center gap-2"
        >
          <Award className="w-4 h-4" />
          <span>Save Assessment & Compare</span>
        </button>
      </form>

      {/* Assessment History */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-base flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#16A34A]" />
            <span>Assessment History ({fitnessTests.length})</span>
          </h2>
        </div>

        {fitnessTests.length === 0 ? (
          <p className="text-sm text-slate-500">
            No weekly fitness assessments logged yet. Record your baseline above!
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {[...fitnessTests]
              .sort((a, b) => (a.date < b.date ? 1 : -1))
              .slice(0, 15)
              .map((t) => {
                const cfg = TEST_CATALOG.find((c) => c.id === t.testType);
                return (
                  <div key={t.id} className="py-3 flex items-center justify-between gap-2 text-sm">
                    <div>
                      <div className="font-semibold text-[#101828] dark:text-white">
                        {cfg?.label || t.testType}
                      </div>
                      <div className="text-xs text-slate-500">
                        {new Date(t.date).toLocaleDateString()} ·{' '}
                        {t.goodForm ? 'Clean form' : 'Partial form'}
                        {t.notes ? ` · ${t.notes}` : ''}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono-num font-bold text-[#1769FF]">
                        {t.score} {cfg?.unitLabel || t.unit}
                      </span>
                      <button
                        type="button"
                        onClick={() => void deleteFitnessTest(t.id)}
                        aria-label="Delete test result"
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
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
