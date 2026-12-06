import { EXERCISES, getExerciseById } from '../data/exercises';
import { getMuscleDefinition, MUSCLE_TAXONOMY } from '../data/muscleTaxonomy';
import { DAYS_OF_WEEK } from '../data/programs';
import {
  DayOfWeek,
  EnvironmentTag,
  EquipmentFilterTag,
  Exercise,
  GoalFilterTag,
  MajorMuscleCategory,
  MuscleId,
  ScheduledExercise,
  WorkoutDaySchedule,
} from '../types/fitness';

export interface RecoveryConflict {
  adjacentDay: DayOfWeek;
  overlappingMuscles: string[];
  message: string;
}

export function getExerciseMuscleSet(exercise: Exercise): Set<MuscleId> {
  return new Set<MuscleId>(exercise.muscleIds);
}

export function getDayPrimaryMuscles(day: WorkoutDaySchedule): Set<MuscleId> {
  const set = new Set<MuscleId>();
  if (day.isRecoveryDay) return set;
  day.exercises.forEach((item) => {
    const ex = getExerciseById(item.exerciseId);
    if (!ex) return;
    ex.muscleIds.forEach((m) => set.add(m));
  });
  return set;
}

export function checkMuscleRecoveryConflicts(
  targetDay: DayOfWeek,
  targetMuscleIds: MuscleId[],
  schedules: WorkoutDaySchedule[]
): { conflicts: RecoveryConflict[]; recommendedSafeDays: DayOfWeek[] } {
  const idx = DAYS_OF_WEEK.indexOf(targetDay);
  if (idx === -1 || targetMuscleIds.length === 0) {
    return { conflicts: [], recommendedSafeDays: [] };
  }

  const targetSet = new Set<MuscleId>(
    targetMuscleIds.filter((m) => {
      const def = getMuscleDefinition(m);
      return def ? def.recoveryHours >= 36 : true;
    })
  );

  const prevDay = DAYS_OF_WEEK[(idx + 6) % 7];
  const nextDay = DAYS_OF_WEEK[(idx + 1) % 7];

  const conflicts: RecoveryConflict[] = [];

  [prevDay, nextDay].forEach((adjDay) => {
    const adjSchedule = schedules.find((s) => s.dayOfWeek === adjDay);
    if (!adjSchedule || adjSchedule.isRecoveryDay) return;
    const adjMuscles = getDayPrimaryMuscles(adjSchedule);
    const overlaps: string[] = [];
    targetSet.forEach((m) => {
      if (adjMuscles.has(m)) {
        const def = getMuscleDefinition(m);
        if (def) overlaps.push(def.name.split(' (')[0]);
      }
    });
    if (overlaps.length > 0) {
      conflicts.push({
        adjacentDay: adjDay,
        overlappingMuscles: overlaps,
        message: `${overlaps.slice(0, 3).join(', ')} also trained on ${adjDay} (${adjSchedule.title}). Allow 48h recovery between hard sessions.`,
      });
    }
  });

  // Find safest days in the week with zero consecutive-day overlap
  const recommendedSafeDays = DAYS_OF_WEEK.filter((candidateDay, cIdx) => {
    const cand = schedules.find((s) => s.dayOfWeek === candidateDay);
    if (cand && !cand.isRecoveryDay && cand.exercises.length > 0) return false;
    const cPrev = DAYS_OF_WEEK[(cIdx + 6) % 7];
    const cNext = DAYS_OF_WEEK[(cIdx + 1) % 7];
    return [cPrev, cNext].every((adj) => {
      const s = schedules.find((x) => x.dayOfWeek === adj);
      if (!s || s.isRecoveryDay) return true;
      const mSet = getDayPrimaryMuscles(s);
      for (const m of targetSet) {
        if (mSet.has(m)) return false;
      }
      return true;
    });
  });

  return { conflicts, recommendedSafeDays };
}

export interface SmartWorkoutRequest {
  title?: string;
  targetMuscles: MuscleId[];
  majorGroups: MajorMuscleCategory[];
  equipmentTags: EquipmentFilterTag[];
  environment: EnvironmentTag | 'All';
  durationMinutes: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  goal?: GoalFilterTag | 'Balanced';
}

