import { getExerciseById } from '../data/exercises';
import {
  CardioSession,
  CompletedExerciseLog,
  CompletedWorkout,
  DailyStepRecord,
  Exercise,
  ExerciseRecord,
} from '../types/fitness';
import { toLocalDateKey } from './fitnessMath';

/**
 * Exercise-Level Calorie Estimation Engine
 *
 * Formulas follow the ACSM metabolic equivalent equation:
 *   kcal/min = (MET * 3.5 * bodyWeightKg) / 200
 *
 * Rules enforced:
 * 1. NEVER assign fixed arbitrary calories per rep.
 * 2. NEVER count rest intervals toward exercise calorie burn.
 * 3. Strength / calisthenics calories use ACTIVE work seconds only (either tracked
 *    active timer duration OR sets * effective reps * seconds per rep, modulated by
 *    compound vs isolation MET and load-to-bodyweight / RPE intensity).
 * 4. Cardio / continuous movements scale MET dynamically when speed/distance or pace
 *    is known, otherwise use activity MET * active minutes.
 * 5. Session totals MUST equal the exact sum of their logged individual exercises so
 *    there is zero double-counting across Daily, Weekly, Monthly, and Yearly analytics.
 */

export type ExerciseModality = 'strength' | 'cardio' | 'calisthenics' | 'mobility';

export function resolveExerciseModality(exercise?: Exercise): ExerciseModality {
  if (!exercise) return 'strength';
  if (exercise.category === 'Cardio') return 'cardio';
  if (exercise.category === 'Flexibility') return 'mobility';
  if (exercise.category === 'Calisthenics') return 'calisthenics';
  return 'strength';
}

/**
 * Derives baseline MET for any exercise in the catalog.
 */
export function resolveBaseMet(exercise?: Exercise): number {
  if (!exercise) return 4.2;
  if (exercise.metValue && exercise.metValue > 0) return exercise.metValue;

  const id = exercise.id;
  if (id.includes('running')) return 9.8;
  if (id.includes('jogging')) return 7.5;
  if (id.includes('jump-rope')) return 10.5;
  if (id.includes('treadmill-intervals')) return 9.8;
  if (id.includes('treadmill-incline')) return 6.5;
  if (id.includes('stair-climbing')) return 8.2;
  if (id.includes('rowing')) return 7.2;
  if (id.includes('cycling')) return 6.8;
  if (id.includes('swimming')) return 7.0;
  if (id.includes('burpees')) return 8.5;
  if (id.includes('high-knees') || id.includes('mountain-climbers') || id.includes('jumping-jacks')) return 8.0;
  if (id.includes('shadow-boxing')) return 7.4;
  if (id.includes('walking')) return id.includes('gentle') ? 3.0 : 4.3;

  if (exercise.category === 'Flexibility') return 2.6;
  if (exercise.category === 'Cardio') return 7.0;

  if (exercise.category === 'Calisthenics') {
    if (exercise.isCompound) return 5.8;
    return 4.6;
  }

  // Strength / Machines
  if (exercise.isCompound) {
    return exercise.majorGroup === 'Legs' || exercise.majorGroup === 'Back' ? 6.0 : 5.2;
  }
  return 3.8;
}

/**
 * Parses rep strings such as "8-10", "12 each leg", "45s", "60s hold", "25 min"
 * into estimated ACTIVE work seconds for a single set (excluding rest).
 */
