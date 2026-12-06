import { GymMachineItem, MachineCategory, MuscleId } from '../types/fitness';
import { GYM_MACHINES_PART1 } from './gymMachinesPart1';
import { GYM_MACHINES_PART2 } from './gymMachinesPart2';

export const MACHINE_CATEGORIES: MachineCategory[] = [
  'Chest Machines',
  'Back Machines',
  'Shoulder Machines',
  'Biceps Machines',
  'Triceps Machines',
  'Quadriceps Machines',
  'Hamstring Machines',
  'Glute Machines',
  'Calf Machines',
  'Inner & Outer Thigh Machines',
  'Abs & Core Machines',
  'Forearm & Grip Machines',
];

export const GYM_MACHINES: GymMachineItem[] = [
  ...GYM_MACHINES_PART1,
  ...GYM_MACHINES_PART2,
];

const MACHINE_BY_ID = new Map<string, GymMachineItem>(
  GYM_MACHINES.map((m) => [m.machineId, m])
);

const MACHINE_BY_EXERCISE_ID = new Map<string, GymMachineItem>(
  GYM_MACHINES.map((m) => [m.exerciseId, m])
);

export const ALL_MACHINE_IDS: string[] = GYM_MACHINES.map((m) => m.machineId);

export function getMachineById(machineId: string): GymMachineItem | undefined {
  return MACHINE_BY_ID.get(machineId);
}

export function getMachineByExerciseId(exerciseId: string): GymMachineItem | undefined {
  return MACHINE_BY_EXERCISE_ID.get(exerciseId);
}

/**
 * Returns all machines belonging to a given category.
 * Also links 'hip-abduction-machine' inside 'Inner & Outer Thigh Machines' cleanly without duplicating the record.
 */
export function getMachinesByCategory(category: MachineCategory): GymMachineItem[] {
  return GYM_MACHINES.filter((m) => {
    if (m.machineCategory === category) return true;
    if (category === 'Inner & Outer Thigh Machines' && m.machineId === 'hip-abduction-machine') {
      return true;
    }
    return false;
  });
}

export function getMachinesByMuscleId(
  muscleId: MuscleId,
  availableMachineIds?: string[]
): GymMachineItem[] {
  const allowed = availableMachineIds ? new Set(availableMachineIds) : null;
  return GYM_MACHINES.filter((m) => {
    if (allowed && !allowed.has(m.machineId)) return false;
    return m.muscleIds.includes(muscleId) || Boolean(m.secondaryMuscleIds?.includes(muscleId));
  });
}

export function getEffectiveAvailableMachineIds(availableMachineIds?: string[]): string[] {
  if (!availableMachineIds) return ALL_MACHINE_IDS;
  return availableMachineIds.filter((id) => MACHINE_BY_ID.has(id));
}
