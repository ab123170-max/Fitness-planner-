import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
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
import {
  calculateBMI,
  formatWeight,
  getSortedWeightHistory,
} from '../utils/fitnessMath';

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
      <div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Analytics & Body Metrics
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-[#101828] dark:text-white">
          Progress Tracker
        </h1>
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
                    </div>
                  </div>
                  <div className="font-mono-num font-semibold">
                    {r.setsCompleted} × {r.repsCompleted}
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
  const { weightHistory, profile, settings, addWeightEntry, navigateTab } = useFitness();
  const [range, setRange] = useState<'weekly' | 'monthly'>('weekly');
  const [weightInput, setWeightInput] = useState(
    profile?.weightKg ? String(profile.weightKg) : ''
  );

  const sorted = useMemo(() => getSortedWeightHistory(weightHistory), [weightHistory]);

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
      weight:
        settings.weightUnit === 'lbs'
          ? Number((w.weightKg * 2.20462).toFixed(1))
          : Number(w.weightKg.toFixed(1)),
    }));
  }, [sorted, range, settings.weightUnit]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(weightInput);
    if (!val || val < 25 || val > 350) return;
    const kg = settings.weightUnit === 'lbs' ? val / 2.20462 : val;
    await addWeightEntry(Number(kg.toFixed(2)));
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
          <p className="text-xs font-semibold text-[#1769FF]">Weight History</p>
          <h1 className="font-display text-3xl font-bold">Weight Tracker</h1>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-base">
            {range === 'weekly' ? 'Weekly Weight Chart' : 'Monthly Weight Chart'}
          </h2>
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
  const { bodyMeasurements, profile, addBodyMeasurement, navigateTab } = useFitness();
  const latest = bodyMeasurements[bodyMeasurements.length - 1];

  const [weightKg, setWeightKg] = useState(String(latest?.weightKg ?? profile?.weightKg ?? 74));
  const [heightCm, setHeightCm] = useState(String(latest?.heightCm ?? profile?.heightCm ?? 175));
  const [waistCm, setWaistCm] = useState(latest?.waistCm ? String(latest.waistCm) : '');
  const [chestCm, setChestCm] = useState(latest?.chestCm ? String(latest.chestCm) : '');
  const [armsCm, setArmsCm] = useState(latest?.armsCm ? String(latest.armsCm) : '');
  const [thighsCm, setThighsCm] = useState(latest?.thighsCm ? String(latest.thighsCm) : '');

  const { bmi, category } = calculateBMI(Number(weightKg), Number(heightCm));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await addBodyMeasurement({
      date: new Date().toISOString(),
      weightKg: Number(weightKg) || profile?.weightKg || 70,
      heightCm: Number(heightCm) || profile?.heightCm || 175,
      waistCm: waistCm ? Number(waistCm) : undefined,
      chestCm: chestCm ? Number(chestCm) : undefined,
      armsCm: armsCm ? Number(armsCm) : undefined,
      thighsCm: thighsCm ? Number(thighsCm) : undefined,
    });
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
          <p className="text-xs font-semibold text-[#1769FF]">Anthropometrics</p>
          <h1 className="font-display text-3xl font-bold">Body Measurements</h1>
        </div>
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
        <h2 className="font-semibold text-base">Record Measurements</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { label: 'Weight (kg)', val: weightKg, set: setWeightKg },
            { label: 'Height (cm)', val: heightCm, set: setHeightCm },
            { label: 'Waist (cm)', val: waistCm, set: setWaistCm },
            { label: 'Chest (cm)', val: chestCm, set: setChestCm },
            { label: 'Arms (cm)', val: armsCm, set: setArmsCm },
            { label: 'Thighs (cm)', val: thighsCm, set: setThighsCm },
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
                  {m.weightKg}kg · Waist {m.waistCm ?? '—'}cm · Chest {m.chestCm ?? '—'}cm · Arms{' '}
                  {m.armsCm ?? '—'}cm · Thighs {m.thighsCm ?? '—'}cm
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
  const { progressPhotos, profile, addProgressPhoto, deleteProgressPhoto, navigateTab } =
    useFitness();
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
                    {p.weightKg ? `${p.weightKg} kg` : ''} {p.notes ? `· ${p.notes}` : ''}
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
