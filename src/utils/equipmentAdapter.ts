import { EXERCISES, getExerciseById } from '../data/exercises';
import { EquipmentFilterTag, Exercise, ScheduledExercise, WorkoutDaySchedule } from '../types/fitness';

export const CANONICAL_EQUIPMENT_MODES = [
  'Bodyweight Only',
  'Dumbbells',
  'Barbells',
  'Resistance Bands',
  'Pull-Up Bar',
  'Gym Machines',
  'Complete Gym Equipment',
] as const;

export type CanonicalEquipmentMode = (typeof CANONICAL_EQUIPMENT_MODES)[number];

/**
 * Converts user's selected profile equipment strings into allowed Exercise['equipmentTags'].
 */
export function resolveAllowedEquipmentTags(selectedEquipment: string[]): Set<EquipmentFilterTag> {
  const normalized = new Set(selectedEquipment.map((e) => e.toLowerCase().trim()));
  const allowed = new Set<EquipmentFilterTag>(['Bodyweight', 'Mat']);

  if (normalized.size === 0 || normalized.has('complete gym equipment')) {
    return new Set<EquipmentFilterTag>([
      'Bodyweight',
      'Mat',
      'Dumbbells',
      'Barbell',
      'Resistance Band',
      'Pull-Up Bar',
      'Machine',
      'Cable',
      'Cardio Machine',
    ]);
  }

  for (const raw of normalized) {
    if (raw.includes('dumbbell')) allowed.add('Dumbbells');
    if (raw.includes('barbell')) allowed.add('Barbell');
    if (raw.includes('band')) allowed.add('Resistance Band');
    if (raw.includes('pull-up') || raw.includes('pullup')) allowed.add('Pull-Up Bar');
    if (raw.includes('machine') || raw.includes('gym')) {
      allowed.add('Machine');
      allowed.add('Cable');
      allowed.add('Cardio Machine');
    }
    if (raw.includes('treadmill') || raw.includes('stationary bike')) {
      allowed.add('Cardio Machine');
    }
    if (raw.includes('bench')) allowed.add('Dumbbells');
  }

  return allowed;
}

export function isExerciseSupportedByEquipment(
  exercise: Exercise,
  allowedTags: Set<EquipmentFilterTag>
): boolean {
  // Exercise is available if at least its primary gear requirements are met or it only needs bodyweight/mat
  if (
    exercise.equipmentTags.every(
      (tag) => tag === 'Bodyweight' || tag === 'Mat' || allowedTags.has(tag)
    )
  ) {
    return true;
  }
  // Hybrid exercises (e.g. Pull-Up Bar + Bodyweight) are allowed if the key gear tag is present
  return exercise.equipmentTags.some(
    (tag) => tag !== 'Bodyweight' && tag !== 'Mat' && allowedTags.has(tag)
  );
}

/**
 * Explicit movement-pattern substitutes when user lacks specific equipment.
 */
const EQUIPMENT_SWAP_PREFERENCES: Record<string, string[]> = {
  'chest-bench-press': ['str-chest-press', 'cal-pushups', 'mach-chest-press'],
  'chest-incline-bench-press': ['chest-incline-db-press', 'chest-decline-pushups', 'mach-incline-chest-press'],
  'chest-decline-bench-press': ['chest-incline-pushups', 'cal-dips', 'mach-decline-chest-press'],
  'chest-cable-crossover': ['chest-fly', 'cal-pushups', 'chest-diamond-pushups'],
  'chest-pec-deck': ['chest-fly', 'cal-pushups'],
  'str-chest-press': ['cal-pushups', 'chest-diamond-pushups'],
  'chest-incline-db-press': ['chest-decline-pushups', 'cal-pushups'],
  'chest-fly': ['cal-pushups', 'chest-diamond-pushups'],
  'cal-pullups': ['back-lat-pulldown', 'str-db-row', 'back-superman-hold', 'back-reverse-snow-angels'],
  'cal-chinups': ['back-close-grip-pulldown', 'str-bicep-curls', 'back-reverse-snow-angels'],
  'back-barbell-row': ['str-db-row', 'back-seated-cable-row', 'back-reverse-snow-angels', 'back-superman-hold'],
  'back-lat-pulldown': ['cal-pullups', 'str-db-row', 'back-reverse-snow-angels'],
  'back-seated-cable-row': ['str-db-row', 'back-barbell-row', 'back-reverse-snow-angels'],
  'back-tbar-row': ['str-db-row', 'back-barbell-row', 'back-superman-hold'],
  'back-straight-arm-pulldown': ['back-superman-hold', 'back-reverse-snow-angels'],
  'str-barbell-overhead-press': ['str-shoulder-press', 'shd-ytw-raises', 'cal-planks'],
  'str-shoulder-press': ['shd-front-raises', 'shd-ytw-raises', 'cal-pushups'],
  'shd-lateral-raises': ['shd-ytw-raises', 'cal-planks'],
  'shd-face-pulls': ['shd-rear-delt-fly', 'shd-ytw-raises', 'back-reverse-snow-angels'],
  'str-bicep-curls': ['cal-chinups', 'arm-hammer-curls', 'back-reverse-snow-angels'],
  'arm-hammer-curls': ['str-bicep-curls', 'cal-chinups', 'arm-dead-hangs'],
  'arm-triceps-pushdowns': ['str-tricep-ext', 'chest-diamond-pushups', 'cal-dips'],
  'arm-skull-crushers': ['str-tricep-ext', 'chest-diamond-pushups'],
  'str-tricep-ext': ['chest-diamond-pushups', 'cal-dips'],
  'str-barbell-back-squat': ['leg-goblet-squats', 'cal-squats', 'mach-leg-press', 'cal-lunges'],
  'str-conventional-deadlift': ['str-rdl', 'leg-glute-bridges', 'back-superman-hold'],
  'str-rdl': ['leg-glute-bridges', 'leg-nordic-curls', 'back-superman-hold'],
  'leg-extensions': ['cal-squats', 'cal-lunges', 'leg-bulgarian-split-squats'],
  'leg-curls': ['leg-nordic-curls', 'leg-glute-bridges'],
  'leg-hip-thrusts': ['leg-glute-bridges', 'leg-sumo-squats'],
  'car-treadmill-incline-walk': ['car-walking', 'car-stair-climbing', 'car-high-knees'],
  'car-treadmill-intervals': ['car-running', 'car-high-knees', 'cal-burpees'],
  'car-cycling': ['car-running', 'car-jumping-jacks', 'car-high-knees'],
  'car-rowing': ['cal-burpees', 'car-mountain-climbers', 'car-shadow-boxing'],
  'car-jump-rope': ['car-jumping-jacks', 'car-high-knees'],
  'cal-muscle-up-prep': ['cal-pullups', 'cal-plyo-pushups', 'cal-pushups'],
  'cal-front-lever-tuck': ['core-hollow-holds', 'cal-planks', 'back-superman-hold'],
  'func-kettlebell-swing': ['leg-glute-bridges', 'cal-squats', 'cal-burpees'],
};