export function parseSetActiveSeconds(repsStr: string, exercise?: Exercise): number {
  const raw = (repsStr || '').toLowerCase().trim();
  if (!raw) return 32;

  // Minutes format e.g. "25 min" or "25m"
  const minMatch = raw.match(/(\d+(?:\.\d+)?)\s*(?:min|minute|minutes|m\b)/);
  if (minMatch) {
    return Math.max(30, Math.round(Number(minMatch[1]) * 60));
  }

  // Seconds format e.g. "45s", "30-45s", "60s hold", "40s sprint / 60s walk"
  const secMatch = raw.match(/(\d+(?:\.\d+)?)\s*(?:-\s*(\d+(?:\.\d+)?))?\s*(?:s\b|sec|seconds)/);
  if (secMatch) {
    const low = Number(secMatch[1]);
    const high = secMatch[2] ? Number(secMatch[2]) : low;
    const avg = (low + high) / 2;
    const perSide = raw.includes('each') ? 2 : 1;
    return Math.max(10, Math.round(avg * perSide));
  }

  // Rep count range e.g. "8-12", "10", "12 each side"
  const repMatch = raw.match(/(\d+(?:\.\d+)?)(?:\s*[-–]\s*(\d+(?:\.\d+)?))?/);
  if (repMatch) {
    const low = Number(repMatch[1]);
    const high = repMatch[2] ? Number(repMatch[2]) : low;
    const avgReps = (low + high) / 2;
    const isCompound = Boolean(exercise?.isCompound);
    const secPerRep = isCompound ? 3.5 : 2.8;
    const perSide = raw.includes('each') ? 2 : 1;
    return Math.max(12, Math.min(180, Math.round(avgReps * secPerRep * perSide)));
  }

  return 32;
}

export interface CalorieEstimateInput {
  exercise?: Exercise;
  exerciseId?: string;
  weightKg: number;
  setsCompleted: number;
  reps?: string;
  loadKg?: number;
  /** Pure active exercise duration in seconds (NEVER include rest seconds). */
  activeDurationSeconds?: number;
  distanceKm?: number;
  rpe?: number;
}

export interface CalorieEstimateOutput {
  estimatedCalories: number;
  activeDurationSeconds: number;
  effectiveMet: number;
  modality: ExerciseModality;
}

export function estimateExerciseCalories(input: CalorieEstimateInput): CalorieEstimateOutput {
  const exercise = input.exercise || (input.exerciseId ? getExerciseById(input.exerciseId) : undefined);
  const weightKg = Math.max(35, Math.min(220, input.weightKg || 72));
  const sets = Math.max(0, input.setsCompleted || 0);
  const modality = resolveExerciseModality(exercise);

  if (sets === 0 && !(input.activeDurationSeconds && input.activeDurationSeconds > 0)) {
    return {
      estimatedCalories: 0,
      activeDurationSeconds: 0,
      effectiveMet: resolveBaseMet(exercise),
      modality,
    };
  }

  const derivedPerSetSeconds = parseSetActiveSeconds(input.reps || exercise?.defaultReps || '10', exercise);
  const estimatedActiveSeconds = Math.max(10, sets * derivedPerSetSeconds);

  // If caller tracks per-exercise active duration explicitly, prefer it cleanly (capped reasonable bounds)
  const activeDurationSeconds =
    input.activeDurationSeconds && input.activeDurationSeconds > 0
      ? Math.round(input.activeDurationSeconds)
      : estimatedActiveSeconds;

  const activeMinutes = activeDurationSeconds / 60;
  let met = resolveBaseMet(exercise);

  // Speed-based cardio adjustment when distanceKm and active time are provided
  if (modality === 'cardio' && input.distanceKm && input.distanceKm > 0 && activeMinutes > 1) {
    const speedKmh = input.distanceKm / (activeMinutes / 60);
    if (exercise?.id.includes('cycling')) {
      met = speedKmh < 16 ? 5.5 : speedKmh < 22 ? 7.5 : 10.0;
    } else if (exercise?.id.includes('walking')) {
      met = speedKmh < 4.5 ? 3.3 : speedKmh < 6.0 ? 4.5 : 5.5;
    } else {
      met = speedKmh < 8 ? 7.5 : speedKmh < 10.5 ? 9.8 : 11.8;
    }
  } else if (modality === 'strength' || modality === 'calisthenics') {
    // Load-to-bodyweight and RPE intensity adjustment (bounded safely)
    const loadRatio = input.loadKg && input.loadKg > 0 ? Math.min(2.0, input.loadKg / weightKg) : 0;
    const rpeFactor = input.rpe && input.rpe >= 6 ? 1 + (input.rpe - 7) * 0.04 : 1;
    met = met * (1 + loadRatio * 0.16) * rpeFactor;
  }

  // ACSM Metabolic Formula: kcal/min = MET * 3.5 * weightKg / 200
  const kcalPerMinute = (met * 3.5 * weightKg) / 200;
  const estimatedCalories = Math.max(1, Math.round(kcalPerMinute * activeMinutes));

  return {
    estimatedCalories,
    activeDurationSeconds,
    effectiveMet: Number(met.toFixed(1)),
    modality,
  };
}

