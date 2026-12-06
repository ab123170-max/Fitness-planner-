import { getExerciseById } from '../data/exercises';
import { getEffectiveAvailableMachineIds, getMachineById, GYM_MACHINES } from '../data/gymMachines';
import { getMuscleDefinition, MUSCLE_TAXONOMY } from '../data/muscleTaxonomy';
import {
  CompletedWorkout,
  ExperienceLevel,
  FitnessGoalType,
  GymMachineItem,
  MachineWorkoutRecord,
  MuscleId,
  ScheduledExercise,
  WeightUnit,
} from '../types/fitness';

export type MachineWorkoutTemplateId =
  | 'full_body'
  | 'upper_body'
  | 'lower_body'
  | 'chest_triceps'
  | 'back_biceps'
  | 'shoulders'
  | 'legs'
  | 'ppl_push'
  | 'ppl_pull'
  | 'ppl_legs'
  | 'beginner_machine'
  | 'muscle_building';

export interface MachineTemplateDefinition {
  id: MachineWorkoutTemplateId;
  label: string;
  groupLabel: string;
  description: string;
  preferredMachineIds: string[];
  targetMuscleIds: MuscleId[];
}

export const MACHINE_WORKOUT_TEMPLATES: MachineTemplateDefinition[] = [
  {
    id: 'full_body',
    label: 'Full-Body Machine Workout',
    groupLabel: 'Total Body · Compound & Balanced',
    description: 'Balanced chest press, vertical pull, leg press, leg curl, shoulder press, and machine core.',
    preferredMachineIds: [
      'chest-press-machine',
      'lat-pulldown-machine',
      'leg-press-machine',
      'seated-leg-curl',
      'shoulder-press-machine',
      'ab-crunch-machine',
    ],
    targetMuscleIds: ['mid_chest', 'lats', 'quadriceps', 'hamstrings', 'front_delts', 'upper_abs'],
  },
  {
    id: 'upper_body',
    label: 'Upper-Body Machine Workout',
    groupLabel: 'Chest, Back, Shoulders & Arms',
    description: 'Guided upper push and pull movements plus arm and posture isolations.',
    preferredMachineIds: [
      'chest-press-machine',
      'seated-cable-row',
      'shoulder-press-machine',
      'lat-pulldown-machine',
      'pec-deck-machine',
      'biceps-curl-machine',
      'triceps-pushdown-cable',
    ],
    targetMuscleIds: ['mid_chest', 'mid_back', 'front_delts', 'lats', 'biceps', 'triceps'],
  },
  {
    id: 'lower_body',
    label: 'Lower-Body Machine Workout',
    groupLabel: 'Quads, Hamstrings, Glutes & Calves',
    description: 'Leg press compound strength backed by hamstrings, glute abduction, and calves.',
    preferredMachineIds: [
      'leg-press-machine',
      'seated-leg-curl',
      'leg-extension-machine',
      'hip-thrust-machine',
      'hip-abduction-machine',
      'standing-calf-raise-machine',
    ],
    targetMuscleIds: ['quadriceps', 'hamstrings', 'glutes', 'abductors', 'calves'],
  },
  {
    id: 'chest_triceps',
    label: 'Chest & Triceps Machine Workout',
    groupLabel: 'Push Focus',
    description: 'Flat and incline machine presses, pec deck chest isolation, and cable/machine triceps.',
    preferredMachineIds: [
      'chest-press-machine',
      'incline-chest-press-machine',
      'pec-deck-machine',
      'triceps-pushdown-cable',
      'overhead-cable-extension',
      'assisted-dip-machine',
    ],
    targetMuscleIds: ['mid_chest', 'upper_chest', 'inner_chest', 'triceps'],
  },
  {
    id: 'back_biceps',
    label: 'Back & Biceps Machine Workout',
    groupLabel: 'Pull Focus',
    description: 'Width and thickness pulls with chest support plus strict biceps curl isolation.',
    preferredMachineIds: [
      'lat-pulldown-machine',
      'chest-supported-row-machine',
      'seated-cable-row',
      'straight-arm-pulldown',
      'biceps-curl-machine',
      'low-pulley-hammer-curl',
    ],
    targetMuscleIds: ['lats', 'mid_back', 'upper_back', 'biceps', 'forearms'],
  },
  {
    id: 'shoulders',
    label: 'Shoulder Machine Workout',
    groupLabel: '3D Delts & Rotator Cuff Health',
    description: 'Front, side, and rear delts paired with posture-safe cable external rotation.',
    preferredMachineIds: [
      'shoulder-press-machine',
      'lateral-raise-machine',
      'reverse-pec-deck',
      'cable-face-pulls',
      'cable-external-rotation',
    ],
    targetMuscleIds: ['front_delts', 'side_delts', 'rear_delts', 'rotator_cuff', 'upper_back'],
  },
  {
    id: 'legs',
    label: 'Leg Machine Workout',
    groupLabel: 'Complete Lower-Body Development',
    description: 'Comprehensive machine squat/press, knee flexion/extension, inner/outer thigh, and soleus calves.',
    preferredMachineIds: [
      'leg-press-machine',
      'hack-squat-machine',
      'leg-extension-machine',
      'lying-leg-curl',
      'hip-adduction-machine',
      'hip-abduction-machine',
      'seated-calf-raise-machine',
    ],
    targetMuscleIds: ['quadriceps', 'hamstrings', 'glutes', 'adductors', 'abductors', 'calves'],
  },
  {
    id: 'ppl_push',
    label: 'Machine PPL — Push Day',
    groupLabel: 'Push / Pull / Legs Split',
    description: 'Machine Push day targeting chest, front/side delts, and triceps.',
    preferredMachineIds: [
      'chest-press-machine',
      'incline-chest-press-machine',
      'shoulder-press-machine',
      'lateral-raise-machine',
      'pec-deck-machine',
      'triceps-pushdown-cable',
    ],
    targetMuscleIds: ['mid_chest', 'upper_chest', 'front_delts', 'side_delts', 'triceps'],
  },
  {
    id: 'ppl_pull',
    label: 'Machine PPL — Pull Day',
    groupLabel: 'Push / Pull / Legs Split',
    description: 'Machine Pull day covering vertical lats, horizontal rows, rear delts, and biceps.',
    preferredMachineIds: [
      'lat-pulldown-machine',
      'seated-cable-row',
      'assisted-pull-up-machine',
      'rear-delt-fly-machine',
      'preacher-curl-machine',
      'cable-wrist-curls',
    ],
    targetMuscleIds: ['lats', 'mid_back', 'rear_delts', 'biceps', 'forearms'],
  },
  {
    id: 'ppl_legs',
    label: 'Machine PPL — Legs Day',
    groupLabel: 'Push / Pull / Legs Split',
    description: 'Machine Legs day combining hip thrusts, leg press, leg curls, extensions, and calves.',
    preferredMachineIds: [
      'smith-machine-squat',
      'leg-press-machine',
      'seated-leg-curl',
      'hip-thrust-machine',
      'leg-extension-machine',
      'standing-calf-raise-machine',
    ],
    targetMuscleIds: ['quadriceps', 'hamstrings', 'glutes', 'calves'],
  },
  {
    id: 'beginner_machine',
    label: 'Beginner Machine Workout',
    groupLabel: 'Guided Low-Impact Foundation',
    description: 'Gentle selectorized pin machines only—simple seat setup, joint support, and safe starting weights.',
    preferredMachineIds: [
      'chest-press-machine',
      'lat-pulldown-machine',
      'leg-press-machine',
      'seated-leg-curl',
      'shoulder-press-machine',
      'ab-crunch-machine',
    ],
    targetMuscleIds: ['mid_chest', 'lats', 'quadriceps', 'hamstrings', 'front_delts', 'upper_abs'],
  },
  {
    id: 'muscle_building',
    label: 'Muscle-Building Machine Workout',
    groupLabel: 'Hypertrophy Tension & Volume',
    description: 'Higher-volume cable and cam-guided hypertrophy exercises maximizing constant tension.',
    preferredMachineIds: [
      'incline-chest-press-machine',
      'chest-supported-row-machine',
      'cable-chest-fly',
      'lateral-raise-machine',
      'hack-squat-machine',
      'lying-leg-curl',
      'preacher-curl-machine',
      'overhead-cable-extension',
    ],
    targetMuscleIds: ['upper_chest', 'mid_back', 'side_delts', 'quadriceps', 'hamstrings', 'biceps', 'triceps'],
  },
];

