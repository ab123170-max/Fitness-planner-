import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BookmarkCheck,
  CalendarCheck,
  Check,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useFitness } from '../context/FitnessContext';
import {
  ALL_DIFFICULTIES,
  ALL_ENVIRONMENT_FILTERS,
  ALL_EQUIPMENT_FILTERS,
  ALL_GOAL_FILTERS,
  EXERCISES,
  getExerciseById,
} from '../data/exercises';
import { MAJOR_MUSCLE_GROUPS, MUSCLE_TAXONOMY } from '../data/muscleTaxonomy';
import { DAYS_OF_WEEK } from '../data/programs';
import {
  DayOfWeek,
  EnvironmentTag,
  EquipmentFilterTag,
  GoalFilterTag,
  MajorMuscleCategory,
  MuscleId,
  SavedCustomWorkout,
  ScheduledExercise,
} from '../types/fitness';
import {
  buildSmartWorkout,
  checkMuscleRecoveryConflicts,
} from '../utils/workoutGenerator';

export const SmartWorkoutBuilderScreen: React.FC<{
  dayOfWeek?: DayOfWeek;
  editCustomId?: string;
  initialMuscles?: MuscleId[];
}> = ({ dayOfWeek, editCustomId, initialMuscles }) => {
  const {
    profile,
    schedules,
    customWorkouts,
    saveCustomWorkout,
    updateDaySchedule,
    navigateTab,
    setScreen,
  } = useFitness();

  const existingCustom = editCustomId
    ? customWorkouts.find((c) => c.id === editCustomId)
    : undefined;

  const defaultEquip: EquipmentFilterTag[] = useMemo(() => {
    const profEq = profile?.equipment || [];
    const mapped: EquipmentFilterTag[] = ['Bodyweight'];
    if (profEq.some((e) => e.toLowerCase().includes('dumbbell'))) mapped.push('Dumbbells');
    if (profEq.some((e) => e.toLowerCase().includes('barbell'))) mapped.push('Barbell');
    if (profEq.some((e) => e.toLowerCase().includes('pull-up'))) mapped.push('Pull-Up Bar');
    if (profEq.some((e) => e.toLowerCase().includes('band'))) mapped.push('Resistance Band');
    return mapped.length > 1 ? mapped : ['Bodyweight', 'Dumbbells'];
  }, [profile]);

  const [title, setTitle] = useState(existingCustom?.title || '');
  const [targetDay, setTargetDay] = useState<DayOfWeek | 'TemplateOnly'>(
    dayOfWeek || 'TemplateOnly'
  );
  const [selectedGroups, setSelectedGroups] = useState<MajorMuscleCategory[]>(
    existingCustom
      ? (existingCustom.muscleGroups.filter((g) =>
          MAJOR_MUSCLE_GROUPS.includes(g as MajorMuscleCategory)
        ) as MajorMuscleCategory[])
      : initialMuscles && initialMuscles.length > 0
      ? []
      : ['Chest', 'Back']
  );
  const [selectedMuscles, setSelectedMuscles] = useState<MuscleId[]>(
    existingCustom?.targetMuscles || initialMuscles || []
  );
  const [equipmentTags, setEquipmentTags] = useState<EquipmentFilterTag[]>(defaultEquip);
  const [environment, setEnvironment] = useState<EnvironmentTag | 'All'>('All');
  const [durationMinutes, setDurationMinutes] = useState<number>(
    existingCustom?.durationMinutes || profile?.dailyMinutesAvailable || 40
  );
  const [difficulty, setDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>(
    existingCustom?.difficulty ||
      (profile?.experience === 'advanced'
        ? 'Advanced'
        : profile?.experience === 'intermediate'
        ? 'Intermediate'
        : 'Beginner')
  );
  const [goal, setGoal] = useState<GoalFilterTag | 'Balanced'>('Balanced');

  const [exercises, setExercises] = useState<ScheduledExercise[]>(
    existingCustom?.exercises || []
  );
  const [warnings, setWarnings] = useState<string[]>([]);
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);
  const [showAddPicker, setShowAddPicker] = useState(false);
  const [pickerQuery, setPickerQuery] = useState('');

  // Derive active muscle IDs for recovery conflict inspection
  const activeMuscleIds = useMemo(() => {
    const set = new Set<MuscleId>(selectedMuscles);
    selectedGroups.forEach((grp) => {
      MUSCLE_TAXONOMY.filter((m) => m.majorGroup === grp).forEach((m) => set.add(m.id));
    });
    exercises.forEach((item) => {
      const ex = getExerciseById(item.exerciseId);
      ex?.muscleIds.forEach((m) => set.add(m));
    });
    return Array.from(set);
  }, [selectedMuscles, selectedGroups, exercises]);

  const recoveryCheck = useMemo(() => {
    if (targetDay === 'TemplateOnly') {
      return { conflicts: [], recommendedSafeDays: [] };
    }
    return checkMuscleRecoveryConflicts(targetDay, activeMuscleIds, schedules);
  }, [targetDay, activeMuscleIds, schedules]);

  const toggleGroup = (grp: MajorMuscleCategory) => {
    setSelectedGroups((prev) =>
      prev.includes(grp) ? prev.filter((g) => g !== grp) : [...prev, grp]
    );
  };

  const toggleMuscle = (mId: MuscleId) => {
    setSelectedMuscles((prev) =>
      prev.includes(mId) ? prev.filter((m) => m !== mId) : [...prev, mId]
    );
  };

  const toggleEquipment = (eq: EquipmentFilterTag) => {
    setEquipmentTags((prev) =>
      prev.includes(eq) ? prev.filter((x) => x !== eq) : [...prev, eq]
    );
  };

  const handleGenerate = () => {
    const built = buildSmartWorkout({
      title,
      targetMuscles: selectedMuscles,
      majorGroups: selectedGroups,
      equipmentTags,
      environment,
      durationMinutes,
      difficulty,
      goal,
    });
    if (!title.trim()) {
      setTitle(built.title);
    }
    setExercises(built.exercises);
    setWarnings(built.warnings);
  };

  const moveExercise = (index: number, dir: -1 | 1) => {
    const nextIdx = index + dir;
    if (nextIdx < 0 || nextIdx >= exercises.length) return;
    const copy = [...exercises];
    const [moved] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, moved);
    setExercises(copy);
  };

  const updateExerciseField = (
    instanceId: string,
    patch: Partial<ScheduledExercise>
  ) => {
    setExercises((prev) =>
      prev.map((ex) => (ex.instanceId === instanceId ? { ...ex, ...patch } : ex))
    );
  };

  const removeExercise = (instanceId: string) => {
    setExercises((prev) => prev.filter((ex) => ex.instanceId !== instanceId));
  };

  const quickAddExercise = (exerciseId: string) => {
    const ex = getExerciseById(exerciseId);
    if (!ex) return;
    setExercises((prev) => [
      ...prev,
      {
        instanceId: `${ex.id}-manual-${Date.now().toString(36)}`,
        exerciseId: ex.id,
        sets: ex.defaultSets,
        reps: ex.defaultReps,
        restSeconds: ex.defaultRestSeconds,
      },
    ]);
    setShowAddPicker(false);
    setPickerQuery('');
  };

  const handleSaveCustomTemplate = async () => {
    if (exercises.length === 0) return;
    const resolvedGroups = Array.from(
      new Set(
        exercises
          .map((item) => getExerciseById(item.exerciseId)?.majorGroup)
          .filter((x): x is MajorMuscleCategory => Boolean(x))
      )
    );
    const now = new Date().toISOString();
    const record: SavedCustomWorkout = {
      id: existingCustom?.id || `cw-${Date.now().toString(36)}`,
      title:
        title.trim() ||
        (resolvedGroups.length > 0
          ? `${resolvedGroups.slice(0, 2).join(' & ')} Custom Routine`
          : 'Custom Routine'),
      muscleGroups: resolvedGroups.length > 0 ? resolvedGroups : ['Full Body'],
      targetMuscles: activeMuscleIds,
      durationMinutes,
      difficulty,
      exercises,
      createdAt: existingCustom?.createdAt || now,
      updatedAt: now,
    };
    await saveCustomWorkout(record);
    setSavedFeedback('Saved to Custom Workouts on device');
    setTimeout(() => setSavedFeedback(null), 2200);
  };

  const handleSaveAndApplyToDay = async () => {
    if (exercises.length === 0) return;
    await handleSaveCustomTemplate();
    if (targetDay !== 'TemplateOnly') {
      const existingDay = schedules.find((s) => s.dayOfWeek === targetDay);
      if (existingDay) {
        const resolvedGroups = Array.from(
          new Set(
            exercises
              .map((item) => getExerciseById(item.exerciseId)?.majorGroup)
              .filter((x): x is MajorMuscleCategory => Boolean(x))
          )
        );
        await updateDaySchedule({
          ...existingDay,
          title:
            title.trim() ||
            (resolvedGroups.length > 0
              ? `${resolvedGroups.slice(0, 2).join(' & ')} Session`
              : `${targetDay} Custom Workout`),
          muscleGroups: resolvedGroups.length > 0 ? resolvedGroups : ['Full Body'],
          durationMinutes,
          difficulty,
          isRecoveryDay: false,
          exercises,
          updatedAt: new Date().toISOString(),
        });
        setScreen({ type: 'workout_detail', dayOfWeek: targetDay });
        return;
      }
    }
    navigateTab('workouts');
  };

  const filteredPickerExercises = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    if (!q) return EXERCISES.slice(0, 30);
    return EXERCISES.filter(
      (ex) =>
        ex.name.toLowerCase().includes(q) ||
        ex.majorGroup.toLowerCase().includes(q) ||
        ex.subGroup.toLowerCase().includes(q) ||
        ex.equipment.toLowerCase().includes(q)
    ).slice(0, 30);
  }, [pickerQuery]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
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
              Muscle-Specific Routine Architect
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101828] dark:text-white">
              Smart Workout Builder
            </h1>
          </div>
        </div>
      </div>

      {/* Builder Controls Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Workout Name (optional)
            </span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Upper Chest & Rear Delts Builder"
              className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Schedule Weekday (for recovery check & assign)
            </span>
            <select
              value={targetDay}
              onChange={(e) => setTargetDay(e.target.value as DayOfWeek | 'TemplateOnly')}
              className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm"
            >
              <option value="TemplateOnly">Save as Template Only</option>
              {DAYS_OF_WEEK.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Recovery Conflict Alert */}
        {recoveryCheck.conflicts.length > 0 && (
          <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 p-4 space-y-2">
            <div className="flex items-start gap-2.5 text-amber-900 dark:text-amber-200 text-xs">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold">Back-to-Back Muscle Recovery Alert</p>
                {recoveryCheck.conflicts.map((c) => (
                  <p key={c.adjacentDay}>{c.message}</p>
                ))}
                {recoveryCheck.recommendedSafeDays.length > 0 && (
                  <div className="pt-1 flex flex-wrap items-center gap-1.5">
                    <span>Best recovery days:</span>
                    {recoveryCheck.recommendedSafeDays.map((safe) => (
                      <button
                        key={safe}
                        type="button"
                        onClick={() => setTargetDay(safe)}
                        className="px-2.5 py-1 rounded-lg bg-amber-200/70 dark:bg-amber-900 text-amber-950 dark:text-amber-100 font-semibold"
                      >
                        Switch to {safe}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Major Muscle Categories */}
        <div>
          <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
            1. Select Major Muscle Categories
          </span>
          <div className="flex flex-wrap gap-1.5">
            {MAJOR_MUSCLE_GROUPS.map((grp) => {
              const active = selectedGroups.includes(grp);
              return (
                <button
                  key={grp}
                  type="button"
                  onClick={() => toggleGroup(grp)}
                  className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold border transition ${
                    active
                      ? 'bg-[#1769FF] text-white border-[#1769FF]'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {grp}
                </button>
              );
            })}
          </div>
        </div>

        {/* Specific Major & Minor Sub-Muscles */}
        <div>
          <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
            2. Pinpoint Specific Minor & Major Muscles (optional)
          </span>
          <div className="max-h-44 overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-3 flex flex-wrap gap-1.5">
            {MUSCLE_TAXONOMY.map((m) => {
              const active = selectedMuscles.includes(m.id);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => toggleMuscle(m.id)}
                  className={`min-h-[34px] px-2.5 rounded-lg text-xs font-medium border transition ${
                    active
                      ? 'bg-[#101828] dark:bg-white text-white dark:text-[#101828] border-transparent'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {m.name.split(' (')[0]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Equipment & Environment */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
              3. Available Equipment
            </span>
            <div className="flex flex-wrap gap-1.5">
              {ALL_EQUIPMENT_FILTERS.map((eq) => {
                const active = equipmentTags.includes(eq);
                return (
                  <button
                    key={eq}
                    type="button"
                    onClick={() => toggleEquipment(eq)}
                    className={`min-h-[34px] px-2.5 rounded-lg text-xs font-medium border ${
                      active
                        ? 'bg-[#1769FF] text-white border-[#1769FF]'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {eq}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <label className="block">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Environment
                </span>
                <select
                  value={environment}
                  onChange={(e) => setEnvironment(e.target.value as EnvironmentTag | 'All')}
                  className="mt-1 w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-xs font-medium"
                >
                  <option value="All">Any Environment</option>
                  {ALL_ENVIRONMENT_FILTERS.map((env) => (
                    <option key={env} value={env}>
                      {env}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Goal Emphasis
                </span>
                <select
                  value={goal}
                  onChange={(e) => setGoal(e.target.value as GoalFilterTag | 'Balanced')}
                  className="mt-1 w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-xs font-medium"
                >
                  <option value="Balanced">Balanced</option>
                  {ALL_GOAL_FILTERS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Duration: <span className="font-mono-num">{durationMinutes} min</span>
                </span>
                <div className="flex gap-1">
                  {[20, 30, 45, 60].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setDurationMinutes(m)}
                      className={`flex-1 min-h-[36px] rounded-lg text-xs font-mono-num font-semibold border ${
                        durationMinutes === m
                          ? 'bg-[#101828] dark:bg-white text-white dark:text-[#101828] border-transparent'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Difficulty
                </span>
                <div className="grid grid-cols-3 gap-1">
                  {ALL_DIFFICULTIES.map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setDifficulty(lvl)}
                      className={`min-h-[36px] rounded-lg text-[11px] font-semibold border ${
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
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGenerate}
          className="w-full min-h-[48px] rounded-xl bg-[#1769FF] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#1255D6] transition"
        >
          <Sparkles className="w-4 h-4" />
          <span>Generate Smart Workout Queue</span>
        </button>
      </div>

      {/* Builder Warnings */}
      {warnings.length > 0 && (
        <div className="rounded-2xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 p-4 text-xs text-blue-900 dark:text-blue-200 space-y-1">
          {warnings.map((w, i) => (
            <p key={i}>{w}</p>
          ))}
        </div>
      )}

      {/* Editable Workout Queue */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-[#101828] dark:text-white">
            Workout Exercises ({exercises.length})
          </h2>
          <button
            type="button"
            onClick={() => setShowAddPicker((prev) => !prev)}
            className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Manually</span>
          </button>
        </div>

        {showAddPicker && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={pickerQuery}
                onChange={(e) => setPickerQuery(e.target.value)}
                placeholder="Search any of the 115 exercises to insert..."
                className="w-full min-h-[42px] pl-9 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
              />
            </div>
            <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {filteredPickerExercises.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => quickAddExercise(ex.id)}
                  className="w-full py-2.5 px-2 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-lg"
                >
                  <div>
                    <div className="text-sm font-semibold text-[#101828] dark:text-white">
                      {ex.name}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {ex.majorGroup} · {ex.subGroup} · {ex.equipment}
                    </div>
                  </div>
                  <Plus className="w-4 h-4 text-[#1769FF]" />
                </button>
              ))}
            </div>
          </div>
        )}

        {exercises.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 text-center space-y-2">
            <SlidersHorizontal className="w-7 h-7 text-slate-400 mx-auto" />
            <p className="text-sm font-semibold text-[#101828] dark:text-white">
              Ready to assemble your custom session
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Select target muscles above and tap &ldquo;Generate Smart Workout Queue&rdquo; or add
              exercises manually.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {exercises.map((item, idx) => {
              const ex = getExerciseById(item.exerciseId);
              if (!ex) return null;
              return (
                <div
                  key={item.instanceId}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-[#1769FF]">
                        #{idx + 1} · {ex.majorGroup} · {ex.subGroup}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setScreen({
                            type: 'exercise_detail',
                            exerciseId: ex.id,
                            fromScreen: {
                              type: 'smart_builder',
                              dayOfWeek,
                              editCustomId,
                            },
                          })
                        }
                        className="font-semibold text-base text-[#101828] dark:text-white text-left hover:text-[#1769FF]"
                      >
                        {ex.name}
                      </button>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {ex.primaryMuscle} · {ex.equipment}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveExercise(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Move up"
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveExercise(idx, 1)}
                        disabled={idx === exercises.length - 1}
                        aria-label="Move down"
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeExercise(item.instanceId)}
                        aria-label="Remove"
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <label className="block">
                      <span className="text-[11px] text-slate-500">Sets</span>
                      <input
                        type="number"
                        min={1}
                        max={10}
                        value={item.sets}
                        onChange={(e) =>
                          updateExerciseField(item.instanceId, {
                            sets: Math.max(1, Number(e.target.value) || 1),
                          })
                        }
                        className="mt-1 w-full min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 text-sm font-mono-num"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[11px] text-slate-500">Reps / Hold</span>
                      <input
                        type="text"
                        value={item.reps}
                        onChange={(e) =>
                          updateExerciseField(item.instanceId, { reps: e.target.value })
                        }
                        className="mt-1 w-full min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 text-sm"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[11px] text-slate-500">Rest (s)</span>
                      <input
                        type="number"
                        min={0}
                        step={5}
                        value={item.restSeconds}
                        onChange={(e) =>
                          updateExerciseField(item.instanceId, {
                            restSeconds: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="mt-1 w-full min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 text-sm font-mono-num"
                      />
                    </label>
                  </div>
                </div>
              );
            })}

            {savedFeedback && (
              <div className="rounded-xl bg-[#16A34A]/15 text-[#16A34A] px-4 py-2.5 text-xs font-semibold flex items-center gap-2">
                <Check className="w-4 h-4" />
                <span>{savedFeedback}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={handleSaveCustomTemplate}
                className="min-h-[48px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold flex items-center justify-center gap-2"
              >
                <BookmarkCheck className="w-4 h-4 text-[#1769FF]" />
                <span>Save Custom Template</span>
              </button>
              <button
                type="button"
                onClick={handleSaveAndApplyToDay}
                className="min-h-[48px] rounded-xl bg-[#16A34A] text-white text-sm font-semibold flex items-center justify-center gap-2"
              >
                <CalendarCheck className="w-4 h-4" />
                <span>
                  {targetDay !== 'TemplateOnly'
                    ? `Save & Apply to ${targetDay}`
                    : 'Save & Return to Planner'}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