/**
 * Ensures any CompletedExerciseLog (including older IndexedDB records created prior to
 * exercise-level calorie logging) resolves cleanly with non-rest estimated calories.
 */
export function resolveLogCalories(log: CompletedExerciseLog, weightKg: number): CalorieEstimateOutput {
  const ex = getExerciseById(log.exerciseId);
  if (log.skipped || log.completedSets <= 0) {
    return {
      estimatedCalories: 0,
      activeDurationSeconds: 0,
      effectiveMet: resolveBaseMet(ex),
      modality: resolveExerciseModality(ex),
    };
  }
  if (
    typeof log.estimatedCalories === 'number' &&
    log.estimatedCalories > 0 &&
    typeof log.activeDurationSeconds === 'number'
  ) {
    return {
      estimatedCalories: log.estimatedCalories,
      activeDurationSeconds: log.activeDurationSeconds,
      effectiveMet: resolveBaseMet(ex),
      modality: log.modality || resolveExerciseModality(ex),
    };
  }
  return estimateExerciseCalories({
    exercise: ex,
    exerciseId: log.exerciseId,
    weightKg,
    setsCompleted: log.completedSets,
    reps: log.reps,
    loadKg: log.weightKg,
    activeDurationSeconds: log.activeDurationSeconds,
    distanceKm: log.distanceKm,
    rpe: log.rpe,
  });
}

export type CalorieReportRange = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface ExerciseCalorieSummaryRow {
  exerciseId: string;
  exerciseName: string;
  modality: ExerciseModality;
  categoryLabel: string;
  sessionsCount: number;
  totalSets: number;
  totalActiveSeconds: number;
  estimatedCalories: number;
}

export interface CategoryCalorieRow {
  category: string;
  estimatedCalories: number;
  activeSeconds: number;
  percentage: number;
}

export interface CalorieTimelineBucket {
  label: string;
  totalCalories: number;
  strengthCalories: number;
  cardioCalories: number;
  mobilityCalories: number;
  activeMinutes: number;
}

export interface CalorieAnalyticsReport {
  range: CalorieReportRange;
  totalWorkoutCalories: number;
  standaloneCardioCalories: number;
  stepActivityCalories: number;
  combinedTotalCalories: number;
  strengthCalories: number;
  cardioCalories: number;
  calisthenicsCalories: number;
  mobilityCalories: number;
  totalActiveSeconds: number;
  dailyTargetKcal: number;
  targetCompletionPct: number;
  perExerciseBreakdown: ExerciseCalorieSummaryRow[];
  perCategoryBreakdown: CategoryCalorieRow[];
  timelineBuckets: CalorieTimelineBucket[];
}

function getBucketRangeBounds(range: CalorieReportRange, now: Date): Date {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  if (range === 'daily') return start;
  if (range === 'weekly') {
    const day = start.getDay();
    const diffToMon = day === 0 ? 6 : day - 1;
    start.setDate(start.getDate() - diffToMon);
    return start;
  }
  if (range === 'monthly') {
    start.setDate(start.getDate() - 29);
    return start;
  }
  start.setMonth(0, 1);
  return start;
}

/**
 * Aggregates calorie data across CompletedWorkouts, CardioSessions, and DailyStepRecords
 * without double-counting: each completed workout sums its individual exercises cleanly,
 * standalone cardio sessions count only logs outside workout logs, and step calories are
 * tracked separately from workout calories.
 */