export interface MachineMuscleRecovery {
  muscleId: MuscleId;
  muscleName: string;
  isRecovering: boolean;
  hoursRemaining: number;
  lastTrainedAt: string | null;
}

export interface GeneratedMachineExerciseItem {
  machine: GymMachineItem;
  sets: number;
  reps: string;
  restSeconds: number;
  startingWeightLabel: string;
  substitutionNote?: string;
}

export interface UnavailableSubstitutionNotice {
  missingMachineName: string;
  replacementLabel: string;
  alternativeExerciseId: string;
  alternativeExerciseName: string;
}

export interface GeneratedMachineWorkout {
  templateId: MachineWorkoutTemplateId;
  title: string;
  durationMinutes: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  items: GeneratedMachineExerciseItem[];
  scheduledExercises: ScheduledExercise[];
  unavailableNotices: UnavailableSubstitutionNotice[];
  recoveringMuscles: MachineMuscleRecovery[];
  warmUpGuide: string[];
  coolDownGuide: string[];
  progressiveOverloadTip: string;
}

export function computeMuscleRecoveryMap(
  completedWorkouts: CompletedWorkout[],
  machineLogs: MachineWorkoutRecord[],
  nowMs: number = Date.now()
): Record<MuscleId, MachineMuscleRecovery> {
  const lastHitMap = new Map<MuscleId, number>();

  completedWorkouts.forEach((wk) => {
    const wkMs = new Date(wk.date).getTime();
    if (Number.isNaN(wkMs)) return;
    wk.exercises.forEach((logged) => {
      if (logged.skipped || logged.completedSets <= 0) return;
      const ex = getExerciseById(logged.exerciseId);
      if (!ex) return;
      ex.muscleIds.forEach((mId) => {
        const prev = lastHitMap.get(mId) || 0;
        if (wkMs > prev) lastHitMap.set(mId, wkMs);
      });
    });
  });

  machineLogs.forEach((mlog) => {
    if (!mlog.completed) return;
    const mMs = new Date(mlog.date).getTime();
    if (Number.isNaN(mMs)) return;
    const machine = getMachineById(mlog.machineId);
    if (!machine) return;
    machine.muscleIds.forEach((mId) => {
      const prev = lastHitMap.get(mId) || 0;
      if (mMs > prev) lastHitMap.set(mId, mMs);
    });
  });

  const out = {} as Record<MuscleId, MachineMuscleRecovery>;
  MUSCLE_TAXONOMY.forEach((def) => {
    const lastMs = lastHitMap.get(def.id);
    if (!lastMs) {
      out[def.id] = {
        muscleId: def.id,
        muscleName: def.name,
        isRecovering: false,
        hoursRemaining: 0,
        lastTrainedAt: null,
      };
      return;
    }
    const elapsedHours = (nowMs - lastMs) / (1000 * 60 * 60);
    const remaining = Math.max(0, Math.ceil(def.recoveryHours - elapsedHours));
    out[def.id] = {
      muscleId: def.id,
      muscleName: def.name,
      isRecovering: remaining > 0,
      hoursRemaining: remaining,
      lastTrainedAt: new Date(lastMs).toISOString(),
    };
  });
  return out;
}

