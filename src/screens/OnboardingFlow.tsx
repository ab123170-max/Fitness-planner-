import React, { useState } from 'react';
import { ArrowRight, Check, Dumbbell, ShieldCheck, TrendingUp } from 'lucide-react';
import { useFitness } from '../context/FitnessContext';
import { DAYS_OF_WEEK } from '../data/programs';
import {
  DayOfWeek,
  ExperienceLevel,
  FitnessGoalType,
  HeightUnit,
  UserProfile,
  WeightUnit,
} from '../types/fitness';
import {
  cmToFeetInches,
  feetInchesToCm,
  GOAL_LABELS,
  heightFromCm,
  weightFromKg,
  weightToKg,
} from '../utils/fitnessMath';

function setupHeightToCm(val: number, unit: HeightUnit): number {
  if (unit === 'm') return val * 100;
  if (unit === 'in') return val * 2.54;
  if (unit === 'ft_in') return val * 30.48;
  return val;
}

export const SplashScreen: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#101828] text-white px-6">
      <div className="w-16 h-16 rounded-2xl bg-[#1769FF] flex items-center justify-center shadow-lg shadow-[#1769FF]/30">
        <svg viewBox="0 0 64 64" className="w-10 h-10" aria-hidden="true">
          <path
            d="M10 32h10l7-17 11 34 8-22 5 5h7"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <h1 className="mt-5 font-display text-4xl font-bold tracking-tight">FitPlanner AI</h1>
      <p className="mt-2 text-sm text-slate-400">Personal Training · Offline Ready</p>
    </div>
  );
};

