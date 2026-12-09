import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Dumbbell,
  Flame,
  Layers,
  Play,
  Plus,
  Scale,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ExerciseAnimator } from '../components/ExerciseAnimator';
import { useFitness } from '../context/FitnessContext';
import { getExerciseById } from '../data/exercises';
import {
  ALL_MACHINE_IDS,
  getEffectiveAvailableMachineIds,
  getMachineById,
  getMachinesByCategory,
  GYM_MACHINES,
  MACHINE_CATEGORIES,
} from '../data/gymMachines';
import { DAYS_OF_WEEK } from '../data/programs';
import {
  DayOfWeek,
  ExperienceLevel,
  FitnessGoalType,
  MachineCategory,
  MachineHubSection,
  MuscleId,
} from '../types/fitness';
import { formatWeight, GOAL_LABELS, weightToKg } from '../utils/fitnessMath';
import {
  generateMachineWorkout,
  MACHINE_WORKOUT_TEMPLATES,
  MachineWorkoutTemplateId,
} from '../utils/machineGenerator';

const SECTION_TABS: { id: MachineHubSection; label: string }[] = [
  { id: 'library', label: 'Machines Library' },
  { id: 'generator', label: 'Workout Generator' },
  { id: 'tracker', label: 'Machine Tracker' },
  { id: 'equipment', label: 'My Gym Equipment' },
  { id: 'comparison', label: 'Machines vs Free Weights' },
];

const HOTEL_GYM_MACHINE_IDS = [
  'chest-press-machine',
  'lat-pulldown-machine',
  'seated-cable-row',
  'shoulder-press-machine',
  'cable-biceps-curl',
  'triceps-pushdown-cable',
  'leg-press-machine',
  'seated-leg-curl',
  'leg-extension-machine',
  'ab-crunch-machine',
  'cable-face-pulls',
];