export interface SmartWorkoutResult {
  title: string;
  muscleGroups: string[];
  targetMuscles: MuscleId[];
  durationMinutes: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  exercises: ScheduledExercise[];
  warnings: string[];
}

function getRepSchemeForDifficultyAndGoal(
  ex: Exercise,
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced',
  goal: GoalFilterTag | 'Balanced'
): { sets: number; reps: string; restSeconds: number } {
  if (ex.majorGroup === 'Cardio & Conditioning' || ex.majorGroup === 'Mobility & Flexibility') {
    return {
      sets: difficulty === 'Beginner' ? Math.max(1, ex.defaultSets - 1) : ex.defaultSets,
      reps: ex.defaultReps,
      restSeconds: ex.defaultRestSeconds,
    };
  }
  if (ex.majorGroup === 'Neck') {
    return {
      sets: difficulty === 'Beginner' ? 2 : 3,
      reps: '10–15s holds',
      restSeconds: 45,
    };
  }

  let sets = ex.defaultSets;
  let reps = ex.defaultReps;
  let restSeconds = ex.defaultRestSeconds;

  if (difficulty === 'Beginner') {
    sets = Math.max(2, Math.min(3, ex.defaultSets));
    restSeconds = Math.max(45, ex.defaultRestSeconds);
  } else if (difficulty === 'Advanced') {
    sets = Math.min(5, ex.defaultSets + 1);
  }

  if (goal === 'Strength') {
    reps = ex.isCompound ? '5–8' : '8–10';
    restSeconds = ex.isCompound ? 105 : 75;
  } else if (goal === 'Muscle Building') {
    reps = '8–12';
    restSeconds = ex.isCompound ? 75 : 60;
  } else if (goal === 'Fat Loss' || goal === 'Endurance') {
    reps = '12–16';
    restSeconds = Math.max(30, Math.min(50, restSeconds));
  }

  return { sets, reps, restSeconds };
}

function matchesEquipment(
  ex: Exercise,
  selectedEquipment: EquipmentFilterTag[],
  environment: EnvironmentTag | 'All'
): boolean {
  if (environment === 'No-Equipment') {
    return ex.environmentTags.includes('No-Equipment');
  }
  if (environment !== 'All' && !ex.environmentTags.includes(environment)) {
    return false;
  }
  if (selectedEquipment.length === 0) return true;
  return ex.equipmentTags.some((tag) => selectedEquipment.includes(tag));
}