export const OnboardingScreen: React.FC = () => {
  const { setScreen } = useFitness();
  const [step, setStep] = useState(0);

  const slides = [
    {
      title: 'Structured Weekly Training',
      body: 'Plan Monday through Sunday workouts across calisthenics, strength, cardio, and mobility—stored privately on your device.',
      icon: Dumbbell,
      image: '/src/assets/images/hero_athletic_training_1796400097708.jpg',
    },
    {
      title: 'Calisthenics & Strength Progression',
      body: 'Advance safely through chin-up, push-up, and timed plank progressions with automatic form-first level guidance.',
      icon: TrendingUp,
      image: '/src/assets/images/program_calisthenics_1796400096666.jpg',
    },
    {
      title: 'Private On-Device Storage & Coaching',
      body: 'Zero mandatory sign-ups. Your workout logs, body metrics, and progress photos stay in IndexedDB with JSON backup.',
      icon: ShieldCheck,
      image: '/src/assets/images/program_mobility_1796400098260.jpg',
    },
  ];

  const current = slides[step];
  const Icon = current.icon;

  return (
    <div className="min-h-screen bg-[#F5F7FA] dark:bg-[#0B0F17] flex flex-col justify-between">
      <div className="max-w-4xl w-full mx-auto px-4 py-8 md:py-14 flex-1 flex flex-col justify-center">
        <div className="grid md:grid-cols-2 gap-8 items-stretch bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="relative h-64 md:h-auto min-h-[280px] bg-slate-900">
            <img
              src={current.image}
              alt={current.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 text-white">
              <span className="text-xs font-medium text-slate-200">
                FitPlanner AI · Step {step + 1} of {slides.length}
              </span>
            </div>
          </div>

          <div className="p-6 md:p-10 flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-[#1769FF]/10 text-[#1769FF] flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <h1 className="mt-5 font-display text-3xl md:text-4xl font-bold text-[#101828] dark:text-white text-balance">
                {current.title}
              </h1>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                {current.body}
              </p>
            </div>

            <div className="mt-8 space-y-4">
              <div className="flex items-center gap-2">
                {slides.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Go to slide ${idx + 1}`}
                    onClick={() => setStep(idx)}
                    className={`h-2 rounded-full transition-all ${
                      idx === step
                        ? 'w-8 bg-[#1769FF]'
                        : 'w-2 bg-slate-300 dark:bg-slate-700'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-3">
                {step < slides.length - 1 ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setScreen({ type: 'profile_setup' })}
                      className="min-h-[44px] px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition"
                    >
                      Skip
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep((s) => s + 1)}
                      className="flex-1 min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-[#1769FF] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1255D6] active:scale-[0.99] transition"
                    >
                      <span>Continue</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setScreen({ type: 'profile_setup' })}
                    className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-[#1769FF] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1255D6] active:scale-[0.99] transition"
                  >
                    <span>Set Up Your Profile</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const EQUIPMENT_OPTIONS = [
  'Bodyweight Only',
  'Pull-Up Bar',
  'Dumbbells',
  'Resistance Bands',
  'Exercise Mat',
  'Jump Rope',
  'Stationary Bike',
  'Dip Station',
];

export const ProfileSetupScreen: React.FC<{ isEditing?: boolean }> = ({ isEditing = false }) => {
  const { profile, settings, saveProfile, updateSettings, setScreen, navigateTab } = useFitness();

  const initialHeightCm = profile?.heightCm ?? 175;
  const initialWeightKg = profile?.weightKg ?? 74;

  const [name, setName] = useState(profile?.name ?? '');
  const [age, setAge] = useState(profile?.age ? String(profile.age) : '28');
  const [gender, setGender] = useState(profile?.gender ?? '');
  const [selectedWeightUnit, setSelectedWeightUnit] = useState<WeightUnit>(settings.weightUnit);
  const [selectedHeightUnit, setSelectedHeightUnit] = useState<HeightUnit>(settings.heightUnit);
  const [heightInput, setHeightInput] = useState(() =>
    String(heightFromCm(initialHeightCm, settings.heightUnit))
  );
  const [heightFeet, setHeightFeet] = useState(() =>
    String(cmToFeetInches(initialHeightCm).feet)
  );
  const [heightInches, setHeightInches] = useState(() =>
    String(cmToFeetInches(initialHeightCm).inches)
  );
  const [weightInput, setWeightInput] = useState(() =>
    String(weightFromKg(initialWeightKg, settings.weightUnit))
  );
  const [experience, setExperience] = useState<ExperienceLevel>(profile?.experience ?? 'beginner');
  const [primaryGoal, setPrimaryGoal] = useState<FitnessGoalType>(
    profile?.primaryGoal ?? 'master_calisthenics'
  );
  const [equipment, setEquipment] = useState<string[]>(
    profile?.equipment ?? ['Bodyweight Only', 'Exercise Mat']
  );
  const [workoutDays, setWorkoutDays] = useState<DayOfWeek[]>(
    profile?.workoutDays ?? ['Monday', 'Tuesday', 'Thursday', 'Saturday']
  );
  const [dailyMinutes, setDailyMinutes] = useState(
    profile?.dailyMinutesAvailable ? String(profile.dailyMinutesAvailable) : '35'
  );
  const [error, setError] = useState('');

  const toggleEquipment = (item: string) => {
    setEquipment((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const toggleDay = (day: DayOfWeek) => {
    setWorkoutDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleWeightUnitSwitch = (nextUnit: WeightUnit) => {
    if (nextUnit === selectedWeightUnit) return;
    const currentNum = Number(weightInput);
    if (currentNum > 0) {
      const kg = weightToKg(currentNum, selectedWeightUnit);
      setWeightInput(String(weightFromKg(kg, nextUnit)));
    }
    setSelectedWeightUnit(nextUnit);
  };

  const handleHeightUnitSwitch = (nextUnit: HeightUnit) => {
    if (nextUnit === selectedHeightUnit) return;
    const currentCm =
      selectedHeightUnit === 'ft_in'
        ? feetInchesToCm(Number(heightFeet) || 0, Number(heightInches) || 0)
        : setupHeightToCm(Number(heightInput) || 0, selectedHeightUnit);

    if (currentCm > 0) {
      if (nextUnit === 'ft_in') {
        const { feet, inches } = cmToFeetInches(currentCm);
        setHeightFeet(String(feet));
        setHeightInches(String(inches));
      } else {
        setHeightInput(String(heightFromCm(currentCm, nextUnit)));
      }
    }
    setSelectedHeightUnit(nextUnit);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    const parsedAge = Number(age);
    const parsedHeightCm =
      selectedHeightUnit === 'ft_in'
        ? feetInchesToCm(Number(heightFeet) || 0, Number(heightInches) || 0)
        : setupHeightToCm(Number(heightInput), selectedHeightUnit);
    const parsedWeightKg = weightToKg(Number(weightInput), selectedWeightUnit);
    const parsedMins = Number(dailyMinutes);

    if (!parsedAge || parsedAge < 12 || parsedAge > 100) {
      setError('Please enter a valid age between 12 and 100.');
      return;
    }
    if (!parsedHeightCm || parsedHeightCm < 100 || parsedHeightCm > 250) {
      setError('Please enter a valid height (equivalent to 100–250 cm).');
      return;
    }
    if (!parsedWeightKg || parsedWeightKg < 30 || parsedWeightKg > 300) {
      setError('Please enter a valid weight (equivalent to 30–300 kg).');
      return;
    }

    const now = new Date().toISOString();
    const nextProfile: UserProfile = {
      id: 'primary',
      name: name.trim(),
      age: parsedAge,
      gender: gender.trim() || undefined,
      heightCm: Number(parsedHeightCm.toFixed(1)),
      weightKg: Number(parsedWeightKg.toFixed(2)),
      experience,
      primaryGoal,
      equipment: equipment.length > 0 ? equipment : ['Bodyweight Only'],
      workoutDays: workoutDays.length > 0 ? workoutDays : ['Monday', 'Wednesday', 'Friday'],
      dailyMinutesAvailable: parsedMins > 0 ? parsedMins : 30,
      onboardingCompleted: true,
      createdAt: profile?.createdAt || now,
      updatedAt: now,
    };

    await updateSettings({
      weightUnit: selectedWeightUnit,
      heightUnit: selectedHeightUnit,
    });
    await saveProfile(nextProfile);
    if (isEditing) {
      navigateTab('profile');
    } else {
      setScreen({ type: 'tab', tab: 'home' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] dark:bg-[#0B0F17] py-6 px-4 pb-24">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <p className="text-xs font-medium text-[#1769FF]">
            {isEditing ? 'Profile Settings' : 'Personalization · Stored Locally'}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#101828] dark:text-white">
            {isEditing ? 'Edit Fitness Profile' : 'Build Your Training Profile'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            No account needed. Everything saves directly on this device.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 md:p-7 space-y-6"
        >
          {error && (
            <div className="rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 px-4 py-3 text-sm text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Name *
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Alex"
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1769FF]"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Gender (optional)
              </span>
              <input
                type="text"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                placeholder="Optional"
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1769FF]"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Age *
              </span>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm tabular-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1769FF]"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Daily Workout Time (min) *
              </span>
              <input
                type="number"
                value={dailyMinutes}
                onChange={(e) => setDailyMinutes(e.target.value)}
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm tabular-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1769FF]"
              />
            </label>

            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Height *
                </span>
                <div className="flex gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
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
                      className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                        selectedHeightUnit === u.id
                          ? 'bg-white dark:bg-slate-900 text-[#1769FF] shadow-sm'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {u.label}
                    </button>
                  ))}
                </div>
              </div>
              {selectedHeightUnit === 'ft_in' ? (
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    aria-label="Height feet"
                    value={heightFeet}
                    onChange={(e) => setHeightFeet(e.target.value)}
                    placeholder="ft"
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm tabular-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1769FF]"
                  />
                  <input
                    type="number"
                    aria-label="Height inches"
                    min={0}
                    max={11}
                    value={heightInches}
                    onChange={(e) => setHeightInches(e.target.value)}
                    placeholder="in"
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm tabular-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1769FF]"
                  />
                </div>
              ) : (
                <input
                  type="number"
                  step={selectedHeightUnit === 'm' ? '0.01' : '0.5'}
                  value={heightInput}
                  onChange={(e) => setHeightInput(e.target.value)}
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm tabular-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1769FF]"
                />
              )}
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Weight ({selectedWeightUnit}) *
                </span>
                <div className="flex gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
                  {(['kg', 'lbs', 'st'] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => handleWeightUnitSwitch(u)}
                      className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                        selectedWeightUnit === u
                          ? 'bg-white dark:bg-slate-900 text-[#1769FF] shadow-sm'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="number"
                step="0.1"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm tabular-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1769FF]"
              />
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Fitness Experience
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(['beginner', 'intermediate', 'advanced'] as ExperienceLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setExperience(lvl)}
                  className={`min-h-[44px] rounded-xl text-sm font-medium capitalize border transition ${
                    experience === lvl
                      ? 'bg-[#1769FF] text-white border-[#1769FF]'
                      : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Primary Fitness Goal
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(Object.keys(GOAL_LABELS) as FitnessGoalType[]).map((goalKey) => (
                <button
                  key={goalKey}
                  type="button"
                  onClick={() => setPrimaryGoal(goalKey)}
                  className={`min-h-[44px] px-3.5 text-left rounded-xl text-sm font-medium border flex items-center justify-between transition ${
                    primaryGoal === goalKey
                      ? 'bg-[#1769FF]/10 text-[#1769FF] border-[#1769FF]'
                      : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <span>{GOAL_LABELS[goalKey]}</span>
                  {primaryGoal === goalKey && <Check className="w-4 h-4 shrink-0" />}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Available Equipment
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {EQUIPMENT_OPTIONS.map((item) => {
                const active = equipment.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleEquipment(item)}
                    className={`min-h-[44px] px-3 rounded-xl text-xs font-medium border text-left transition ${
                      active
                        ? 'bg-[#101828] dark:bg-white text-white dark:text-[#101828] border-transparent'
                        : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Preferred Workout Days
            </span>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
              {DAYS_OF_WEEK.map((day) => {
                const active = workoutDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`min-h-[44px] rounded-xl text-xs font-semibold border transition ${
                      active
                        ? 'bg-[#1769FF] text-white border-[#1769FF]'
                        : 'bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {day.slice(0, 3)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            {isEditing && (
              <button
                type="button"
                onClick={() => navigateTab('profile')}
                className="min-h-[48px] px-5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="flex-1 min-h-[48px] rounded-xl bg-[#1769FF] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1255D6] active:scale-[0.99] transition"
            >
              {isEditing ? 'Save Profile Changes' : 'Save & Enter Dashboard'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