export const GymMachinesHubScreen: React.FC<{
  initialSection?: MachineHubSection;
  initialCategory?: MachineCategory;
}> = ({ initialSection = 'library', initialCategory }) => {
  const {
    profile,
    settings,
    schedules,
    completedWorkouts,
    machineLogs,
    logMachineWorkout,
    deleteMachineLog,
    setAvailableMachines,
    updateDaySchedule,
    saveCustomWorkout,
    navigateTab,
    setScreen,
  } = useFitness();

  const [section, setSection] = useState<MachineHubSection>(initialSection);

  // Library filters
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<MachineCategory | 'All'>(
    initialCategory || 'All'
  );
  const [onlyMyGym, setOnlyMyGym] = useState(false);

  // Generator controls
  const [templateId, setTemplateId] = useState<MachineWorkoutTemplateId>('full_body');
  const [genLevel, setGenLevel] = useState<ExperienceLevel>(profile?.experience || 'beginner');
  const [genGoal, setGenGoal] = useState<FitnessGoalType>(profile?.primaryGoal || 'build_muscle');
  const [genDuration, setGenDuration] = useState<number>(profile?.dailyMinutesAvailable || 40);
  const [assignDay, setAssignDay] = useState<DayOfWeek>('Monday');
  const [showAssignRow, setShowAssignRow] = useState(false);
  const [genNotice, setGenNotice] = useState<string | null>(null);

  // Tracker controls
  const [trackerMachineId, setTrackerMachineId] = useState<string>(GYM_MACHINES[0].machineId);
  const [trackerWeight, setTrackerWeight] = useState('');
  const [trackerSets, setTrackerSets] = useState('3');
  const [trackerReps, setTrackerReps] = useState('10–12');
  const [trackerRest, setTrackerRest] = useState('60');
  const [trackerCompleted, setTrackerCompleted] = useState(true);
  const [trackerStatusMsg, setTrackerStatusMsg] = useState<string | null>(null);

  const availableIds = useMemo(
    () => getEffectiveAvailableMachineIds(settings.availableMachineIds),
    [settings.availableMachineIds]
  );
  const availableSet = useMemo(() => new Set(availableIds), [availableIds]);

  const filteredMachines = useMemo(() => {
    const base =
      selectedCategory === 'All' ? GYM_MACHINES : getMachinesByCategory(selectedCategory);
    const q = query.trim().toLowerCase();
    return base.filter((m) => {
      if (onlyMyGym && !availableSet.has(m.machineId)) return false;
      if (!q) return true;
      return (
        m.machineName.toLowerCase().includes(q) ||
        m.targetMuscle.toLowerCase().includes(q) ||
        m.secondaryMuscles.some((s) => s.toLowerCase().includes(q)) ||
        m.machineCategory.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, query, onlyMyGym, availableSet]);

  const generatedWorkout = useMemo(
    () =>
      generateMachineWorkout({
        templateId,
        availableMachineIds: settings.availableMachineIds,
        experience: genLevel,
        goal: genGoal,
        durationMinutes: genDuration,
        weightUnit: settings.weightUnit,
        completedWorkouts,
        machineLogs,
      }),
    [
      templateId,
      settings.availableMachineIds,
      genLevel,
      genGoal,
      genDuration,
      settings.weightUnit,
      completedWorkouts,
      machineLogs,
    ]
  );

  // Machine PR summary leaderboard
  const machinePrs = useMemo(() => {
    const map = new Map<string, { machineName: string; machineId: string; bestKg: number; logsCount: number }>();
    machineLogs.forEach((l) => {
      if (!l.completed) return;
      const existing = map.get(l.machineId);
      if (!existing) {
        map.set(l.machineId, {
          machineName: l.machineName,
          machineId: l.machineId,
          bestKg: l.weightKg,
          logsCount: 1,
        });
      } else {
        existing.logsCount += 1;
        if (l.weightKg > existing.bestKg) existing.bestKg = l.weightKg;
      }
    });
    return Array.from(map.values()).sort((a, b) => b.bestKg - a.bestKg);
  }, [machineLogs]);

  const sortedLogs = useMemo(
    () => [...machineLogs].sort((a, b) => (a.date > b.date ? -1 : 1)),
    [machineLogs]
  );

  const handleToggleEquipment = async (machineId: string) => {
    const current = availableIds;
    const next = current.includes(machineId)
      ? current.filter((id) => id !== machineId)
      : [...current, machineId];
    await setAvailableMachines(next);
  };

  const handleApplyGeneratedToDay = async (day: DayOfWeek) => {
    const targetDay = schedules.find((s) => s.dayOfWeek === day);
    if (!targetDay || generatedWorkout.scheduledExercises.length === 0) return;
    await updateDaySchedule({
      ...targetDay,
      title: generatedWorkout.title,
      muscleGroups: ['Gym Machines'],
      durationMinutes: generatedWorkout.durationMinutes,
      difficulty: generatedWorkout.difficulty,
      isRecoveryDay: false,
      exercises: generatedWorkout.scheduledExercises,
      updatedAt: new Date().toISOString(),
    });
    setShowAssignRow(false);
    setGenNotice(`Applied "${generatedWorkout.title}" to ${day}.`);
    setTimeout(() => setGenNotice(null), 2600);
  };

  const handleStartGeneratedNow = async () => {
    const todayDay = DAYS_OF_WEEK[(new Date().getDay() + 6) % 7];
    await handleApplyGeneratedToDay(todayDay);
    setScreen({ type: 'active_workout', dayOfWeek: todayDay });
  };

  const handleSaveGeneratedCustom = async () => {
    const muscleSet = new Set<MuscleId>();
    generatedWorkout.items.forEach((it) => it.machine.muscleIds.forEach((m) => muscleSet.add(m)));
    const now = new Date().toISOString();
    await saveCustomWorkout({
      id: `custom-mach-${Date.now()}`,
      title: generatedWorkout.title,
      muscleGroups: ['Gym Machines'],
      targetMuscles: Array.from(muscleSet),
      durationMinutes: generatedWorkout.durationMinutes,
      difficulty: generatedWorkout.difficulty,
      exercises: generatedWorkout.scheduledExercises,
      createdAt: now,
      updatedAt: now,
    });
    setGenNotice('Saved to Saved Custom Workouts.');
    setTimeout(() => setGenNotice(null), 2600);
  };

  const handleSaveTrackerEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    const machine = getMachineById(trackerMachineId);
    if (!machine) return;
    const numeric = Number(trackerWeight);
    const weightKg =
      !Number.isNaN(numeric) && numeric > 0
        ? Number(weightToKg(numeric, settings.weightUnit).toFixed(2))
        : 0;
    const saved = await logMachineWorkout({
      machineId: machine.machineId,
      exerciseId: machine.exerciseId,
      machineName: machine.machineName,
      date: new Date().toISOString(),
      weightKg,
      sets: Math.max(1, Number(trackerSets) || machine.recommendedSets),
      reps: trackerReps.trim() || machine.recommendedReps,
      restSeconds: Math.max(0, Number(trackerRest) || machine.restSeconds),
      completed: trackerCompleted,
    });
    setTrackerWeight('');
    setTrackerStatusMsg(
      saved.isPersonalBest
        ? `New Personal Best on ${machine.machineName}!`
        : `Saved ${machine.machineName} log.`
    );
    setTimeout(() => setTrackerStatusMsg(null), 3000);
  };

  const handleSelectTrackerMachine = (machineId: string) => {
    setTrackerMachineId(machineId);
    const found = getMachineById(machineId);
    if (found) {
      setTrackerSets(String(found.recommendedSets));
      setTrackerReps(found.recommendedReps);
      setTrackerRest(String(found.restSeconds));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigateTab('workouts')}
            aria-label="Back to workouts"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <p className="text-xs font-medium text-[#1769FF]">
              {GYM_MACHINES.length} Machines · {MACHINE_CATEGORIES.length} Categories ·{' '}
              {availableIds.length} In My Gym
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101828] dark:text-white">
              Gym Machine Training Module
            </h1>
          </div>
        </div>
      </div>

      {/* Horizontal Mobile-First Sub-Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {SECTION_TABS.map((t) => {
          const active = section === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSection(t.id)}
              className={`min-h-[44px] px-4 rounded-xl text-xs font-semibold border transition whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#1769FF] text-white border-[#1769FF]'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-[#1769FF]/50'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* ============================
          SECTION 1: MACHINES LIBRARY
         ============================ */}
      {section === 'library' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search chest press, lat pulldown, hip thrust, cables..."
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-10 pr-3 text-sm text-[#101828] dark:text-white"
                />
              </div>
              <button
                type="button"
                onClick={() => setOnlyMyGym((prev) => !prev)}
                className={`min-h-[44px] px-4 rounded-xl border text-xs font-semibold flex items-center gap-2 whitespace-nowrap ${
                  onlyMyGym
                    ? 'bg-[#16A34A] text-white border-[#16A34A]'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                <Settings2 className="w-4 h-4" />
                <span>In My Gym Only ({availableIds.length})</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
              <button
                type="button"
                onClick={() => setSelectedCategory('All')}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 ${
                  selectedCategory === 'All'
                    ? 'bg-[#101828] dark:bg-white text-white dark:text-[#101828] border-transparent'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                All ({GYM_MACHINES.length})
              </button>
              {MACHINE_CATEGORIES.map((cat) => {
                const count = getMachinesByCategory(cat).length;
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#1769FF] text-white border-[#1769FF]'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredMachines.map((m) => {
              const inGym = availableSet.has(m.machineId);
              const linkedEx = getExerciseById(m.exerciseId);
              return (
                <button
                  key={m.machineId}
                  type="button"
                  onClick={() =>
                    setScreen({
                      type: 'machine_detail',
                      machineId: m.machineId,
                      fromScreen: {
                        type: 'machine_hub',
                        initialSection: 'library',
                        initialCategory: selectedCategory === 'All' ? undefined : selectedCategory,
                      },
                    })
                  }
                  className="text-left bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center gap-3.5 hover:border-[#1769FF] transition"
                >
                  {linkedEx ? (
                    <ExerciseAnimator exercise={linkedEx} cardPreview />
                  ) : (
                    <div className="w-24 h-20 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0 flex items-center justify-center text-slate-400">
                      <Dumbbell className="w-5 h-5" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="text-[11px] font-medium text-[#1769FF] truncate">
                      {m.machineCategory} · {inGym ? 'In My Gym' : 'Unavailable'}
                    </div>
                    <h2 className="mt-0.5 font-semibold text-base text-[#101828] dark:text-white truncate">
                      {m.machineName}
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300 truncate">
                      {m.targetMuscle}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 font-mono-num">
                      {m.recommendedSets} × {m.recommendedReps} · Start:{' '}
                      {settings.weightUnit === 'lbs' ? m.beginnerWeightLbs : m.beginnerWeightKg}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ====================================
          SECTION 2: MACHINE WORKOUT GENERATOR
         ==================================== */}
      {section === 'generator' && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-[#1769FF]">
                  Equipment-Aware Machine Split Builder
                </p>
                <h2 className="font-display text-xl font-bold text-[#101828] dark:text-white">
                  Choose Machine Workout Focus
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSection('equipment')}
                className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#1769FF] self-start sm:self-auto whitespace-nowrap"
              >
                Edit My Gym Equipment ({availableIds.length}/{GYM_MACHINES.length})
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {MACHINE_WORKOUT_TEMPLATES.map((tpl) => {
                const active = templateId === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setTemplateId(tpl.id)}
                    className={`text-left rounded-2xl border p-3.5 transition ${
                      active
                        ? 'bg-[#1769FF] text-white border-[#1769FF]'
                        : 'bg-slate-50 dark:bg-slate-950 text-[#101828] dark:text-white border-slate-200 dark:border-slate-800 hover:border-[#1769FF]/50'
                    }`}
                  >
                    <div
                      className={`text-[11px] font-medium ${
                        active ? 'text-blue-100' : 'text-[#1769FF]'
                      }`}
                    >
                      {tpl.groupLabel}
                    </div>
                    <div className="mt-0.5 font-semibold text-sm">{tpl.label}</div>
                    <div
                      className={`mt-1 text-xs line-clamp-2 ${
                        active ? 'text-blue-50' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {tpl.description}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <label className="block">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Fitness Level
                </span>
                <select
                  value={genLevel}
                  onChange={(e) => setGenLevel(e.target.value as ExperienceLevel)}
                  className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm"
                >
                  <option value="beginner">Beginner (Manageable Starts)</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Goal Calibration
                </span>
                <select
                  value={genGoal}
                  onChange={(e) => setGenGoal(e.target.value as FitnessGoalType)}
                  className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm"
                >
                  {Object.entries(GOAL_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Duration ({genDuration} min)
                </span>
                <select
                  value={genDuration}
                  onChange={(e) => setGenDuration(Number(e.target.value))}
                  className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm"
                >
                  <option value={25}>25 min · Express (4 machines)</option>
                  <option value={40}>40 min · Standard (5 machines)</option>
                  <option value={50}>50 min · Complete (6 machines)</option>
                  <option value={65}>65 min · Extended (7 machines)</option>
                </select>
              </label>
            </div>
          </div>

          {/* Recovery Warning if target muscles are still recovering */}
          {generatedWorkout.recoveringMuscles.length > 0 && (
            <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 p-4 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                <span className="font-semibold block">
                  Recovery Check — Muscles Still Recovering
                </span>
                {generatedWorkout.recoveringMuscles
                  .map((r) => `${r.muscleName} (~${r.hoursRemaining}h left)`)
                  .join(' · ')}
                . Avoid pushing maximal weight today—use light technique sets or choose another muscle group.
              </div>
            </div>
          )}

          {/* Unavailable Machine Substitutions */}
          {generatedWorkout.unavailableNotices.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
              <h3 className="text-xs font-semibold text-[#1769FF]">
                Equipment Substitutions Applied ({generatedWorkout.unavailableNotices.length})
              </h3>
              <div className="space-y-1.5">
                {generatedWorkout.unavailableNotices.map((n, idx) => (
                  <div
                    key={idx}
                    className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300"
                  >
                    <span>
                      {n.missingMachineName} unavailable · {n.replacementLabel}
                    </span>
                    {n.alternativeExerciseId && (
                      <button
                        type="button"
                        onClick={() =>
                          setScreen({
                            type: 'exercise_detail',
                            exerciseId: n.alternativeExerciseId,
                            fromScreen: { type: 'machine_hub', initialSection: 'generator' },
                          })
                        }
                        className="font-semibold text-[#1769FF] hover:underline"
                      >
                        View {n.alternativeExerciseName}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Generated Prescription List */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#1769FF]">
                  {generatedWorkout.difficulty} · {generatedWorkout.durationMinutes} min ·{' '}
                  {generatedWorkout.items.length} Machines
                </p>
                <h3 className="font-display text-2xl font-bold text-[#101828] dark:text-white">
                  {generatedWorkout.title}
                </h3>
              </div>

              {generatedWorkout.items.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleStartGeneratedNow}
                    className="min-h-[44px] px-4 rounded-xl bg-[#1769FF] text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Start Workout</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAssignRow((prev) => !prev)}
                    className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold whitespace-nowrap"
                  >
                    Assign to Day
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveGeneratedCustom}
                    className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center gap-1 whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Save Template</span>
                  </button>
                </div>
              )}
            </div>

            {genNotice && (
              <div className="text-xs font-semibold text-[#16A34A]">{genNotice}</div>
            )}

            {showAssignRow && (
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <span className="text-xs font-semibold text-slate-500">
                  Assign to Weekday Calendar:
                </span>
                <div className="grid grid-cols-7 gap-1.5">
                  {DAYS_OF_WEEK.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => {
                        setAssignDay(d);
                        handleApplyGeneratedToDay(d);
                      }}
                      className={`min-h-[38px] rounded-xl text-xs font-semibold border ${
                        assignDay === d
                          ? 'bg-[#1769FF] text-white border-[#1769FF]'
                          : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      {d.slice(0, 3)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {generatedWorkout.items.length === 0 ? (
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-6 text-center space-y-3">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  No gym machines are currently enabled in My Gym Equipment.
                </p>
                <button
                  type="button"
                  onClick={() => setSection('equipment')}
                  className="min-h-[44px] px-4 rounded-xl bg-[#1769FF] text-white text-xs font-semibold"
                >
                  Select Your Available Machines
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {generatedWorkout.items.map((item, idx) => (
                  <button
                    key={item.machine.machineId}
                    type="button"
                    onClick={() =>
                      setScreen({
                        type: 'machine_detail',
                        machineId: item.machine.machineId,
                        fromScreen: { type: 'machine_hub', initialSection: 'generator' },
                      })
                    }
                    className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 px-2 rounded-xl transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-mono-num font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-[#101828] dark:text-white truncate">
                          {item.machine.machineName}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-num truncate">
                          {item.sets} sets × {item.reps} · {item.restSeconds}s rest · Safe Start:{' '}
                          {item.startingWeightLabel}
                        </div>
                        {item.substitutionNote && (
                          <div className="text-[11px] text-[#1769FF] mt-0.5 truncate">
                            {item.substitutionNote}
                          </div>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>
            )}

            {/* Warm-up, Cool-down & Progressive Overload Guidance */}
            <div className="grid md:grid-cols-2 gap-3 pt-2">
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1769FF]">
                  <Flame className="w-4 h-4" />
                  <span>Warm-Up & Cool-Down Routine</span>
                </div>
                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
                  {generatedWorkout.warmUpGuide.map((g, i) => (
                    <li key={`wu-${i}`}>Warm-Up: {g}</li>
                  ))}
                  {generatedWorkout.coolDownGuide.map((g, i) => (
                    <li key={`cd-${i}`}>Cool-Down: {g}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#16A34A]">
                  <Sparkles className="w-4 h-4" />
                  <span>Progressive Overload & Setup Check</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {generatedWorkout.progressiveOverloadTip} Always verify seat height, pivot dots,
                  and safety locks before pinning working weights.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================
          SECTION 3: MACHINE WORKOUT TRACKER
         ==================================== */}
      {section === 'tracker' && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-[#1769FF]">Device-Local Strength Log</p>
                <h2 className="font-display text-xl font-bold text-[#101828] dark:text-white">
                  Record Machine Workout
                </h2>
              </div>
              {trackerStatusMsg && (
                <span className="text-xs font-semibold text-[#16A34A] flex items-center gap-1">
                  <Award className="w-4 h-4" />
                  <span>{trackerStatusMsg}</span>
                </span>
              )}
            </div>

            <form onSubmit={handleSaveTrackerEntry} className="space-y-3">
              <label className="block">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Machine
                </span>
                <select
                  value={trackerMachineId}
                  onChange={(e) => handleSelectTrackerMachine(e.target.value)}
                  className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm"
                >
                  {MACHINE_CATEGORIES.map((cat) => (
                    <optgroup key={cat} label={cat}>
                      {getMachinesByCategory(cat).map((m) => (
                        <option key={m.machineId} value={m.machineId}>
                          {m.machineName}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    Weight ({settings.weightUnit})
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={trackerWeight}
                    onChange={(e) => setTrackerWeight(e.target.value)}
                    placeholder={settings.weightUnit === 'lbs' ? '45' : '20'}
                    className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm tabular-nums"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    Sets
                  </span>
                  <input
                    type="number"
                    min="1"
                    max="15"
                    value={trackerSets}
                    onChange={(e) => setTrackerSets(e.target.value)}
                    className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm tabular-nums"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    Reps
                  </span>
                  <input
                    type="text"
                    value={trackerReps}
                    onChange={(e) => setTrackerReps(e.target.value)}
                    className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    Rest (s)
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="5"
                    value={trackerRest}
                    onChange={(e) => setTrackerRest(e.target.value)}
                    className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm tabular-nums"
                  />
                </label>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={trackerCompleted}
                    onChange={(e) => setTrackerCompleted(e.target.checked)}
                    className="w-4 h-4 accent-[#1769FF]"
                  />
                  <span className="text-sm text-slate-700 dark:text-slate-300">
                    Completed full target sets
                  </span>
                </label>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-xl bg-[#1769FF] text-white text-xs font-semibold hover:bg-[#1255D6] transition"
                >
                  Save Machine Log
                </button>
              </div>
            </form>
          </div>

          {/* Personal Best Leaderboard */}
          {machinePrs.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-[#101828] dark:text-white">
                  Machine Personal Bests ({machinePrs.length})
                </h3>
                <Award className="w-5 h-5 text-[#16A34A]" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {machinePrs.map((pr) => (
                  <button
                    key={pr.machineId}
                    type="button"
                    onClick={() =>
                      setScreen({
                        type: 'machine_detail',
                        machineId: pr.machineId,
                        fromScreen: { type: 'machine_hub', initialSection: 'tracker' },
                      })
                    }
                    className="text-left rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-3.5 hover:border-[#1769FF] transition"
                  >
                    <div className="text-xs font-semibold text-[#101828] dark:text-white truncate">
                      {pr.machineName}
                    </div>
                    <div className="mt-1 font-mono-num text-sm font-bold text-[#16A34A]">
                      {pr.bestKg > 0
                        ? formatWeight(pr.bestKg, settings.weightUnit)
                        : 'Bodyweight Completed'}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {pr.logsCount} {pr.logsCount === 1 ? 'session' : 'sessions'} logged
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Complete Log History */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-base text-[#101828] dark:text-white">
                Machine Workout History ({sortedLogs.length})
              </h3>
              <Clock className="w-4 h-4 text-slate-400" />
            </div>
            {sortedLogs.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No machine workouts recorded yet. Select any machine above to log weight, sets,
                reps, and rest time.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {sortedLogs.map((log) => (
                  <div
                    key={log.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-sm text-[#101828] dark:text-white">
                          {log.machineName}
                        </span>
                        {log.isPersonalBest && (
                          <span className="text-xs font-bold text-[#16A34A]">
                            · Personal Best
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-num mt-0.5">
                        {new Date(log.date).toLocaleDateString()} ·{' '}
                        {log.weightKg > 0
                          ? formatWeight(log.weightKg, settings.weightUnit)
                          : 'Bodyweight'}{' '}
                        · {log.sets} sets × {log.reps} · {log.restSeconds}s rest ·{' '}
                        {log.completed ? 'Completed' : 'Partial'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteMachineLog(log.id)}
                      aria-label={`Delete ${log.machineName} log`}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-red-600 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ====================================
          SECTION 4: GYM EQUIPMENT SELECTOR
         ==================================== */}
      {section === 'equipment' && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#1769FF]">
                  {availableIds.length} of {GYM_MACHINES.length} Machines Enabled
                </p>
                <h2 className="font-display text-xl font-bold text-[#101828] dark:text-white">
                  My Gym Equipment Selector
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Toggle the machines available at your gym. The Machine Workout Generator only
                  prescribes enabled equipment and displays alternatives for anything unchecked.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setAvailableMachines(ALL_MACHINE_IDS)}
                  className="min-h-[40px] px-3 rounded-xl bg-[#1769FF] text-white text-xs font-semibold whitespace-nowrap"
                >
                  Select All ({GYM_MACHINES.length})
                </button>
                <button
                  type="button"
                  onClick={() => setAvailableMachines(HOTEL_GYM_MACHINE_IDS)}
                  className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold whitespace-nowrap"
                >
                  Basic / Hotel Gym
                </button>
                <button
                  type="button"
                  onClick={() => setAvailableMachines([])}
                  className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-500 whitespace-nowrap"
                >
                  Clear All
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {MACHINE_CATEGORIES.map((category) => {
              const items = getMachinesByCategory(category);
              const selectedCount = items.filter((m) => availableSet.has(m.machineId)).length;
              return (
                <div
                  key={category}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-sm text-[#101828] dark:text-white">
                      {category}
                    </h3>
                    <span className="text-xs font-mono-num text-[#1769FF] font-semibold">
                      {selectedCount}/{items.length} enabled
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {items.map((m) => {
                      const checked = availableSet.has(m.machineId);
                      const firstAltId = m.alternativeExerciseIds[0];
                      const firstAlt = firstAltId ? getExerciseById(firstAltId) : undefined;
                      return (
                        <div
                          key={`${category}-${m.machineId}`}
                          className={`rounded-xl border p-3 transition ${
                            checked
                              ? 'border-[#16A34A]/50 bg-emerald-50/40 dark:bg-emerald-950/20'
                              : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggleEquipment(m.machineId)}
                              className="flex items-center gap-2.5 text-left flex-1 min-w-0 min-h-[36px]"
                            >
                              <span
                                className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                                  checked
                                    ? 'bg-[#16A34A] border-[#16A34A] text-white'
                                    : 'border-slate-300 dark:border-slate-600'
                                }`}
                              >
                                {checked && <Check className="w-3.5 h-3.5" />}
                              </span>
                              <div className="min-w-0">
                                <div className="font-semibold text-xs sm:text-sm text-[#101828] dark:text-white truncate">
                                  {m.machineName}
                                </div>
                                <div className="text-[11px] text-slate-500 truncate">
                                  {m.targetMuscle}
                                </div>
                              </div>
                            </button>
                          </div>

                          {!checked && firstAlt && (
                            <div className="mt-2 pt-2 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2 text-[11px]">
                              <span className="text-slate-500 truncate">
                                Alternative: {firstAlt.name}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setScreen({
                                    type: 'exercise_detail',
                                    exerciseId: firstAlt.id,
                                    fromScreen: { type: 'machine_hub', initialSection: 'equipment' },
                                  })
                                }
                                className="font-semibold text-[#1769FF] shrink-0"
                              >
                                View Guide
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ===================================================
          SECTION 5: MACHINE VS FREE WEIGHTS & SAFETY GUIDE
         =================================================== */}
      {section === 'comparison' && (
        <div className="space-y-5">
          {/* Machine vs Dumbbell & Barbell Comparisons */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1769FF]">
                <Scale className="w-4 h-4" />
                <span>Machines vs Dumbbells</span>
              </div>
              <h2 className="font-display text-lg font-bold text-[#101828] dark:text-white">
                Guided Path vs Independent Stabilization
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Machines guide movement along a fixed track so beginners can focus purely on
                feeling the target muscle contract. Dumbbells challenge left-to-right balance,
                stabilizer muscles, and natural wrist/elbow angles—especially helpful for fixing
                strength imbalances once foundational control is built.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1769FF]">
                <Dumbbell className="w-4 h-4" />
                <span>Machines vs Barbells</span>
              </div>
              <h2 className="font-display text-lg font-bold text-[#101828] dark:text-white">
                Targeted Isolation vs Whole-Body Strength
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Barbell squats, presses, and rows demand heavy core bracing, coordination, and
                spotter/rack awareness to maximize systemic strength. Machines isolate specific
                muscles safely near muscular fatigue without requiring balance checks or a
                training partner.
              </p>
            </div>
          </div>

          {/* Stability & Muscle Activation Comparison Table */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#101828] dark:text-white">
              Stability, Muscle Activation & Modality Comparison
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2.5 pr-4 font-semibold">Factor</th>
                    <th className="py-2.5 pr-4 font-semibold text-[#1769FF]">Gym Machines</th>
                    <th className="py-2.5 pr-4 font-semibold">Dumbbells</th>
                    <th className="py-2.5 font-semibold">Barbells</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  <tr>
                    <td className="py-3 pr-4 font-semibold">External Stability</td>
                    <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">
                      Highest — fixed rails & pads remove balance bottleneck.
                    </td>
                    <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">
                      Low–Moderate — each arm stabilizes independently.
                    </td>
                    <td className="py-3 text-slate-600 dark:text-slate-300">
                      Moderate — full-body core & torso bracing required.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold">Target Muscle Activation</td>
                    <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">
                      Very high local tension on prime movers (especially cables & cams).
                    </td>
                    <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">
                      High target stretch + strong stabilizer recruitment.
                    </td>
                    <td className="py-3 text-slate-600 dark:text-slate-300">
                      Highest multi-joint systemic overload across multiple muscle groups.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold">Learning Curve</td>
                    <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">
                      Fastest — pin adjustment takes seconds; beginner-safe.
                    </td>
                    <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">
                      Moderate — requires posture awareness.
                    </td>
                    <td className="py-3 text-slate-600 dark:text-slate-300">
                      Steepest — technique coaching & rack safety essential.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Advantages & Disadvantages */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#16A34A]">
                <CheckCircle2 className="w-4 h-4" />
                <span>Advantages of Gym Machines</span>
              </div>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300 list-disc pl-5">
                <li>Fast weight changes via stack pins make drop sets and circuits effortless.</li>
                <li>Constant cable and cam resistance through full range of motion.</li>
                <li>Built-in safety catches reduce crush risk when training solo.</li>
                <li>Supports joint-friendly rehab and targeted weak-point muscle isolation.</li>
              </ul>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-600 dark:text-amber-400">
                <AlertTriangle className="w-4 h-4" />
                <span>Disadvantages & Limitations</span>
              </div>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300 list-disc pl-5">
                <li>Fixed bar paths may feel unnatural if seat height or pivot pins are misadjusted.</li>
                <li>Less balance, ankle/hip stability, and deep core stabilizer carryover.</li>
                <li>Busy machines require waiting or substituting alternatives during peak hours.</li>
              </ul>
            </div>
          </div>

          {/* Beginner Transition Roadmap + Section 9 Safety & Progression */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1769FF]">
              <Layers className="w-4 h-4" />
              <span>When to Use Machines vs Introduce Free Weights</span>
            </div>
            <div className="grid md:grid-cols-2 gap-4 text-sm text-slate-600 dark:text-slate-300">
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-4 space-y-1.5">
                <h3 className="font-semibold text-[#101828] dark:text-white">
                  Weeks 1–6: Start With Machines
                </h3>
                <p>
                  Beginners should rely heavily on selectorized machines when learning movement
                  patterns, returning after time off, training solo without a spotter, or isolating
                  recovering joints. Start with manageable pin weights where all 10–12 reps stay crisp.
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-4 space-y-1.5">
                <h3 className="font-semibold text-[#101828] dark:text-white">
                  Weeks 6+: Introduce Free Weights Gradually
                </h3>
                <p>
                  Once you perform 3 weeks of pain-free machine reps with steady breathing and
                  consistent posture, layer in 1–2 foundational dumbbell or barbell movements early
                  in your workout (such as goblet squats or dumbbell presses) while keeping machines
                  to finish muscles safely.
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#16A34A] mb-2">
                <ShieldCheck className="w-4 h-4" />
                <span>Safety & Progressive Overload Rules</span>
              </div>
              <ul className="grid sm:grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300 list-disc pl-5">
                <li>
                  <strong>Never force heavy weights:</strong> Stop short of joint pain or bouncing
                  plates; strict 2-second lowering control beats ego loading.
                </li>
                <li>
                  <strong>Bad setup warning:</strong> Always align joint creases (knees, elbows,
                  shoulders) directly with the colored pivot cam dot and lock pins flat.
                </li>
                <li>
                  <strong>Progressive overload:</strong> Hit top target reps across every set for
                  two consecutive sessions before moving the pin down by one plate.
                </li>
                <li>
                  <strong>Warm-up, cool-down & recovery days:</strong> Complete a light warm-up set
                  before working loads and allow 48–72 hours of recovery before blasting the same
                  muscle heavily again.
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