export interface EquipmentAdaptationResult {
  exercise: Exercise;
  swappedFromName?: string;
}

export function findEquipmentEquivalent(
  exerciseId: string,
  selectedEquipment: string[],
  usedIds: Set<string> = new Set()
): EquipmentAdaptationResult | null {
  const original = getExerciseById(exerciseId);
  if (!original) return null;

  const allowed = resolveAllowedEquipmentTags(selectedEquipment);
  if (isExerciseSupportedByEquipment(original, allowed)) {
    return { exercise: original };
  }

  const preferredIds = EQUIPMENT_SWAP_PREFERENCES[exerciseId] || [];
  for (const candidateId of preferredIds) {
    if (usedIds.has(candidateId)) continue;
    const candidate = getExerciseById(candidateId);
    if (candidate && isExerciseSupportedByEquipment(candidate, allowed)) {
      return { exercise: candidate, swappedFromName: original.name };
    }
  }

  // Fallback: match majorGroup + same primary muscleId
  const primaryMuscle = original.muscleIds[0];
  const fallbackSameMuscle = EXERCISES.find(
    (ex) =>
      ex.id !== original.id &&
      !usedIds.has(ex.id) &&
      ex.majorGroup === original.majorGroup &&
      (!primaryMuscle || ex.muscleIds.includes(primaryMuscle)) &&
      isExerciseSupportedByEquipment(ex, allowed)
  );
  if (fallbackSameMuscle) {
    return { exercise: fallbackSameMuscle, swappedFromName: original.name };
  }

  // Broader fallback: same majorGroup bodyweight/available
  const fallbackSameGroup = EXERCISES.find(
    (ex) =>
      ex.id !== original.id &&
      !usedIds.has(ex.id) &&
      ex.majorGroup === original.majorGroup &&
      isExerciseSupportedByEquipment(ex, allowed)
  );
  if (fallbackSameGroup) {
    return { exercise: fallbackSameGroup, swappedFromName: original.name };
  }

  return { exercise: original };
}

export function adaptScheduledExercisesToEquipment(
  items: ScheduledExercise[],
  selectedEquipment: string[]
): { exercises: ScheduledExercise[]; swapCount: number; swaps: Array<{ from: string; to: string }> } {
  const usedIds = new Set<string>();
  const swaps: Array<{ from: string; to: string }> = [];

  const adapted = items.map((item) => {
    const match = findEquipmentEquivalent(item.exerciseId, selectedEquipment, usedIds);
    if (!match) return item;
    usedIds.add(match.exercise.id);
    if (match.swappedFromName && match.exercise.id !== item.exerciseId) {
      swaps.push({ from: match.swappedFromName, to: match.exercise.name });
      return {
        ...item,
        exerciseId: match.exercise.id,
        reps: item.reps || match.exercise.defaultReps,
      };
    }
    return item;
  });

  return {
    exercises: adapted,
    swapCount: swaps.length,
    swaps,
  };
}

export function adaptWeekScheduleToEquipment(
  schedules: WorkoutDaySchedule[],
  selectedEquipment: string[]
): { schedules: WorkoutDaySchedule[]; totalSwaps: number } {
  let totalSwaps = 0;
  const now = new Date().toISOString();
  const next = schedules.map((day) => {
    const mainRes = adaptScheduledExercisesToEquipment(day.exercises, selectedEquipment);
    const warmRes = day.warmupExercises
      ? adaptScheduledExercisesToEquipment(day.warmupExercises, selectedEquipment)
      : undefined;
    const coolRes = day.cooldownExercises
      ? adaptScheduledExercisesToEquipment(day.cooldownExercises, selectedEquipment)
      : undefined;
    totalSwaps += mainRes.swapCount + (warmRes?.swapCount || 0) + (coolRes?.swapCount || 0);
    return {
      ...day,
      warmupExercises: warmRes?.exercises ?? day.warmupExercises,
      exercises: mainRes.exercises,
      cooldownExercises: coolRes?.exercises ?? day.cooldownExercises,
      updatedAt: now,
    };
  });

  return { schedules: next, totalSwaps };
}
