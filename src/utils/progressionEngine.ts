import { getExerciseById } from '../data/exercises';
import {
  CompletedWorkout,
  Exercise,
  ExerciseRecord,
  MachineWorkoutRecord,
  MajorMuscleCategory,
  NutritionTargets,
  SleepRecoveryLog,
  UserProfile,
} from '../types/fitness';
import { toLocalDateKey } from './fitnessMath';

export interface ParsedRepTarget {
  numeric: number;
  min: number;
  max: number;
  isTimeSeconds: boolean;
  isTimeMinutes: boolean;
}

export function parseRepString(raw: string | number | undefined): ParsedRepTarget {
  if (typeof raw === 'number') {
    return { numeric: raw, min: raw, max: raw, isTimeSeconds: false, isTimeMinutes: false };
  }
  const s = (raw || '').trim().toLowerCase();
  if (!s) {
    return { numeric: 0, min: 0, max: 0, isTimeSeconds: false, isTimeMinutes: false };
  }

  const isTimeSeconds = /\d+\s*s\b|sec/.test(s);
  const isTimeMinutes = /\d+\s*min/.test(s);

  const rangeMatch = s.match(/(\d+)\s*[-–]\s*(\d+)/);
  if (rangeMatch) {
    const min = parseInt(rangeMatch[1], 10);
    const max = parseInt(rangeMatch[2], 10);
    return { numeric: max, min, max, isTimeSeconds, isTimeMinutes };
  }

  const numMatch = s.match(/(\d+(?:\.\d+)?)/);
  const num = numMatch ? parseFloat(numMatch[1]) : 0;
  return { numeric: num, min: num, max: num, isTimeSeconds, isTimeMinutes };
}

export function isWeightedExercise(exercise: Exercise | undefined): boolean {
  if (!exercise) return false;
  return exercise.equipmentTags.some((t) =>
    ['Dumbbells', 'Barbell', 'Cable', 'Machine'].includes(t)
  );
}

export interface WeightRecommendation {
  recommendedKg: number | null;
  source: 'history' | 'baseline' | 'bodyweight';
  rationale: string;
}

export function calculateRecommendedWeightKg(
  exercise: Exercise | undefined,
  exerciseRecords: ExerciseRecord[],
  machineLogs: MachineWorkoutRecord[],
  profile: UserProfile | null,
  targetRepsHint?: string
): WeightRecommendation {
  if (!exercise) {
    return { recommendedKg: null, source: 'bodyweight', rationale: 'Bodyweight or custom pace' };
  }

  // Gather prior weighted history for this exerciseId
  const priorEx = exerciseRecords
    .filter((r) => r.exerciseId === exercise.id && r.status !== 'skipped' && (r.weightKg || 0) > 0)
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  const priorMach = machineLogs
    .filter((m) => m.exerciseId === exercise.id && m.completed && m.weightKg > 0)
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  const latestWeight = priorEx[0]?.weightKg ?? priorMach[0]?.weightKg;
  const latestRepsRaw = priorEx[0]?.repsCompleted ?? priorMach[0]?.reps;
  const latestGoodForm = priorEx[0]?.goodForm ?? true;

  if (latestWeight && latestWeight > 0) {
    const target = parseRepString(targetRepsHint || exercise.defaultReps);
    const done = parseRepString(latestRepsRaw);
    const increment = exercise.equipmentTags.includes('Barbell') || exercise.equipmentTags.includes('Machine')
      ? 2.5
      : 1.5;

    if (!latestGoodForm) {
      return {
        recommendedKg: latestWeight,
        source: 'history',
        rationale: `Hold ${latestWeight} kg to lock in strict form before progressing.`,
      };
    }

    if (done.numeric >= target.max && target.max > 0 && !target.isTimeSeconds && !target.isTimeMinutes) {
      const next = Math.round((latestWeight + increment) * 2) / 2;
      return {
        recommendedKg: next,
        source: 'history',
        rationale: `Hit ${done.numeric} reps cleanly last time (${latestWeight} kg) — try ${next} kg.`,
      };
    }

    return {
      recommendedKg: latestWeight,
      source: 'history',
      rationale: `Based on your last logged ${latestWeight} kg × ${latestRepsRaw || exercise.defaultReps}.`,
    };
  }

  if (!isWeightedExercise(exercise)) {
    return {
      recommendedKg: null,
      source: 'bodyweight',
      rationale: 'Bodyweight control — focus on full range of motion.',
    };
  }

  const bodyKg = profile?.weightKg || 70;
  const exp = profile?.experience || 'beginner';
  const expMult = exp === 'advanced' ? 1.35 : exp === 'intermediate' ? 1.15 : 0.85;
  const baseRatio = exercise.isCompound
    ? exercise.majorGroup === 'Legs'
      ? 0.45
      : 0.35
    : 0.14;
  const raw = bodyKg * baseRatio * expMult;
  const step = exercise.equipmentTags.includes('Barbell') || exercise.equipmentTags.includes('Machine') ? 2.5 : 2;
  const rounded = Math.max(step, Math.round(raw / step) * step);

  return {
    recommendedKg: rounded,
    source: 'baseline',
    rationale: `Estimated conservative ${exp} start (${exercise.equipment}) calibrated to your profile.`,
  };
}