export function buildCalorieAnalyticsReport(params: {
  range: CalorieReportRange;
  completedWorkouts: CompletedWorkout[];
  cardioRecords: CardioSession[];
  dailySteps: DailyStepRecord[];
  weightKg: number;
  dailyTargetKcal: number;
  now?: Date;
}): CalorieAnalyticsReport {
  const now = params.now || new Date();
  const start = getBucketRangeBounds(params.range, now);
  const weightKg = params.weightKg || 72;
  const dailyTargetKcal = Math.max(100, params.dailyTargetKcal || 350);

  const filteredWorkouts = params.completedWorkouts.filter((w) => new Date(w.date) >= start);
  const filteredCardio = params.cardioRecords.filter((c) => new Date(c.date) >= start);

  // Build map per exercise and category
  const exMap = new Map<string, ExerciseCalorieSummaryRow>();
  const catMap = new Map<string, { calories: number; seconds: number }>();

  let totalWorkoutCalories = 0;
  let strengthCalories = 0;
  let cardioCalories = 0;
  let calisthenicsCalories = 0;
  let mobilityCalories = 0;
  let totalActiveSeconds = 0;

  for (const w of filteredWorkouts) {
    const workoutCategory = w.category || w.title || 'General Training';
    for (const log of w.exercises) {
      if (log.skipped || log.completedSets <= 0) continue;
      const exMeta = getExerciseById(log.exerciseId);
      const calc = resolveLogCalories(log, weightKg);

      totalWorkoutCalories += calc.estimatedCalories;
      totalActiveSeconds += calc.activeDurationSeconds;

      if (calc.modality === 'cardio') cardioCalories += calc.estimatedCalories;
      else if (calc.modality === 'calisthenics') calisthenicsCalories += calc.estimatedCalories;
      else if (calc.modality === 'mobility') mobilityCalories += calc.estimatedCalories;
      else strengthCalories += calc.estimatedCalories;

      const existing = exMap.get(log.exerciseId);
      const catGroup = exMeta?.majorGroup || String(workoutCategory);
      if (existing) {
        existing.sessionsCount += 1;
        existing.totalSets += log.completedSets;
        existing.totalActiveSeconds += calc.activeDurationSeconds;
        existing.estimatedCalories += calc.estimatedCalories;
      } else {
        exMap.set(log.exerciseId, {
          exerciseId: log.exerciseId,
          exerciseName: log.exerciseName,
          modality: calc.modality,
          categoryLabel: catGroup,
          sessionsCount: 1,
          totalSets: log.completedSets,
          totalActiveSeconds: calc.activeDurationSeconds,
          estimatedCalories: calc.estimatedCalories,
        });
      }

      const cEntry = catMap.get(catGroup) || { calories: 0, seconds: 0 };
      cEntry.calories += calc.estimatedCalories;
      cEntry.seconds += calc.activeDurationSeconds;
      catMap.set(catGroup, cEntry);
    }
  }

  // Standalone CardioTracker sessions (explicitly distinct from workout logs)
  let standaloneCardioCalories = 0;
  for (const c of filteredCardio) {
    const kcal = Math.max(0, Math.round(c.caloriesBurned || 0));
    standaloneCardioCalories += kcal;
    cardioCalories += kcal;
    totalActiveSeconds += Math.round((c.durationMinutes || 0) * 60);

    const exId = `cardio-log-${c.activity.toLowerCase().replace(/\s+/g, '-')}`;
    const existing = exMap.get(exId);
    if (existing) {
      existing.sessionsCount += 1;
      existing.totalSets += 1;
      existing.totalActiveSeconds += Math.round((c.durationMinutes || 0) * 60);
      existing.estimatedCalories += kcal;
    } else {
      exMap.set(exId, {
        exerciseId: exId,
        exerciseName: `${c.activity} (Cardio Log)`,
        modality: 'cardio',
        categoryLabel: 'Cardio & Conditioning',
        sessionsCount: 1,
        totalSets: 1,
        totalActiveSeconds: Math.round((c.durationMinutes || 0) * 60),
        estimatedCalories: kcal,
      });
    }

    const cEntry = catMap.get('Cardio & Conditioning') || { calories: 0, seconds: 0 };
    cEntry.calories += kcal;
    cEntry.seconds += Math.round((c.durationMinutes || 0) * 60);
    catMap.set('Cardio & Conditioning', cEntry);
  }

  // Steps calories strictly isolated into stepActivityCalories (avoid double-counting workouts)
  const startKey = toLocalDateKey(start);
  const stepActivityCalories = params.dailySteps
    .filter((s) => s.dateKey >= startKey)
    .reduce((sum, s) => sum + (s.estimatedCalories || 0), 0);

  const combinedWorkoutAndCardio = totalWorkoutCalories + standaloneCardioCalories;
  const combinedTotalCalories = combinedWorkoutAndCardio + stepActivityCalories;

  const perExerciseBreakdown = Array.from(exMap.values()).sort(
    (a, b) => b.estimatedCalories - a.estimatedCalories
  );

  const perCategoryBreakdown: CategoryCalorieRow[] = Array.from(catMap.entries())
    .map(([category, v]) => ({
      category,
      estimatedCalories: v.calories,
      activeSeconds: v.seconds,
      percentage:
        combinedWorkoutAndCardio > 0
          ? Math.round((v.calories / combinedWorkoutAndCardio) * 100)
          : 0,
    }))
    .sort((a, b) => b.estimatedCalories - a.estimatedCalories);

  // Build timeline buckets for Daily / Weekly / Monthly / Yearly visualization
  const timelineBuckets = buildCalorieTimelineBuckets(
    params.range,
    filteredWorkouts,
    filteredCardio,
    weightKg,
    now
  );

  const daysMultiplier =
    params.range === 'daily' ? 1 : params.range === 'weekly' ? 7 : params.range === 'monthly' ? 30 : 365;
  const periodTarget = dailyTargetKcal * daysMultiplier;
  const targetCompletionPct = Math.min(
    100,
    Math.round((combinedWorkoutAndCardio / Math.max(1, periodTarget)) * 100)
  );

  return {
    range: params.range,
    totalWorkoutCalories,
    standaloneCardioCalories,
    stepActivityCalories,
    combinedTotalCalories,
    strengthCalories,
    cardioCalories,
    calisthenicsCalories,
    mobilityCalories,
    totalActiveSeconds,
    dailyTargetKcal,
    targetCompletionPct,
    perExerciseBreakdown,
    perCategoryBreakdown,
    timelineBuckets,
  };
}