export function generateMachineWorkout(params: {
  templateId: MachineWorkoutTemplateId;
  availableMachineIds?: string[];
  experience: ExperienceLevel;
  goal: FitnessGoalType;
  durationMinutes: number;
  weightUnit: WeightUnit;
  completedWorkouts: CompletedWorkout[];
  machineLogs: MachineWorkoutRecord[];
}): GeneratedMachineWorkout {
  const template =
    MACHINE_WORKOUT_TEMPLATES.find((t) => t.id === params.templateId) ||
    MACHINE_WORKOUT_TEMPLATES[0];

  const availableSet = new Set(getEffectiveAvailableMachineIds(params.availableMachineIds));
  const recoveryMap = computeMuscleRecoveryMap(params.completedWorkouts, params.machineLogs);

  const maxItems =
    params.durationMinutes <= 25
      ? 4
      : params.durationMinutes <= 40
      ? 5
      : params.durationMinutes <= 55
      ? 6
      : 7;

  const chosenMachines: GeneratedMachineExerciseItem[] = [];
  const usedIds = new Set<string>();
  const unavailableNotices: UnavailableSubstitutionNotice[] = [];

  // Build candidate slots honoring user's selected equipment strictly
  for (const prefId of template.preferredMachineIds) {
    if (chosenMachines.length >= maxItems) break;
    const pref = getMachineById(prefId);
    if (!pref) continue;

    // Check recovery: if all primary muscles for this machine are recovering and another fresh machine exists in same workout, note it
    const primaryRecovering = pref.muscleIds.every((m) => recoveryMap[m]?.isRecovering);

    let chosen: GymMachineItem | undefined;
    let substitutionNote: string | undefined;

    if (availableSet.has(pref.machineId)) {
      chosen = pref;
      if (primaryRecovering) {
        substitutionNote = 'Recently trained muscle — keep weight light & focus on clean tempo.';
      }
    } else {
      // Find another available machine targeting the same primary muscle group
      const candidate = GYM_MACHINES.find(
        (m) =>
          availableSet.has(m.machineId) &&
          !usedIds.has(m.machineId) &&
          m.muscleIds.some((mid) => pref.muscleIds.includes(mid))
      );
      if (candidate) {
        chosen = candidate;
        substitutionNote = `Substituted for unavailable ${pref.machineName}.`;
      }

      // Record non-machine/alternative guidance for the missing machine
      const altId = pref.alternativeExerciseIds.find((aid) => Boolean(getExerciseById(aid))) || '';
      const altEx = altId ? getExerciseById(altId) : undefined;
      unavailableNotices.push({
        missingMachineName: pref.machineName,
        replacementLabel: candidate
          ? `Replaced with ${candidate.machineName}`
          : altEx
          ? `Suggested Alternative: ${altEx.name}`
          : 'No machine match selected',
        alternativeExerciseId: altEx?.id || '',
        alternativeExerciseName: altEx?.name || pref.machineName,
      });
    }

    if (chosen && !usedIds.has(chosen.machineId)) {
      usedIds.add(chosen.machineId);
      chosenMachines.push(
        calibrateMachinePrescription(chosen, params.experience, params.goal, params.weightUnit, substitutionNote)
      );
    }
  }

  // If user selected only a tiny set of machines and we still have slots below maxItems, fill with available non-recovering machines targeting template muscles first, then any available
  if (chosenMachines.length < Math.min(4, availableSet.size)) {
    const extras = GYM_MACHINES.filter((m) => availableSet.has(m.machineId) && !usedIds.has(m.machineId))
      .sort((a, b) => {
        const aTarget = a.muscleIds.some((mid) => template.targetMuscleIds.includes(mid)) ? 0 : 1;
        const bTarget = b.muscleIds.some((mid) => template.targetMuscleIds.includes(mid)) ? 0 : 1;
        if (aTarget !== bTarget) return aTarget - bTarget;
        const aRec = a.muscleIds.every((mid) => recoveryMap[mid]?.isRecovering) ? 1 : 0;
        const bRec = b.muscleIds.every((mid) => recoveryMap[mid]?.isRecovering) ? 1 : 0;
        return aRec - bRec;
      });

    for (const extra of extras) {
      if (chosenMachines.length >= maxItems) break;
      usedIds.add(extra.machineId);
      chosenMachines.push(
        calibrateMachinePrescription(
          extra,
          params.experience,
          params.goal,
          params.weightUnit,
          'Added from your available gym machines.'
        )
      );
    }
  }

  const recoveringMuscles = template.targetMuscleIds
    .map((mId) => recoveryMap[mId])
    .filter((rec): rec is MachineMuscleRecovery => Boolean(rec && rec.isRecovering));

  const difficulty: 'Beginner' | 'Intermediate' | 'Advanced' =
    params.templateId === 'beginner_machine'
      ? 'Beginner'
      : params.experience === 'beginner'
      ? 'Beginner'
      : params.experience === 'intermediate'
      ? 'Intermediate'
      : 'Advanced';

  const scheduledExercises: ScheduledExercise[] = chosenMachines.map((item, idx) => ({
    instanceId: `${item.machine.exerciseId}-${Date.now().toString(36)}-${idx}`,
    exerciseId: item.machine.exerciseId,
    sets: item.sets,
    reps: item.reps,
    restSeconds: item.restSeconds,
  }));

  const progressiveOverloadTip =
    params.experience === 'beginner'
      ? 'Beginner Overload Rule: Stick to manageable starting weights for Weeks 1–2. Only increase by 1 pin (2.5–5 kg / 5–10 lbs) once you complete all target reps smoothly without joint discomfort.'
      : params.goal === 'improve_strength'
      ? 'Strength Overload Rule: Work in the 6–10 rep range with 90s rests; once you hit top reps on all sets cleanly, advance 1 stack increment next week.'
      : 'Hypertrophy Overload Rule: Control the 2–3 second lowering (eccentric) phase on every rep; add 1–2 reps per set weekly before raising the weight pin.';

  return {
    templateId: template.id,
    title: template.label,
    durationMinutes: params.durationMinutes,
    difficulty,
    items: chosenMachines,
    scheduledExercises,
    unavailableNotices,
    recoveringMuscles,
    warmUpGuide: [
      '3–5 minutes brisk incline walking, cycling, or light dynamic arm/hip swings to raise joint temperature.',
      'Perform 1 light warm-up set (50% of working pin weight for 10–12 smooth reps) on your first two machines to verify seat alignment and movement range.',
    ],
    coolDownGuide: [
      '2–3 minutes slow nasal breathing to lower heart rate.',
      'Hold 20–30 second gentle stretches for each muscle trained today (e.g., doorway chest stretch, child pose for lats, standing quad/hamstring stretch).',
    ],
    progressiveOverloadTip,
  };
}