export type ProgressionAction =
  | 'increase_reps'
  | 'increase_weight'
  | 'maintain'
  | 'reduce_weight'
  | 'suggest_recovery'
  | 'baseline';

export interface ExerciseProgressionFeedback {
  exerciseId: string;
  exerciseName: string;
  previousSummary: string | null;
  currentSummary: string;
  improvementText: string;
  deltaType: 'weight' | 'reps' | 'time' | 'decline' | 'same' | 'baseline';
  recommendation: ProgressionAction;
  recommendationText: string;
  suggestedNextWeightKg?: number;
}

export function analyzeExerciseProgression(
  exerciseId: string,
  current: Pick<
    ExerciseRecord,
    'exerciseId' | 'exerciseName' | 'setsCompleted' | 'repsCompleted' | 'weightKg' | 'durationSeconds' | 'goodForm' | 'date'
  >,
  allRecords: ExerciseRecord[],
  sleepLogs: SleepRecoveryLog[] = [],
  targetRepsHint?: string
): ExerciseProgressionFeedback {
  const exercise = getExerciseById(exerciseId);
  const history = allRecords
    .filter(
      (r) =>
        r.exerciseId === exerciseId &&
        r.status !== 'skipped' &&
        r.setsCompleted > 0 &&
        r.date < current.date
    )
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  const prev = history[0];
  const currWeight = current.weightKg || 0;
  const currParsed = parseRepString(current.repsCompleted);
  const currReps = current.durationSeconds && currParsed.isTimeSeconds
    ? current.durationSeconds
    : currParsed.numeric;

  const currentSummary = currWeight > 0
    ? `${currWeight} kg × ${current.repsCompleted} (${current.setsCompleted} sets)`
    : `${current.repsCompleted} × ${current.setsCompleted} sets`;

  const previousSummary = prev
    ? (prev.weightKg || 0) > 0
      ? `${prev.weightKg} kg × ${prev.repsCompleted}`
      : `${prev.repsCompleted} × ${prev.setsCompleted} sets`
    : null;

  // Check recent sleep/recovery strain
  const recentSleep = [...sleepLogs]
    .sort((a, b) => (a.dateKey < b.dateKey ? 1 : -1))
    .slice(0, 2);
  const lowRecovery = recentSleep.some(
    (s) => s.sleepHours < 6 || s.readinessScore <= 2 || s.sorenessLevel === 'High'
  );

  // If form was NOT maintained, NEVER recommend raising weight
  if (current.goodForm === false) {
    const lighter = currWeight > 2.5 ? Math.round((currWeight * 0.9) * 2) / 2 : currWeight;
    return {
      exerciseId,
      exerciseName: current.exerciseName,
      previousSummary,
      currentSummary,
      improvementText: 'Form breakdown noted',
      deltaType: 'same',
      recommendation: currWeight > 5 ? 'reduce_weight' : 'maintain',
      recommendationText:
        currWeight > 5
          ? `Do not increase load. Hold or drop to ${lighter} kg next session until clean form is maintained.`
          : 'Focus on controlled tempo and full range of motion before adding reps or weight.',
      suggestedNextWeightKg: currWeight > 5 ? lighter : currWeight || undefined,
    };
  }

  if (!prev) {
    return {
      exerciseId,
      exerciseName: current.exerciseName,
      previousSummary: null,
      currentSummary,
      improvementText: 'Baseline performance recorded',
      deltaType: 'baseline',
      recommendation: 'baseline',
      recommendationText: 'Great start! Aim for +1–2 clean repetitions next session.',
      suggestedNextWeightKg: currWeight || undefined,
    };
  }

  const prevWeight = prev.weightKg || 0;
  const prevParsed = parseRepString(prev.repsCompleted);
  const prevReps = prev.durationSeconds && prevParsed.isTimeSeconds
    ? prev.durationSeconds
    : prevParsed.numeric;

  const weightDiff = Number((currWeight - prevWeight).toFixed(1));
  const repDiff = Math.round(currReps - prevReps);
  const target = parseRepString(targetRepsHint || exercise?.defaultReps || '12');

  let improvementText = 'Matched previous session';
  let deltaType: ExerciseProgressionFeedback['deltaType'] = 'same';

  if (weightDiff > 0.2) {
    improvementText = `+${weightDiff} kg improvement`;
    deltaType = 'weight';
  } else if (weightDiff < -0.2) {
    improvementText = `${weightDiff} kg lighter vs last session`;
    deltaType = 'decline';
  } else if (repDiff > 0) {
    if (currParsed.isTimeSeconds) {
      improvementText = `+${repDiff}s hold improvement`;
      deltaType = 'time';
    } else {
      improvementText = `+${repDiff} ${repDiff === 1 ? 'repetition' : 'repetitions'} improvement`;
      deltaType = 'reps';
    }
  } else if (repDiff < 0 || current.setsCompleted < prev.setsCompleted) {
    improvementText =
      repDiff < 0
        ? `${repDiff} reps vs previous session`
        : `${current.setsCompleted - prev.setsCompleted} sets vs previous`;
    deltaType = 'decline';
  }

  // Decide intelligent next-step recommendation
  if (deltaType === 'decline') {
    if (lowRecovery) {
      return {
        exerciseId,
        exerciseName: current.exerciseName,
        previousSummary,
        currentSummary,
        improvementText,
        deltaType,
        recommendation: 'suggest_recovery',
        recommendationText:
          'Performance dipped alongside low sleep or fatigue. Schedule an extra recovery day before pushing load.',
        suggestedNextWeightKg: currWeight || undefined,
      };
    }
    return {
      exerciseId,
      exerciseName: current.exerciseName,
      previousSummary,
      currentSummary,
      improvementText,
      deltaType,
      recommendation: 'maintain',
      recommendationText: `Maintain ${currWeight > 0 ? `${currWeight} kg` : 'current level'} and rebuild volume back to ${prevReps} reps.`,
      suggestedNextWeightKg: currWeight || undefined,
    };
  }

  const increment =
    exercise && (exercise.equipmentTags.includes('Barbell') || exercise.equipmentTags.includes('Machine'))
      ? 2.5
      : 1.5;

  if (
    currWeight > 0 &&
    !currParsed.isTimeSeconds &&
    !currParsed.isTimeMinutes &&
    currReps >= Math.max(target.max, 10)
  ) {
    const nextKg = Math.round((currWeight + increment) * 2) / 2;
    return {
      exerciseId,
      exerciseName: current.exerciseName,
      previousSummary,
      currentSummary,
      improvementText,
      deltaType,
      recommendation: 'increase_weight',
      recommendationText: `Target reps achieved with good form! Increase weight gradually to ${nextKg} kg next session.`,
      suggestedNextWeightKg: nextKg,
    };
  }

  return {
    exerciseId,
    exerciseName: current.exerciseName,
    previousSummary,
    currentSummary,
    improvementText,
    deltaType,
    recommendation: 'increase_reps',
    recommendationText:
      currWeight > 0
        ? `Keep ${currWeight} kg and aim for +1–2 clean repetitions before increasing weight.`
        : 'Add +1–2 clean repetitions or +5–10s hold on your next session.',
    suggestedNextWeightKg: currWeight || undefined,
  };
}

