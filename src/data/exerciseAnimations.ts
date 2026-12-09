import { ExerciseAnimationSpec } from '../types/animation';
import { EXERCISE_ANIMATIONS_ADDONS } from './exerciseAnimationsAddons';
import { EXERCISE_ANIMATIONS_ARMS_LEGS } from './exerciseAnimationsArmsLegs';
import { EXERCISE_ANIMATIONS_CORE_MISC } from './exerciseAnimationsCoreMisc';
import { EXERCISE_ANIMATIONS_UPPER } from './exerciseAnimationsUpper';

export const EXERCISE_ANIMATIONS: Record<string, ExerciseAnimationSpec> = {
  ...EXERCISE_ANIMATIONS_UPPER,
  ...EXERCISE_ANIMATIONS_ARMS_LEGS,
  ...EXERCISE_ANIMATIONS_CORE_MISC,
  ...EXERCISE_ANIMATIONS_ADDONS,
};

const CUSTOM_ANIMATION_CACHE_KEY = 'fitplanner_custom_animations_v1';

function readCustomAnimationCache(): Record<string, ExerciseAnimationSpec> {
  if (typeof window === 'undefined' || !window.localStorage) {
    return {};
  }
  try {
    const raw = window.localStorage.getItem(CUSTOM_ANIMATION_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function registerCustomExerciseAnimation(spec: ExerciseAnimationSpec): void {
  if (!spec || !spec.exerciseId) return;
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const current = readCustomAnimationCache();
    current[spec.exerciseId] = spec;
    window.localStorage.setItem(CUSTOM_ANIMATION_CACHE_KEY, JSON.stringify(current));
  } catch {
    // Ignore local storage quota restrictions safely
  }
}

export function getExerciseAnimation(exerciseId: string): ExerciseAnimationSpec | undefined {
  if (!exerciseId) return undefined;
  if (Object.prototype.hasOwnProperty.call(EXERCISE_ANIMATIONS, exerciseId)) {
    return EXERCISE_ANIMATIONS[exerciseId];
  }
  const custom = readCustomAnimationCache();
  if (Object.prototype.hasOwnProperty.call(custom, exerciseId)) {
    return custom[exerciseId];
  }
  return undefined;
}

export function hasExerciseAnimation(exerciseId: string): boolean {
  return Boolean(getExerciseAnimation(exerciseId));
}

export function getAnimationCacheStats(): { builtInCount: number; customCachedCount: number; offlineReady: boolean } {
  const customCount = Object.keys(readCustomAnimationCache()).length;
  return {
    builtInCount: Object.keys(EXERCISE_ANIMATIONS).length,
    customCachedCount: customCount,
    offlineReady: true,
  };
}