export function buildSmartWorkout(req: SmartWorkoutRequest): SmartWorkoutResult {
  const warnings: string[] = [];

  // Derive effective target muscles from both explicit minor selections & major categories
  const resolvedMuscles = new Set<MuscleId>(req.targetMuscles);
  req.majorGroups.forEach((grp) => {
    MUSCLE_TAXONOMY.filter((m) => m.majorGroup === grp).forEach((m) => resolvedMuscles.add(m.id));
  });

  if (resolvedMuscles.size === 0) {
    ['mid_chest', 'lats', 'quadriceps', 'front_delts', 'deep_core'].forEach((m) =>
      resolvedMuscles.add(m as MuscleId)
    );
  }

  const targetList = Array.from(resolvedMuscles);

  if (req.difficulty === 'Beginner' && targetList.some((m) => m.startsWith('neck_'))) {
    warnings.push(
      'Beginner Neck Guard active: only gentle, light isometric hand-resistance drills are included (no heavy neck loading).'
    );
  }

  const difficultyRank: Record<Exercise['difficulty'], number> = {
    Beginner: 1,
    Intermediate: 2,
    Advanced: 3,
  };
  const maxRank = difficultyRank[req.difficulty];

  const desiredCount = Math.max(
    3,
    Math.min(9, Math.round(req.durationMinutes / 7.5))
  );

  // Score exercises
  const candidates = EXERCISES.filter((ex) => {
    if (difficultyRank[ex.difficulty] > maxRank && req.difficulty === 'Beginner') {
      // Allow beginner to see slightly intermediate only if nothing else exists, filtered below
      return false;
    }
    return true;
  })
    .map((ex) => {
      const primaryHits = ex.muscleIds.filter((m) => resolvedMuscles.has(m)).length;
      const secondaryHits = (ex.secondaryMuscleIds || []).filter((m) =>
        resolvedMuscles.has(m)
      ).length;
      const groupHit = req.majorGroups.includes(ex.majorGroup) ? 1 : 0;
      if (primaryHits === 0 && secondaryHits === 0 && groupHit === 0) {
        return null;
      }

      const equipOk = matchesEquipment(ex, req.equipmentTags, req.environment);
      if (!equipOk) return null;

      let score = primaryHits * 10 + secondaryHits * 3 + groupHit * 5;
      if (ex.isCompound) score += 4;
      if (req.goal && req.goal !== 'Balanced' && ex.goalTags.includes(req.goal)) {
        score += 4;
      }
      if (difficultyRank[ex.difficulty] === maxRank) score += 2;
      if (difficultyRank[ex.difficulty] > maxRank) score -= 6;

      return { ex, score };
    })
    .filter((item): item is { ex: Exercise; score: number } => Boolean(item))
    .sort((a, b) => b.score - a.score);

  // Fallback to bodyweight if equipment constraint yielded < 2 exercises
  let pool = candidates;
  if (pool.length < 3) {
    warnings.push(
      'Limited equipment matches found; bodyweight fundamentals were added to complete a balanced session.'
    );
    const fallback = EXERCISES.filter(
      (ex) =>
        ex.environmentTags.includes('No-Equipment') &&
        (ex.muscleIds.some((m) => resolvedMuscles.has(m)) ||
          req.majorGroups.includes(ex.majorGroup))
    ).map((ex) => ({ ex, score: ex.isCompound ? 8 : 5 }));
    const seen = new Set(pool.map((p) => p.ex.id));
    fallback.forEach((f) => {
      if (!seen.has(f.ex.id)) pool.push(f);
    });
  }

  // Pick exercises ensuring balanced spread across requested muscles & compound-first ordering
  const picked: Exercise[] = [];
  const coveredMuscles = new Set<MuscleId>();

  // Pass 1: Cover each requested muscle with highest-scoring exercise
  for (const mId of targetList) {
    if (picked.length >= desiredCount) break;
    const match = pool.find(
      (c) => !picked.some((p) => p.id === c.ex.id) && c.ex.muscleIds.includes(mId)
    );
    if (match) {
      picked.push(match.ex);
      match.ex.muscleIds.forEach((m) => coveredMuscles.add(m));
    }
  }

  // Pass 2: Fill remaining slots up to desiredCount with top-scored varied movements
  for (const cand of pool) {
    if (picked.length >= desiredCount) break;
    if (!picked.some((p) => p.id === cand.ex.id)) {
      picked.push(cand.ex);
    }
  }

  // Sort picked: Compounds first, then isolations, then core/cardio/mobility finishers
  picked.sort((a, b) => {
    const orderWeight = (e: Exercise) => {
      if (e.majorGroup === 'Mobility & Flexibility') return 4;
      if (e.majorGroup === 'Cardio & Conditioning') return 3;
      if (e.majorGroup === 'Core & Abs' || e.majorGroup === 'Neck') return 2;
      return e.isCompound ? 0 : 1;
    };
    return orderWeight(a) - orderWeight(b);
  });

  const goal = req.goal || 'Balanced';
  const scheduled: ScheduledExercise[] = picked.map((ex, idx) => {
    const scheme = getRepSchemeForDifficultyAndGoal(ex, req.difficulty, goal);
    return {
      instanceId: `${ex.id}-sb-${Date.now().toString(36)}-${idx}`,
      exerciseId: ex.id,
      sets: scheme.sets,
      reps: scheme.reps,
      restSeconds: scheme.restSeconds,
    };
  });

  const groupLabels = Array.from(
    new Set(
      picked.map((e) => e.majorGroup).length > 0
        ? picked.map((e) => e.majorGroup)
        : req.majorGroups
    )
  );

  const generatedTitle =
    req.title?.trim() ||
    (groupLabels.length <= 2
      ? `${groupLabels.join(' & ')} Custom Session`
      : `Smart ${groupLabels[0]} + ${groupLabels.length - 1} Focus`);

  return {
    title: generatedTitle,
    muscleGroups: groupLabels,
    targetMuscles: targetList,
    durationMinutes: req.durationMinutes,
    difficulty: req.difficulty,
    exercises: scheduled,
    warnings,
  };
}