function buildCalorieTimelineBuckets(
  range: CalorieReportRange,
  workouts: CompletedWorkout[],
  cardio: CardioSession[],
  weightKg: number,
  now: Date
): CalorieTimelineBucket[] {
  const summarizeSlice = (sliceW: CompletedWorkout[], sliceC: CardioSession[], label: string): CalorieTimelineBucket => {
    let strengthCalories = 0;
    let cardioCalories = 0;
    let mobilityCalories = 0;
    let activeSeconds = 0;

    for (const w of sliceW) {
      for (const log of w.exercises) {
        if (log.skipped || log.completedSets <= 0) continue;
        const calc = resolveLogCalories(log, weightKg);
        activeSeconds += calc.activeDurationSeconds;
        if (calc.modality === 'cardio') cardioCalories += calc.estimatedCalories;
        else if (calc.modality === 'mobility') mobilityCalories += calc.estimatedCalories;
        else strengthCalories += calc.estimatedCalories;
      }
    }
    for (const c of sliceC) {
      cardioCalories += Math.round(c.caloriesBurned || 0);
      activeSeconds += Math.round((c.durationMinutes || 0) * 60);
    }

    return {
      label,
      totalCalories: strengthCalories + cardioCalories + mobilityCalories,
      strengthCalories,
      cardioCalories,
      mobilityCalories,
      activeMinutes: Math.round(activeSeconds / 60),
    };
  };

  if (range === 'daily') {
    const todayKey = toLocalDateKey(now);
    const todayW = workouts.filter((w) => toLocalDateKey(w.date) === todayKey);
    const todayC = cardio.filter((c) => toLocalDateKey(c.date) === todayKey);
    const blocks = [
      { label: 'Morning', h0: 0, h1: 11 },
      { label: 'Afternoon', h0: 12, h1: 16 },
      { label: 'Evening', h0: 17, h1: 23 },
    ];
    return blocks.map((b) =>
      summarizeSlice(
        todayW.filter((w) => {
          const h = new Date(w.date).getHours();
          return h >= b.h0 && h <= b.h1;
        }),
        todayC.filter((c) => {
          const h = new Date(c.date).getHours();
          return h >= b.h0 && h <= b.h1;
        }),
        b.label
      )
    );
  }

  if (range === 'weekly') {
    const start = getBucketRangeBounds('weekly', now);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const key = toLocalDateKey(d);
      const label = d.toLocaleDateString(undefined, { weekday: 'short' });
      return summarizeSlice(
        workouts.filter((w) => toLocalDateKey(w.date) === key),
        cardio.filter((c) => toLocalDateKey(c.date) === key),
        label
      );
    });
  }

  if (range === 'monthly') {
    return [3, 2, 1, 0].map((weeksAgo) => {
      const end = new Date(now);
      end.setHours(23, 59, 59, 999);
      end.setDate(now.getDate() - weeksAgo * 7);
      const start = new Date(end);
      start.setDate(end.getDate() - 6);
      start.setHours(0, 0, 0, 0);
      return summarizeSlice(
        workouts.filter((w) => {
          const dt = new Date(w.date);
          return dt >= start && dt <= end;
        }),
        cardio.filter((c) => {
          const dt = new Date(c.date);
          return dt >= start && dt <= end;
        }),
        weeksAgo === 0 ? 'This Wk' : `Wk -${weeksAgo}`
      );
    });
  }

  // Yearly: 12 months of current calendar year
  const yr = now.getFullYear();
  return Array.from({ length: 12 }, (_, m) => {
    const label = new Date(yr, m, 1).toLocaleDateString(undefined, { month: 'short' });
    return summarizeSlice(
      workouts.filter((w) => {
        const dt = new Date(w.date);
        return dt.getFullYear() === yr && dt.getMonth() === m;
      }),
      cardio.filter((c) => {
        const dt = new Date(c.date);
        return dt.getFullYear() === yr && dt.getMonth() === m;
      }),
      label
    );
  });
}