export interface PersonalRecordItem {
  exerciseId: string;
  exerciseName: string;
  majorGroup: MajorMuscleCategory | 'General';
  bestWeightKg: number;
  bestReps: number;
  bestLabel: string;
  date: string;
}

export function getPersonalRecords(
  exerciseRecords: ExerciseRecord[],
  machineLogs: MachineWorkoutRecord[]
): PersonalRecordItem[] {
  const bestByEx = new Map<string, PersonalRecordItem>();

  const consider = (
    exerciseId: string,
    exerciseName: string,
    weightKg: number,
    repsStr: string,
    date: string
  ) => {
    const parsed = parseRepString(repsStr);
    const reps = parsed.numeric;
    const ex = getExerciseById(exerciseId);
    const existing = bestByEx.get(exerciseId);

    const isBetter =
      !existing ||
      weightKg > existing.bestWeightKg ||
      (weightKg === existing.bestWeightKg && reps > existing.bestReps);

    if (isBetter && (weightKg > 0 || reps > 0)) {
      const label =
        weightKg > 0
          ? `${weightKg} kg × ${repsStr}`
          : parsed.isTimeSeconds
          ? `${reps}s hold`
          : `${repsStr} reps`;

      bestByEx.set(exerciseId, {
        exerciseId,
        exerciseName: ex?.name || exerciseName,
        majorGroup: ex?.majorGroup || 'General',
        bestWeightKg: weightKg,
        bestReps: reps,
        bestLabel: label,
        date,
      });
    }
  };

  for (const r of exerciseRecords) {
    if (r.status === 'skipped' || r.setsCompleted <= 0) continue;
    consider(r.exerciseId, r.exerciseName, r.weightKg || 0, r.repsCompleted, r.date);
  }

  for (const m of machineLogs) {
    if (!m.completed) continue;
    consider(m.exerciseId, m.machineName, m.weightKg || 0, m.reps, m.date);
  }

  return Array.from(bestByEx.values()).sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function computeTotalRepsFromWorkouts(completedWorkouts: CompletedWorkout[]): {
  totalSets: number;
  totalReps: number;
} {
  let totalSets = 0;
  let totalReps = 0;

  for (const w of completedWorkouts) {
    for (const ex of w.exercises) {
      if (ex.skipped && ex.completedSets === 0) continue;
      totalSets += ex.completedSets;
      const parsed = parseRepString(ex.reps);
      if (!parsed.isTimeMinutes && !parsed.isTimeSeconds && parsed.numeric > 0) {
        totalReps += ex.completedSets * Math.round(parsed.numeric);
      }
    }
  }

  return { totalSets, totalReps };
}

export interface MuscleFrequencyReport {
  group: MajorMuscleCategory;
  sessionsLast48h: number;
  sessionsLast7d: number;
  setsLast7d: number;
  hoursSinceLastTrained: number | null;
  status: 'fresh' | 'optimal' | 'high_frequency';
  warning?: string;
}

export interface RecoveryStatusSummary {
  hoursSinceLastWorkout: number | null;
  recent7dWorkouts: number;
  avgSleepHours: number | null;
  overtrainedGroups: MuscleFrequencyReport[];
  groupReports: MuscleFrequencyReport[];
  overallRecommendation: string;
  needsRecoveryDay: boolean;
}

export function analyzeMuscleRecovery(
  completedWorkouts: CompletedWorkout[],
  sleepLogs: SleepRecoveryLog[]
): RecoveryStatusSummary {
  const nowMs = Date.now();
  const h48Ms = 48 * 60 * 60 * 1000;
  const d7Ms = 7 * 24 * 60 * 60 * 1000;

  const sortedWorkouts = [...completedWorkouts].sort((a, b) => (a.date < b.date ? 1 : -1));
  const lastWorkout = sortedWorkouts[0];
  const hoursSinceLastWorkout = lastWorkout
    ? Math.max(0, Math.round((nowMs - new Date(lastWorkout.date).getTime()) / (1000 * 60 * 60)))
    : null;

  const recent7d = sortedWorkouts.filter((w) => nowMs - new Date(w.date).getTime() <= d7Ms);

  const trackedGroups: MajorMuscleCategory[] = [
    'Chest',
    'Back',
    'Shoulders',
    'Arms',
    'Legs',
    'Core & Abs',
  ];

  const groupMap = new Map<
    MajorMuscleCategory,
    { s48: Set<string>; s7d: Set<string>; sets7d: number; lastDateMs: number | null }
  >();

  for (const g of trackedGroups) {
    groupMap.set(g, { s48: new Set(), s7d: new Set(), sets7d: 0, lastDateMs: null });
  }

  for (const w of sortedWorkouts) {
    const wMs = new Date(w.date).getTime();
    const diff = nowMs - wMs;
    const dayKey = toLocalDateKey(w.date);

    for (const exLog of w.exercises) {
      if (exLog.skipped && exLog.completedSets === 0) continue;
      const ex = getExerciseById(exLog.exerciseId);
      if (!ex || !groupMap.has(ex.majorGroup)) continue;

      const entry = groupMap.get(ex.majorGroup)!;
      if (entry.lastDateMs === null || wMs > entry.lastDateMs) {
        entry.lastDateMs = wMs;
      }
      if (diff <= d7Ms) {
        entry.s7d.add(w.id || dayKey);
        entry.sets7d += exLog.completedSets;
      }
      if (diff <= h48Ms) {
        entry.s48.add(w.id || dayKey);
      }
    }
  }

  const groupReports: MuscleFrequencyReport[] = trackedGroups.map((group) => {
    const entry = groupMap.get(group)!;
    const hoursSince =
      entry.lastDateMs !== null ? Math.round((nowMs - entry.lastDateMs) / (1000 * 60 * 60)) : null;
    const sessionsLast48h = entry.s48.size;
    const sessionsLast7d = entry.s7d.size;

    let status: MuscleFrequencyReport['status'] = 'fresh';
    let warning: string | undefined;

    if (sessionsLast48h >= 2 || sessionsLast7d >= 4) {
      status = 'high_frequency';
      warning = `${group} was trained ${sessionsLast48h >= 2 ? `${sessionsLast48h}× in 48h` : `${sessionsLast7d}× this week`}. Allow 48h recovery between hard sessions.`;
    } else if (sessionsLast7d >= 1) {
      status = 'optimal';
    }

    return {
      group,
      sessionsLast48h,
      sessionsLast7d,
      setsLast7d: entry.sets7d,
      hoursSinceLastTrained: hoursSince,
      status,
      warning,
    };
  });

  const overtrainedGroups = groupReports.filter((g) => g.status === 'high_frequency');

  const recentSleep = [...sleepLogs]
    .sort((a, b) => (a.dateKey < b.dateKey ? 1 : -1))
    .slice(0, 7);
  const avgSleepHours =
    recentSleep.length > 0
      ? Number((recentSleep.reduce((s, l) => s + l.sleepHours, 0) / recentSleep.length).toFixed(1))
      : null;

  const latestSleep = recentSleep[0];
  const needsRecoveryDay =
    overtrainedGroups.length > 0 ||
    recent7d.length >= 6 ||
    (latestSleep !== undefined && (latestSleep.sleepHours < 6 || latestSleep.sorenessLevel === 'High'));

  let overallRecommendation =
    'Recovery looks balanced. Maintain planned intensity and focus on clean repetitions.';
  if (overtrainedGroups.length > 0) {
    overallRecommendation = `High training frequency detected for ${overtrainedGroups
      .map((g) => g.group)
      .join(', ')}. Prioritize light mobility or train fresh muscle groups today.`;
  } else if (latestSleep && latestSleep.sleepHours < 6) {
    overallRecommendation =
      'Last logged sleep was under 6 hours. Consider lighter weights or an Active Recovery walk today.';
  } else if (recent7d.length >= 6) {
    overallRecommendation =
      'You have trained 6+ days this week — take your Active Recovery day seriously to rebuild.';
  }

  return {
    hoursSinceLastWorkout,
    recent7dWorkouts: recent7d.length,
    avgSleepHours,
    overtrainedGroups,
    groupReports,
    overallRecommendation,
    needsRecoveryDay,
  };
}

export function estimateMifflinStJeorTargets(profile: UserProfile | null): NutritionTargets {
  const weight = profile?.weightKg || 72;
  const height = profile?.heightCm || 175;
  const age = profile?.age || 28;
  const isFemale = profile?.gender?.toLowerCase().includes('fem');

  // Mifflin-St Jeor BMR
  const bmr = isFemale
    ? 10 * weight + 6.25 * height - 5 * age - 161
    : 10 * weight + 6.25 * height - 5 * age + 5;

  const activityFactor = 1.45; // moderate training schedule
  let tdee = Math.round(bmr * activityFactor);

  if (profile?.primaryGoal === 'lose_fat') {
    tdee = Math.max(1350, tdee - 380);
  } else if (profile?.primaryGoal === 'build_muscle') {
    tdee = tdee + 260;
  }

  const proteinG = Math.round(weight * 1.8);
  const fatG = Math.round((tdee * 0.27) / 9);
  const carbsG = Math.max(80, Math.round((tdee - proteinG * 4 - fatG * 9) / 4));

  return {
    dailyCalories: tdee,
    proteinG,
    carbsG,
    fatG,
  };
}

export function calculateBodyFatUSNavy(params: {
  gender: 'male' | 'female';
  heightCm: number;
  waistCm: number;
  neckCm: number;
  hipCm?: number;
}): number | null {
  const { gender, heightCm, waistCm, neckCm, hipCm } = params;
  if (heightCm <= 0 || waistCm <= neckCm || neckCm <= 0) return null;

  if (gender === 'female') {
    if (!hipCm || waistCm + hipCm <= neckCm) return null;
    const bf =
      163.205 * Math.log10((waistCm + hipCm - neckCm) / 2.54) -
      97.684 * Math.log10(heightCm / 2.54) -
      78.387;
    if (!Number.isFinite(bf) || bf < 5 || bf > 60) return null;
    return Number(bf.toFixed(1));
  }

  const bf =
    86.01 * Math.log10((waistCm - neckCm) / 2.54) -
    70.041 * Math.log10(heightCm / 2.54) +
    36.76;
  if (!Number.isFinite(bf) || bf < 3 || bf > 55) return null;
  return Number(bf.toFixed(1));
}
