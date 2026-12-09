import {
  EnvironmentTag,
  EquipmentFilterTag,
  Exercise,
  ExerciseCategory,
  GoalFilterTag,
  MajorMuscleCategory,
  MuscleId,
} from '../types/fitness';
import { EXERCISE_CATALOG_ADDONS } from './exerciseCatalogAddons';
import { EXERCISE_CATALOG_PART1 } from './exerciseCatalogPart1';
import { EXERCISE_CATALOG_PART2 } from './exerciseCatalogPart2';
import { MACHINE_EXERCISES } from './machineExercises';
import { MUSCLE_TAXONOMY } from './muscleTaxonomy';

export const EXERCISES: Exercise[] = [
  ...EXERCISE_CATALOG_PART1,
  ...EXERCISE_CATALOG_PART2,
  ...EXERCISE_CATALOG_ADDONS,
  ...MACHINE_EXERCISES,
];

const EXERCISE_MAP = new Map<string, Exercise>(EXERCISES.map((ex) => [ex.id, ex]));

export function getExerciseById(id: string): Exercise | undefined {
  return EXERCISE_MAP.get(id);
}

export function getExercisesByMuscleId(muscleId: MuscleId, includeSecondary = true): Exercise[] {
  return EXERCISES.filter(
    (ex) =>
      ex.muscleIds.includes(muscleId) ||
      (includeSecondary && ex.secondaryMuscleIds?.includes(muscleId))
  );
}

export function getExercisesByMajorGroup(majorGroup: MajorMuscleCategory): Exercise[] {
  const groupMuscleIds = new Set(
    MUSCLE_TAXONOMY.filter((m) => m.majorGroup === majorGroup).map((m) => m.id)
  );
  return EXERCISES.filter(
    (ex) =>
      ex.majorGroup === majorGroup ||
      ex.muscleIds.some((mId) => groupMuscleIds.has(mId))
  );
}

export interface ExerciseFilterCriteria {
  query?: string;
  majorGroup?: MajorMuscleCategory | 'All';
  muscleId?: MuscleId | 'All';
  category?: ExerciseCategory | 'All';
  environment?: EnvironmentTag | 'All';
  equipment?: EquipmentFilterTag | 'All';
  difficulty?: Exercise['difficulty'] | 'All';
  goal?: GoalFilterTag | 'All';
}

export function filterExercises(criteria: ExerciseFilterCriteria): Exercise[] {
  const q = (criteria.query || '').trim().toLowerCase();
  const groupMuscleIds =
    criteria.majorGroup && criteria.majorGroup !== 'All'
      ? new Set(
          MUSCLE_TAXONOMY.filter((m) => m.majorGroup === criteria.majorGroup).map((m) => m.id)
        )
      : null;

  return EXERCISES.filter((ex) => {
    if (criteria.majorGroup && criteria.majorGroup !== 'All') {
      const matchesGroup =
        ex.majorGroup === criteria.majorGroup ||
        (groupMuscleIds ? ex.muscleIds.some((id) => groupMuscleIds.has(id)) : false);
      if (!matchesGroup) return false;
    }

    if (criteria.muscleId && criteria.muscleId !== 'All') {
      const matchesMuscle =
        ex.muscleIds.includes(criteria.muscleId) ||
        Boolean(ex.secondaryMuscleIds?.includes(criteria.muscleId));
      if (!matchesMuscle) return false;
    }

    if (criteria.category && criteria.category !== 'All') {
      if (ex.category !== criteria.category) return false;
    }

    if (criteria.environment && criteria.environment !== 'All') {
      if (!ex.environmentTags.includes(criteria.environment)) return false;
    }

    if (criteria.equipment && criteria.equipment !== 'All') {
      if (!ex.equipmentTags.includes(criteria.equipment)) return false;
    }

    if (criteria.difficulty && criteria.difficulty !== 'All') {
      if (ex.difficulty !== criteria.difficulty) return false;
    }

    if (criteria.goal && criteria.goal !== 'All') {
      if (!ex.goalTags.includes(criteria.goal)) return false;
    }

    if (!q) return true;

    return (
      ex.name.toLowerCase().includes(q) ||
      ex.majorGroup.toLowerCase().includes(q) ||
      ex.subGroup.toLowerCase().includes(q) ||
      ex.primaryMuscle.toLowerCase().includes(q) ||
      ex.targetMuscles.some((m) => m.toLowerCase().includes(q)) ||
      ex.secondaryMuscles.some((m) => m.toLowerCase().includes(q)) ||
      ex.equipment.toLowerCase().includes(q) ||
      ex.equipmentTags.some((t) => t.toLowerCase().includes(q))
    );
  });
}

export const ALL_ENVIRONMENT_FILTERS: EnvironmentTag[] = ['Home', 'Gym', 'No-Equipment'];

export const ALL_EQUIPMENT_FILTERS: EquipmentFilterTag[] = [
  'Bodyweight',
  'Dumbbells',
  'Barbell',
  'Cable',
  'Machine',
  'Pull-Up Bar',
  'Resistance Band',
  'Cardio Machine',
];

export const ALL_GOAL_FILTERS: GoalFilterTag[] = [
  'Strength',
  'Muscle Building',
  'Fat Loss',
  'Endurance',
  'Mobility',
];

export const ALL_DIFFICULTIES: Exercise['difficulty'][] = [
  'Beginner',
  'Intermediate',
  'Advanced',
];