export type PlanArchetypeId =
  | 'full_body'
  | 'upper_lower'
  | 'push_pull_legs'
  | 'bro_split'
  | 'beginner'
  | 'home'
  | 'gym'
  | 'strength'
  | 'muscle_building'
  | 'fat_loss'
  | 'mobility_recovery';

export interface PlanArchetypeMeta {
  id: PlanArchetypeId;
  name: string;
  tagline: string;
  recommendedDays: number;
  defaultGoal: GoalFilterTag | 'Balanced';
  defaultEnvironment: EnvironmentTag | 'All';
}

export const PLAN_ARCHETYPES: PlanArchetypeMeta[] = [
  {
    id: 'full_body',
    name: 'Full-Body Workout',
    tagline: 'Multi-joint sessions hitting all major movement patterns every training day.',
    recommendedDays: 3,
    defaultGoal: 'Strength',
    defaultEnvironment: 'All',
  },
  {
    id: 'upper_lower',
    name: 'Upper / Lower Split',
    tagline: 'Alternating upper-body push/pull days and lower-body strength & posterior days.',
    recommendedDays: 4,
    defaultGoal: 'Muscle Building',
    defaultEnvironment: 'All',
  },
  {
    id: 'push_pull_legs',
    name: 'Push / Pull / Legs',
    tagline: 'Chest, shoulders & triceps · Back & biceps · Quads, hamstrings, glutes & calves.',
    recommendedDays: 5,
    defaultGoal: 'Muscle Building',
    defaultEnvironment: 'All',
  },
  {
    id: 'bro_split',
    name: 'Body-Part (Bro) Split',
    tagline: 'Dedicated high-focus training days for Chest, Back, Shoulders, Arms, and Legs.',
    recommendedDays: 5,
    defaultGoal: 'Muscle Building',
    defaultEnvironment: 'Gym',
  },
  {
    id: 'beginner',
    name: 'Beginner Foundation',
    tagline: 'Low-complexity fundamentals prioritizing posture, confidence, and gentle progression.',
    recommendedDays: 3,
    defaultGoal: 'Balanced',
    defaultEnvironment: 'All',
  },
  {
    id: 'home',
    name: 'Home Workout Plan',
    tagline: 'Structured bodyweight, band & optional dumbbell split optimized for small home spaces.',
    recommendedDays: 4,
    defaultGoal: 'Muscle Building',
    defaultEnvironment: 'Home',
  },
  {
    id: 'gym',
    name: 'Complete Gym Plan',
    tagline: 'Barbell, cable, and machine progression targeting every major and minor muscle head.',
    recommendedDays: 4,
    defaultGoal: 'Muscle Building',
    defaultEnvironment: 'Gym',
  },
  {
    id: 'strength',
    name: 'Strength Training',
    tagline: 'Compound barbell and heavy bodyweight lifts in lower rep ranges with full rest.',
    recommendedDays: 4,
    defaultGoal: 'Strength',
    defaultEnvironment: 'All',
  },
  {
    id: 'muscle_building',
    name: 'Muscle-Building Hypertrophy',
    tagline: 'Balanced moderate-to-high volume across chest, lats, delts, arms, legs, and abs.',
    recommendedDays: 4,
    defaultGoal: 'Muscle Building',
    defaultEnvironment: 'All',
  },
  {
    id: 'fat_loss',
    name: 'Fat-Loss & Conditioning',
    tagline: 'Full-body resistance circuits paired with structured aerobic & interval conditioning.',
    recommendedDays: 5,
    defaultGoal: 'Fat Loss',
    defaultEnvironment: 'All',
  },
  {
    id: 'mobility_recovery',
    name: 'Mobility & Recovery Plan',
    tagline: 'Joint capsule mobility, active walking, stretching, and light core stability.',
    recommendedDays: 4,
    defaultGoal: 'Mobility',
    defaultEnvironment: 'No-Equipment',
  },
];

