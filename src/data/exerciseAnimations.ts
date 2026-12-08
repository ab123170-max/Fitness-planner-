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

export function getExerciseAnimation(exerciseId: string): ExerciseAnimationSpec | undefined {
  return EXERCISE_ANIMATIONS[exerciseId];
}
