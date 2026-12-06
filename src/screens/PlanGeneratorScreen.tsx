import React, { useMemo, useState } from 'react';
import { ArrowLeft, CalendarCheck, Check, Sparkles } from 'lucide-react';
import { useFitness } from '../context/FitnessContext';
import {
  ALL_DIFFICULTIES,
  ALL_ENVIRONMENT_FILTERS,
  ALL_EQUIPMENT_FILTERS,
  getExerciseById,
} from '../data/exercises';
import { EnvironmentTag, EquipmentFilterTag } from '../types/fitness';
import {
  generateWeeklyPlan,
  PLAN_ARCHETYPES,
  PlanArchetypeId,
} from '../utils/workoutGenerator';

export const PlanGeneratorScreen: React.FC = () => {
  const { profile, applyWeeklySchedules, navigateTab } = useFitness();

  const initialEnv: EnvironmentTag | 'All' =
    profile?.equipment?.every((e) => e.toLowerCase().includes('bodyweight'))
      ? 'Home'
      : 'All';

  const [archetypeId, setArchetypeId] = useState<PlanArchetypeId>('upper_lower');
  const [difficulty, setDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>(
    profile?.experience === 'advanced'
      ? 'Advanced'
      : profile?.experience === 'intermediate'
      ? 'Intermediate'
      : 'Beginner'
  );
  const [daysPerWeek, setDaysPerWeek] = useState<number>(
    Math.max(2, Math.min(6, profile?.workoutDays?.length || 4))
  );
  const [minutesPerSession, setMinutesPerSession] = useState<number>(
    profile?.dailyMinutesAvailable || 45
  );
  const [environment, setEnvironment] = useState<EnvironmentTag | 'All'>(initialEnv);
  const [equipmentTags, setEquipmentTags] = useState<EquipmentFilterTag[]>([
    'Bodyweight',
    'Dumbbells',
    'Barbell',
    'Cable',
    'Pull-Up Bar',
  ]);
  const [applied, setApplied] = useState(false);

  const selectedMeta =
    PLAN_ARCHETYPES.find((a) => a.id === archetypeId) || PLAN_ARCHETYPES[0];

  const handleSelectArchetype = (id: PlanArchetypeId) => {
    setArchetypeId(id);
    const meta = PLAN_ARCHETYPES.find((a) => a.id === id);
    if (meta) {
      setDaysPerWeek(meta.recommendedDays);
      if (meta.defaultEnvironment !== 'All') {
        setEnvironment(meta.defaultEnvironment);
      }
    }
  };

  const toggleEquipment = (eq: EquipmentFilterTag) => {
    setEquipmentTags((prev) =>
      prev.includes(eq) ? prev.filter((x) => x !== eq) : [...prev, eq]
    );
  };

  const previewSchedules = useMemo(() => {
    return generateWeeklyPlan({
      archetypeId,
      difficulty,
      daysPerWeek,
      minutesPerSession,
      equipmentTags,
      environment,
    });
  }, [archetypeId, difficulty, daysPerWeek, minutesPerSession, equipmentTags, environment]);

  const handleApplyPlan = async () => {
    await applyWeeklySchedules(previewSchedules, `custom-${archetypeId}`);
    setApplied(true);
    setTimeout(() => {
      navigateTab('workouts');
    }, 550);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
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
          <p className="text-xs font-medium text-[#1769FF]">
            11 Evidence-Based Split Archetypes · Works 100% Offline
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101828] dark:text-white">
            Workout Plan Generator
          </h1>
        </div>
      </div>

      {/* 11 Split Archetypes */}
      <div className="space-y-2.5">
        <h2 className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          1. Choose Plan Style
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {PLAN_ARCHETYPES.map((arch) => {
            const active = archetypeId === arch.id;
            return (
              <button
                key={arch.id}
                type="button"
                onClick={() => handleSelectArchetype(arch.id)}
                className={`text-left rounded-2xl p-3.5 border transition ${
                  active
                    ? 'bg-[#1769FF] text-white border-[#1769FF]'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-[#1769FF]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm">{arch.name}</span>
                  <span
                    className={`text-[11px] font-mono-num ${
                      active ? 'text-blue-100' : 'text-slate-400'
                    }`}
                  >
                    {arch.recommendedDays}d/wk
                  </span>
                </div>
                <p
                  className={`mt-1 text-xs leading-snug ${
                    active ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {arch.tagline}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Configuration Controls */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Experience Level
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {ALL_DIFFICULTIES.map((lvl) => (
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
                  {lvl.slice(0, 3)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Days / Week: <span className="font-mono-num">{daysPerWeek}</span>
            </span>
            <div className="grid grid-cols-5 gap-1.5">
              {[2, 3, 4, 5, 6].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDaysPerWeek(d)}
                  className={`min-h-[40px] rounded-xl text-xs font-mono-num font-semibold border ${
                    daysPerWeek === d
                      ? 'bg-[#101828] dark:bg-white text-white dark:text-[#101828] border-transparent'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {d}d
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Session Length: <span className="font-mono-num">{minutesPerSession} min</span>
            </span>
            <div className="grid grid-cols-4 gap-1.5">
              {[25, 35, 45, 60].map((min) => (
                <button
                  key={min}
                  type="button"
                  onClick={() => setMinutesPerSession(min)}
                  className={`min-h-[40px] rounded-xl text-xs font-mono-num font-semibold border ${
                    minutesPerSession === min
                      ? 'bg-[#101828] dark:bg-white text-white dark:text-[#101828] border-transparent'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {min}m
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 pt-1">
          <div>
            <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Training Environment
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(['All', ...ALL_ENVIRONMENT_FILTERS] as const).map((env) => (
                <button
                  key={env}
                  type="button"
                  onClick={() => setEnvironment(env)}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-medium border ${
                    environment === env
                      ? 'bg-[#1769FF] text-white border-[#1769FF]'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {env === 'All' ? 'Home & Gym' : env}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Available Equipment
            </span>
            <div className="flex flex-wrap gap-1.5">
              {ALL_EQUIPMENT_FILTERS.map((eq) => {
                const active = equipmentTags.includes(eq);
                return (
                  <button
                    key={eq}
                    type="button"
                    onClick={() => toggleEquipment(eq)}
                    className={`min-h-[36px] px-2.5 rounded-lg text-xs font-medium border ${
                      active
                        ? 'bg-[#101828] dark:bg-white text-white dark:text-[#101828] border-transparent'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {eq}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Live 7-Day Preview */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-[#101828] dark:text-white">
              7-Day Plan Preview · {selectedMeta.name}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Automatically balances compound volume, accessory muscles, and recovery spacing.
            </p>
          </div>
          <button
            type="button"
            onClick={handleApplyPlan}
            className={`min-h-[46px] px-5 rounded-xl text-sm font-semibold flex items-center gap-2 transition whitespace-nowrap ${
              applied
                ? 'bg-[#16A34A] text-white'
                : 'bg-[#1769FF] text-white hover:bg-[#1255D6]'
            }`}
          >
            {applied ? (
              <>
                <Check className="w-4 h-4" />
                <span>Applied to Weekly Calendar</span>
              </>
            ) : (
              <>
                <CalendarCheck className="w-4 h-4" />
                <span>Apply 7-Day Plan</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {previewSchedules.map((day) => (
            <div
              key={day.dayOfWeek}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#1769FF]">{day.dayOfWeek}</span>
                <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
                  {day.isRecoveryDay ? 'Recovery' : `${day.durationMinutes} min · ${day.difficulty}`}
                </span>
              </div>
              <div className="font-semibold text-base text-[#101828] dark:text-white">
                {day.title}
              </div>
              {day.isRecoveryDay ? (
                <p className="text-xs text-[#16A34A]">
                  Scheduled rest & light full-body mobility recovery.
                </p>
              ) : (
                <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                  {day.exercises.map((item) => {
                    const ex = getExerciseById(item.exerciseId);
                    if (!ex) return null;
                    return (
                      <li key={item.instanceId} className="flex items-center justify-between gap-2">
                        <span className="truncate">{ex.name}</span>
                        <span className="font-mono-num text-slate-500 shrink-0">
                          {item.sets} × {item.reps}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={handleApplyPlan}
          className="w-full min-h-[48px] rounded-xl bg-[#16A34A] text-white text-sm font-semibold flex items-center justify-center gap-2"
        >
          <Sparkles className="w-4 h-4" />
          <span>{applied ? 'Plan Active in Calendar!' : 'Save & Replace Current Weekly Schedule'}</span>
        </button>
      </div>
    </div>
  );
};