interface DayBlueprint {
  title: string;
  muscles: MuscleId[];
  groups: MajorMuscleCategory[];
  goal?: GoalFilterTag | 'Balanced';
}

function getSplitBlueprints(archetype: PlanArchetypeId, daysPerWeek: number): DayBlueprint[] {
  switch (archetype) {
    case 'upper_lower':
      return [
        {
          title: 'Upper Body A (Strength)',
          muscles: ['mid_chest', 'lats', 'front_delts', 'biceps', 'triceps'],
          groups: ['Chest', 'Back', 'Shoulders', 'Arms'],
        },
        {
          title: 'Lower Body A (Quad & Glute)',
          muscles: ['quadriceps', 'glutes', 'hamstrings', 'calves', 'deep_core'],
          groups: ['Legs', 'Core & Abs'],
        },
        {
          title: 'Upper Body B (Hypertrophy)',
          muscles: ['upper_chest', 'upper_back', 'side_delts', 'rear_delts', 'forearms'],
          groups: ['Chest', 'Back', 'Shoulders', 'Arms'],
        },
        {
          title: 'Lower Body B (Posterior & Hips)',
          muscles: ['hamstrings', 'glutes', 'quadriceps', 'abductors', 'lower_abs'],
          groups: ['Legs', 'Core & Abs'],
        },
        {
          title: 'Conditioning & Mobility Flush',
          muscles: ['cardio_system', 'full_body_mobility', 'rotator_cuff'],
          groups: ['Cardio & Conditioning', 'Mobility & Flexibility'],
        },
      ];
    case 'push_pull_legs':
      return [
        {
          title: 'Push (Chest, Shoulders, Triceps)',
          muscles: ['mid_chest', 'upper_chest', 'front_delts', 'side_delts', 'triceps'],
          groups: ['Chest', 'Shoulders', 'Arms'],
        },
        {
          title: 'Pull (Lats, Mid-Back, Rear Delts, Biceps)',
          muscles: ['lats', 'mid_back', 'rear_delts', 'biceps', 'forearms'],
          groups: ['Back', 'Shoulders', 'Arms'],
        },
        {
          title: 'Legs & Core',
          muscles: ['quadriceps', 'hamstrings', 'glutes', 'calves', 'deep_core'],
          groups: ['Legs', 'Core & Abs'],
        },
        {
          title: 'Upper Push / Pull Balance',
          muscles: ['lower_chest', 'upper_back', 'rotator_cuff', 'biceps', 'triceps'],
          groups: ['Chest', 'Back', 'Shoulders', 'Arms'],
        },
        {
          title: 'Lower Power & Obliques',
          muscles: ['glutes', 'hamstrings', 'adductors', 'abductors', 'obliques'],
          groups: ['Legs', 'Core & Abs'],
        },
        {
          title: 'Cardio & Joint Mobility',
          muscles: ['cardio_system', 'full_body_mobility'],
          groups: ['Cardio & Conditioning', 'Mobility & Flexibility'],
        },
      ];
    case 'bro_split':
      return [
        {
          title: 'Chest & Inner Pecs',
          muscles: ['mid_chest', 'upper_chest', 'lower_chest', 'inner_chest'],
          groups: ['Chest'],
        },
        {
          title: 'Back & Erectors',
          muscles: ['lats', 'upper_back', 'mid_back', 'lower_back', 'spinal_erectors'],
          groups: ['Back'],
        },
        {
          title: 'Shoulders & Traps',
          muscles: ['front_delts', 'side_delts', 'rear_delts', 'rotator_cuff', 'trapezius'],
          groups: ['Shoulders'],
        },
        {
          title: 'Legs (Quads, Hamstrings, Glutes, Calves)',
          muscles: ['quadriceps', 'hamstrings', 'glutes', 'calves', 'abductors'],
          groups: ['Legs'],
        },
        {
          title: 'Arms, Grip & Core',
          muscles: ['biceps', 'triceps', 'forearms', 'upper_abs', 'obliques'],
          groups: ['Arms', 'Core & Abs'],
        },
      ];
    case 'fat_loss':
      return [
        {
          title: 'Metabolic Full-Body Circuit A',
          muscles: ['quadriceps', 'mid_chest', 'lats', 'cardio_system', 'deep_core'],
          groups: ['Legs', 'Chest', 'Back', 'Cardio & Conditioning'],
          goal: 'Fat Loss',
        },
        {
          title: 'Interval Cardio & Core',
          muscles: ['cardio_system', 'lower_abs', 'obliques'],
          groups: ['Cardio & Conditioning', 'Core & Abs'],
          goal: 'Fat Loss',
        },
        {
          title: 'Upper Body Metabolic Density',
          muscles: ['mid_chest', 'upper_back', 'side_delts', 'biceps', 'triceps'],
          groups: ['Chest', 'Back', 'Shoulders', 'Arms'],
          goal: 'Fat Loss',
        },
        {
          title: 'Lower Body Burn & Conditioning',
          muscles: ['glutes', 'quadriceps', 'hamstrings', 'cardio_system'],
          groups: ['Legs', 'Cardio & Conditioning'],
          goal: 'Fat Loss',
        },
        {
          title: 'Endurance Flush & Mobility',
          muscles: ['cardio_system', 'full_body_mobility'],
          groups: ['Cardio & Conditioning', 'Mobility & Flexibility'],
          goal: 'Endurance',
        },
      ];
    case 'mobility_recovery':
      return [
        {
          title: 'Shoulder, Thoracic & Neck Reset',
          muscles: ['full_body_mobility', 'rotator_cuff', 'neck_stability'],
          groups: ['Mobility & Flexibility', 'Neck'],
          goal: 'Mobility',
        },
        {
          title: 'Hip, Hamstring & Ankle Flow',
          muscles: ['full_body_mobility', 'deep_core'],
          groups: ['Mobility & Flexibility', 'Core & Abs'],
          goal: 'Mobility',
        },
        {
          title: 'Zone 2 Walk & Spine Mobility',
          muscles: ['cardio_system', 'full_body_mobility', 'spinal_erectors'],
          groups: ['Cardio & Conditioning', 'Mobility & Flexibility'],
          goal: 'Mobility',
        },
        {
          title: 'Full-Body Stretch & Stability',
          muscles: ['full_body_mobility', 'deep_core', 'glutes'],
          groups: ['Mobility & Flexibility', 'Core & Abs'],
          goal: 'Mobility',
        },
      ];
    case 'strength':
      return [
        {
          title: 'Squat & Push Strength',
          muscles: ['quadriceps', 'mid_chest', 'front_delts', 'triceps', 'deep_core'],
          groups: ['Legs', 'Chest', 'Shoulders'],
          goal: 'Strength',
        },
        {
          title: 'Hinge & Pull Strength',
          muscles: ['hamstrings', 'glutes', 'lats', 'mid_back', 'forearms'],
          groups: ['Legs', 'Back', 'Arms'],
          goal: 'Strength',
        },
        {
          title: 'Overhead & Unilateral Power',
          muscles: ['front_delts', 'upper_chest', 'quadriceps', 'upper_back', 'obliques'],
          groups: ['Shoulders', 'Chest', 'Legs', 'Back'],
          goal: 'Strength',
        },
        {
          title: 'Posterior Chain & Lockout',
          muscles: ['glutes', 'spinal_erectors', 'lats', 'triceps', 'biceps'],
          groups: ['Back', 'Legs', 'Arms'],
          goal: 'Strength',
        },
      ];
    default:
      // full_body, beginner, home, gym, muscle_building
      if (daysPerWeek >= 4 && archetype === 'muscle_building') {
        return getSplitBlueprints('upper_lower', daysPerWeek);
      }
      return [
        {
          title: 'Full Body Foundation A',
          muscles: ['quadriceps', 'mid_chest', 'lats', 'side_delts', 'deep_core'],
          groups: ['Legs', 'Chest', 'Back', 'Shoulders', 'Core & Abs'],
        },
        {
          title: 'Full Body Posterior & Arms',
          muscles: ['hamstrings', 'glutes', 'upper_back', 'biceps', 'triceps'],
          groups: ['Legs', 'Back', 'Arms'],
        },
        {
          title: 'Full Body Power & Core',
          muscles: ['quadriceps', 'upper_chest', 'front_delts', 'lats', 'obliques'],
          groups: ['Legs', 'Chest', 'Shoulders', 'Core & Abs'],
        },
        {
          title: 'Conditioning & Joint Stability',
          muscles: ['cardio_system', 'rotator_cuff', 'abductors', 'calves'],
          groups: ['Cardio & Conditioning', 'Shoulders', 'Legs'],
        },
        {
          title: 'Upper & Core Polish',
          muscles: ['inner_chest', 'rear_delts', 'forearms', 'lower_abs'],
          groups: ['Chest', 'Shoulders', 'Arms', 'Core & Abs'],
        },
      ];
  }
}