function calibrateMachinePrescription(
  machine: GymMachineItem,
  experience: ExperienceLevel,
  goal: FitnessGoalType,
  weightUnit: WeightUnit,
  substitutionNote?: string
): GeneratedMachineExerciseItem {
  let sets = machine.recommendedSets;
  let reps = machine.recommendedReps;
  let restSeconds = machine.restSeconds;

  if (experience === 'beginner') {
    sets = Math.min(3, machine.recommendedSets);
    restSeconds = Math.max(60, machine.restSeconds);
  } else if (experience === 'advanced') {
    sets = Math.max(3, machine.recommendedSets + 1);
  }

  if (goal === 'improve_strength') {
    reps = machine.machineCategory === 'Calf Machines' ? '10–15' : '6–10';
    restSeconds = Math.max(restSeconds, 90);
  } else if (goal === 'lose_fat' || goal === 'cardio_endurance') {
    reps = '12–15';
    restSeconds = Math.min(restSeconds, 60);
  } else if (goal === 'build_muscle') {
    reps = machine.machineCategory === 'Calf Machines' ? '12–20' : '8–12';
  }

  const startingWeightLabel =
    weightUnit === 'lbs'
      ? `${machine.beginnerWeightLbs}`
      : `${machine.beginnerWeightKg}`;

  return {
    machine,
    sets,
    reps,
    restSeconds,
    startingWeightLabel,
    substitutionNote,
  };
}

export function getRecoveryLabelForMuscle(
  muscleId: MuscleId,
  completedWorkouts: CompletedWorkout[],
  machineLogs: MachineWorkoutRecord[]
): { recovered: boolean; hoursLeft: number; text: string } {
  const map = computeMuscleRecoveryMap(completedWorkouts, machineLogs);
  const rec = map[muscleId];
  const def = getMuscleDefinition(muscleId);
  if (!rec || !rec.lastTrainedAt) {
    return {
      recovered: true,
      hoursLeft: 0,
      text: `Fully Recovered · Rest window ${def?.recoveryHours ?? 48}h`,
    };
  }
  if (rec.isRecovering) {
    return {
      recovered: false,
      hoursLeft: rec.hoursRemaining,
      text: `Recovering (~${rec.hoursRemaining}h left of ${def?.recoveryHours ?? 48}h window)`,
    };
  }
  return {
    recovered: true,
    hoursLeft: 0,
    text: 'Fully Recovered & Ready',
  };
}
