import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  Award,
  Camera,
  Check,
  ChevronRight,
  Info,
  Plus,
  Ruler,
  Scale,
  Trash2,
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
  cmToFeetInches,
  feetInchesToCm,
  formatHeight,
  formatLength,
  formatWeight,
  getSortedWeightHistory,
  heightFromCm,
  lengthFromCm,
  lengthToCm,
  weightFromKg,
  weightToKg,
} from '../utils/fitnessMath';

function heightToCm(value: number, unit: HeightUnit): number {
  if (unit === 'm') return value * 100;
  if (unit === 'in') return value * 2.54;
  if (unit === 'ft_in') return value * 30.48;
  return value;
}

export const ProgressDashboardScreen: React.FC = () => {
  const {
    profile,
    settings,
    completedWorkouts,
    exerciseRecords,
    weightHistory,
    milestones,
    progressPhotos,
    setScreen,
  } = useFitness();

  const { bmi, category } = calculateBMI(
    profile?.weightKg || 0,
    profile?.heightCm || 0
  );

  // Weekly workout frequency chart data (Mon..Sun)
  const frequencyData = useMemo(() => {
    const counts: Record<string, number> = {};
    DAYS_OF_WEEK.forEach((d) => {
      counts[d] = 0;
    });
    completedWorkouts.forEach((w) => {
      counts[w.dayOfWeek] = (counts[w.dayOfWeek] || 0) + 1;
    });
    return DAYS_OF_WEEK.map((d) => ({
      day: d.slice(0, 3),
      sessions: counts[d],
    }));
  }, [completedWorkouts]);

  // Strength progression (total sets completed over recent workouts)
  const strengthData = useMemo(() => {
    return completedWorkouts.slice(-8).map((w, idx) => ({
      label: `S${idx + 1}`,
      sets: w.exercises.reduce((sum, e) => sum + e.completedSets, 0),
      calories: w.caloriesBurned,
    }));
  }, [completedWorkouts]);

  const unlockedCount = milestones.filter((m) => m.unlocked).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Analytics & Body Metrics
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

      {/* Top Quick Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => setScreen({ type: 'weight_tracker' })}
          className="text-left bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 hover:border-[#1769FF] transition"
        >
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Body Weight</span>
            <Scale className="w-4 h-4 text-[#1769FF]" />
          </div>
          <div className="mt-2 font-mono-num text-2xl font-bold">
            {profile ? formatWeight(profile.weightKg, settings.weightUnit) : '—'}
          </div>
          <div className="mt-1 text-xs text-[#1769FF] font-medium">
            {weightHistory.length} entries · Chart
          </div>
        </button>

        <button
          type="button"
          onClick={() => setScreen({ type: 'measurements_tracker' })}
          className="text-left bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 hover:border-[#1769FF] transition"
        >
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>BMI Screening</span>
            <Ruler className="w-4 h-4 text-[#1769FF]" />
          </div>
          <div className="mt-2 font-mono-num text-2xl font-bold">{bmi || '—'}</div>
          <div className="mt-1 text-xs text-slate-500">{category}</div>
        </button>

        <button
          type="button"
          onClick={() => setScreen({ type: 'milestones' })}
          className="text-left bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 hover:border-[#1769FF] transition"
        >
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Milestones</span>
            <Award className="w-4 h-4 text-[#16A34A]" />
          </div>
          <div className="mt-2 font-mono-num text-2xl font-bold">
            {unlockedCount}/{milestones.length}
          </div>
          <div className="mt-1 text-xs text-[#16A34A] font-medium">View badges & goals</div>
        </button>

        <button
          type="button"
          onClick={() => setScreen({ type: 'progress_photos' })}
          className="text-left bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 hover:border-[#1769FF] transition"
        >
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Progress Photos</span>
            <Camera className="w-4 h-4 text-[#1769FF]" />
          </div>
          <div className="mt-2 font-mono-num text-2xl font-bold">
            {progressPhotos.length}
          </div>
          <div className="mt-1 text-xs text-slate-500">Stored locally</div>
        </button>
      </div>

      {/* Explicit BMI Screening Notice */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-start gap-3">
        <Info className="w-4 h-4 text-[#1769FF] shrink-0 mt-0.5" />
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          BMI ({bmi || '—'}) is only a general screening measure based on height and weight, not a
          direct measurement of body fat or muscle mass. Pair it with waist measurements, strength
          progression, and energy levels.
        </p>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5">
          <h2 className="font-semibold text-base">Workout Frequency by Day</h2>
          <div className="h-56 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={frequencyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="sessions" fill="#1769FF" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5">
          <h2 className="font-semibold text-base">Strength Volume Progression (Sets)</h2>
          {strengthData.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-sm text-slate-500 text-center px-4">
              Complete workouts to track sets completed and calorie output over time.
            </div>
          ) : (
            <div className="h-56 mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={strengthData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="sets"
                    stroke="#16A34A"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Exercise Improvement Breakdown */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-base">Recent Exercise Records</h2>
          <span className="text-xs text-slate-500">{exerciseRecords.length} logged sets</span>
        </div>
        {exerciseRecords.length === 0 ? (
          <p className="text-sm text-slate-500">
            No exercise records logged yet. Start a workout from Home or Workouts to build your history.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {[...exerciseRecords]
              .reverse()
              .slice(0, 6)
              .map((r) => (
                <div key={r.id} className="py-2.5 flex items-center justify-between text-sm">
                  <div>
                    <div className="font-medium">{r.exerciseName}</div>
                    <div className="text-xs text-slate-500">
                      {new Date(r.date).toLocaleDateString()}
                      {r.status === 'skipped' ? ' · Skipped' : ''}
                    </div>
                  </div>
                  <div className="font-mono-num font-semibold">
                    {r.setsCompleted} × {r.repsCompleted}
                    {r.weightKg ? ` · ${formatWeight(r.weightKg, settings.weightUnit)}` : ''}
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Direct Navigation List to Trackers */}
      <div className="grid sm:grid-cols-2 gap-3">
        {[
          {
            title: 'Muscle Coverage Map',
            sub: 'Front & back heatmap showing trained vs neglected muscles',
            screen: { type: 'muscle_coverage' } as const,
          },
          {
            title: 'Weight Tracker',
            sub: 'Weekly & monthly weight trend charts',
            screen: { type: 'weight_tracker' } as const,
          },
          {
            title: 'Body Measurements',
            sub: 'Waist, chest, arms, thighs & BMI screening',
            screen: { type: 'measurements_tracker' } as const,
          },
          {
            title: 'Progress Photographs',
            sub: 'Private front, side & back check-in photos',
            screen: { type: 'progress_photos' } as const,
          },
          {
            title: 'Milestones & Personal Goals',
            sub: 'Track badges and custom fitness targets',
            screen: { type: 'milestones' } as const,
          },
        ].map((row) => (
          <button
            key={row.title}
            type="button"
            onClick={() => setScreen(row.screen)}
            className="min-h-[64px] bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between text-left hover:border-[#1769FF] transition"
          >
            <div>
              <div className="font-semibold text-sm">{row.title}</div>
              <div className="text-xs text-slate-500">{row.sub}</div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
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
  const latest = bodyMeasurements[bodyMeasurements.length - 1];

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
    await updateSettings({ bodyMeasurementUnit: nextUnit });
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

    await addBodyMeasurement({
      date: new Date().toISOString(),
      weightKg: finalWeightKg,
      heightCm: finalHeightCm,
      waistCm: toCmOpt(waistVal),
      chestCm: toCmOpt(chestVal),
      armsCm: toCmOpt(armsVal),
      thighsCm: toCmOpt(thighsVal),
    });
  };

  const bodyUnit = settings.bodyMeasurementUnit;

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
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500">Calculated BMI</div>
            <div className="font-mono-num text-3xl font-bold text-[#101828] dark:text-white">
              {bmi || '—'}{' '}
              <span className="text-sm font-sans font-medium text-[#1769FF]">{category}</span>
            </div>
          </div>
        </div>
        <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
          Important: BMI is only a screening measure based on height and total weight, not a direct
          measurement of body fat or lean muscle.
        </p>
      </div>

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
            {[...bodyMeasurements].reverse().map((m) => (
              <div key={m.id} className="py-3 text-sm flex flex-wrap justify-between gap-2">
                <span className="font-medium">{new Date(m.date).toLocaleDateString()}</span>
                <span className="font-mono-num text-xs text-slate-600 dark:text-slate-300">
                  {formatWeight(m.weightKg, settings.weightUnit)} ·{' '}
                  {formatHeight(m.heightCm, settings.heightUnit)} · Waist{' '}
                  {formatLength(m.waistCm, bodyUnit)} · Chest {formatLength(m.chestCm, bodyUnit)} ·
                  Arms {formatLength(m.armsCm, bodyUnit)} · Thighs{' '}
                  {formatLength(m.thighsCm, bodyUnit)}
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
                className="w-full h-56 object-cover bg-slate-100 dark:bg-slate-800"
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

      {/* Automatic Milestones */}
      <div className="grid sm:grid-cols-2 gap-3">
        {milestones.map((m) => (
          <div
            key={m.id}
            className={`rounded-2xl border p-4 flex items-start gap-3 ${
              m.unlocked
                ? 'bg-white dark:bg-slate-900 border-[#16A34A]/50'
                : 'bg-white/70 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 opacity-75'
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
            <div>
              <div className="text-[11px] font-medium text-slate-500">
                {m.category} · {m.unlocked ? 'Unlocked' : 'Locked'}
              </div>
              <div className="font-semibold text-sm">{m.title}</div>
              <div className="text-xs text-slate-500 mt-0.5">{m.description}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