export interface GeneratedPlanConfig {
  archetypeId: PlanArchetypeId;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  daysPerWeek: number;
  minutesPerSession: number;
  equipmentTags: EquipmentFilterTag[];
  environment: EnvironmentTag | 'All';
}

const DAY_SLOTS_BY_FREQUENCY: Record<number, number[]> = {
  2: [0, 3], // Mon, Thu
  3: [0, 2, 4], // Mon, Wed, Fri
  4: [0, 1, 3, 4], // Mon, Tue, Thu, Fri
  5: [0, 1, 2, 4, 5], // Mon, Tue, Wed, Fri, Sat
  6: [0, 1, 2, 3, 4, 5], // Mon..Sat
};

export function generateWeeklyPlan(config: GeneratedPlanConfig): WorkoutDaySchedule[] {
  const clampedDays = Math.max(2, Math.min(6, config.daysPerWeek));
  const activeIndices = DAY_SLOTS_BY_FREQUENCY[clampedDays] || DAY_SLOTS_BY_FREQUENCY[4];
  const blueprints = getSplitBlueprints(config.archetypeId, clampedDays);
  const meta = PLAN_ARCHETYPES.find((a) => a.id === config.archetypeId);
  const effectiveDiff = config.archetypeId === 'beginner' ? 'Beginner' : config.difficulty;
  const effectiveEnv =
    config.archetypeId === 'home'
      ? 'Home'
      : config.archetypeId === 'gym'
      ? 'Gym'
      : config.environment;
  const effectiveEquipment: EquipmentFilterTag[] =
    effectiveEnv === 'No-Equipment'
      ? ['Bodyweight', 'Mat']
      : config.equipmentTags.length > 0
      ? config.equipmentTags
      : effectiveEnv === 'Home'
      ? ['Bodyweight', 'Dumbbells', 'Resistance Band', 'Mat']
      : ['Bodyweight', 'Dumbbells', 'Barbell', 'Cable', 'Machine'];

  const now = new Date().toISOString();
  let bpCursor = 0;

  return DAYS_OF_WEEK.map((day, dayIdx) => {
    if (!activeIndices.includes(dayIdx)) {
      const mobilityEx = getExerciseById('flx-full-body');
      return {
        id: day,
        dayOfWeek: day,
        title: 'Recovery & Active Mobility',
        muscleGroups: ['Recovery', 'Mobility'],
        durationMinutes: 15,
        difficulty: 'Beginner',
        isRecoveryDay: true,
        exercises: mobilityEx
          ? [
              {
                instanceId: `rec-${day}-${Date.now().toString(36)}`,
                exerciseId: mobilityEx.id,
                sets: 2,
                reps: '45s',
                restSeconds: 15,
              },
            ]
          : [],
        updatedAt: now,
      };
    }

    const bp = blueprints[bpCursor % blueprints.length];
    bpCursor += 1;

    const built = buildSmartWorkout({
      title: bp.title,
      targetMuscles: bp.muscles,
      majorGroups: bp.groups,
      equipmentTags: effectiveEquipment,
      environment: effectiveEnv,
      durationMinutes: config.minutesPerSession,
      difficulty: effectiveDiff,
      goal: bp.goal || meta?.defaultGoal || 'Balanced',
    });

    return {
      id: day,
      dayOfWeek: day,
      title: built.title,
      muscleGroups: built.muscleGroups,
      durationMinutes: built.durationMinutes,
      difficulty: built.difficulty,
      isRecoveryDay: false,
      exercises: built.exercises,
      updatedAt: now,
    };
  });
}