export function getTodayEstimatedWorkoutCalories(
  completedWorkouts: CompletedWorkout[],
  cardioRecords: CardioSession[],
  weightKg: number
): { workoutCalories: number; cardioCalories: number; totalBurn: number; activeMinutes: number } {
  const report = buildCalorieAnalyticsReport({
    range: 'daily',
    completedWorkouts,
    cardioRecords,
    dailySteps: [],
    weightKg,
    dailyTargetKcal: 350,
  });
  return {
    workoutCalories: report.totalWorkoutCalories,
    cardioCalories: report.standaloneCardioCalories,
    totalBurn: report.totalWorkoutCalories + report.standaloneCardioCalories,
    activeMinutes: Math.round(report.totalActiveSeconds / 60),
  };
}

export function computeHistoricalExerciseCalories(
  rec: ExerciseRecord,
  weightKg: number
): number {
  if (typeof rec.estimatedCalories === 'number' && rec.estimatedCalories > 0) {
    return rec.estimatedCalories;
  }
  return estimateExerciseCalories({
    exerciseId: rec.exerciseId,
    weightKg,
    setsCompleted: rec.setsCompleted,
    reps: rec.repsCompleted,
    loadKg: rec.weightKg,
    activeDurationSeconds: rec.activeDurationSeconds,
    distanceKm: rec.distanceKm,
    rpe: rec.rpe,
  }).estimatedCalories;
}
