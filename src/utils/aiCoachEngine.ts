import { getExerciseById } from '../data/exercises';
import {
  CardioSession,
  CompletedWorkout,
  DayOfWeek,
  ExerciseRecord,
  SleepRecoveryLog,
  UserProfile,
  WorkoutDaySchedule,
} from '../types/fitness';
import { toLocalDateKey } from './fitnessMath';
import { analyzeExerciseProgression, analyzeMuscleRecovery } from './progressionEngine';

export interface PlateauAlert {
  exerciseId: string;
  exerciseName: string;
  sessionsStalled: number;
  suggestion: string;
}

export interface LocalCoachInsights {
  nextWorkoutTitle: string;
  nextWorkoutDay: DayOfWeek;
  nextWorkoutReason: string;
  recoveryAdvice: {
    status: 'good' | 'caution' | 'rest_recommended';
    headline: string;
    detail: string;
  };
  intensityAdjustment: string;
  plateaus: PlateauAlert[];
  overloadQueue: Array<{
    exerciseId: string;
    exerciseName: string;
    recommendation: string;
  }>;
  weeklyMomentumSummary: string;
}

/**
 * Generates real on-device AI coaching diagnostics from IndexedDB training logs,
 * sleep/recovery records, schedules, and user goals—working 100% offline.
 */
export function generateLocalCoachInsights(params: {
  profile: UserProfile | null;
  schedules: WorkoutDaySchedule[];
  completedWorkouts: CompletedWorkout[];
  exerciseRecords: ExerciseRecord[];
  cardioRecords: CardioSession[];
  sleepRecoveryLogs: SleepRecoveryLog[];
}): LocalCoachInsights {
  const {
    profile,
    schedules,
    completedWorkouts,
    exerciseRecords,
    cardioRecords,
    sleepRecoveryLogs,
  } = params;

  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' }) as DayOfWeek;
  const todaySchedule = schedules.find((s) => s.dayOfWeek === todayName) || schedules[0];
  const recovery = analyzeMuscleRecovery(completedWorkouts, sleepRecoveryLogs);

  const now = new Date();
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(now.getDate() - 7);
  const recentWorkouts = completedWorkouts.filter((w) => new Date(w.date) >= sevenDaysAgo);
  const recentCardio = cardioRecords.filter((c) => new Date(c.date) >= sevenDaysAgo);
  const todayKey = toLocalDateKey(now);
  const trainedToday = completedWorkouts.some((w) => toLocalDateKey(w.date) === todayKey);

  // 1. Recovery & Sleep Readiness
  let recoveryAdvice: LocalCoachInsights['recoveryAdvice'];
  const highFreqGroups = recovery.groupReports.filter((g) => g.status === 'high_frequency');
  if (
    (recovery.avgSleepHours !== null && recovery.avgSleepHours < 6.2) ||
    highFreqGroups.length >= 2
  ) {
    recoveryAdvice = {
      status: 'rest_recommended',
      headline: 'Prioritize Active Recovery or Light Mobility',
      detail:
        recovery.avgSleepHours !== null && recovery.avgSleepHours < 6.2
          ? `Recent sleep averages ${recovery.avgSleepHours}h. Swap heavy failure sets for mobility flow and brisk walking today.`
          : `${highFreqGroups.map((g) => g.group).join(', ')} show high 7-day frequency. Give those muscles 48h to rebuild.`,
    };
  } else if (recentWorkouts.length >= 5 && !trainedToday) {
    recoveryAdvice = {
      status: 'caution',
      headline: 'Steady Volume — Watch Joint Fatigue',
      detail: `You completed ${recentWorkouts.length} workouts this week. Keep 1–2 reps in reserve on compound lifts.`,
    };
  } else {
    recoveryAdvice = {
      status: 'good',
      headline: 'Ready for Productive Progressive Training',
      detail:
        recovery.avgSleepHours !== null
          ? `Sleep averages ${recovery.avgSleepHours}h with balanced muscle frequency.`
          : 'Recovery looks fresh across major muscle groups.',
    };
  }

  // 2. Plateau Detection (3+ non-skipped logs on same exercise with flat load & reps)
  const byExercise = new Map<string, ExerciseRecord[]>();
  for (const rec of exerciseRecords) {
    if (rec.status === 'skipped' || rec.setsCompleted <= 0) continue;
    const arr = byExercise.get(rec.exerciseId) || [];
    arr.push(rec);
    byExercise.set(rec.exerciseId, arr);
  }

  const plateaus: PlateauAlert[] = [];
  const overloadQueue: LocalCoachInsights['overloadQueue'] = [];

  for (const [exId, records] of byExercise.entries()) {
    const sorted = [...records].sort((a, b) => (a.date < b.date ? 1 : -1));
    const latest = sorted[0];
    const ex = getExerciseById(exId);
    const fb = analyzeExerciseProgression(exId, latest, exerciseRecords, sleepRecoveryLogs);

    if (fb.deltaType === 'weight' || fb.deltaType === 'reps' || fb.deltaType === 'time') {
      if (overloadQueue.length < 4) {
        overloadQueue.push({
          exerciseId: exId,
          exerciseName: latest.exerciseName,
          recommendation: fb.recommendationText,
        });
      }
    }

    if (sorted.length >= 3) {
      const lastThree = sorted.slice(0, 3);
      const weights = lastThree.map((r) => r.weightKg || 0);
      const repsNums = lastThree.map((r) => {
        const m = (r.repsCompleted || '').match(/\d+/);
        return m ? Number(m[0]) : 0;
      });
      const flatWeight = Math.max(...weights) - Math.min(...weights) <= 0.5;
      const flatReps = Math.max(...repsNums) - Math.min(...repsNums) <= 0;
      if (flatWeight && flatReps && plateaus.length < 3) {
        plateaus.push({
          exerciseId: exId,
          exerciseName: latest.exerciseName,
          sessionsStalled: 3,
          suggestion:
            ex?.category === 'Calisthenics'
              ? `Try adding 1 extra set, slowing the eccentric to 3 seconds, or swapping to ${ex.harderVariation || 'a tougher variation'} next session.`
              : `No change across 3 sessions. Add 1–2 reps per set first, or increase rest by 15–30s before bumping weight.`,
        });
      }
    }
  }

  // 3. Next Workout Recommendation
  let nextWorkoutTitle = todaySchedule?.title || 'Full-Body Conditioning';
  let nextWorkoutDay = todaySchedule?.dayOfWeek || todayName;
  let nextWorkoutReason = '';

  if (recoveryAdvice.status === 'rest_recommended') {
    nextWorkoutTitle = 'Active Recovery & Yoga Mobility Flow';
    nextWorkoutReason = 'High recent fatigue or low sleep makes light mobility + walking the highest-return choice today.';
  } else if (todaySchedule && !todaySchedule.isRecoveryDay) {
    nextWorkoutReason = `Matches your ${todayName} schedule (${todaySchedule.exercises.length} exercises · ${todaySchedule.muscleGroups.join(', ')}).`;
  } else {
    const fresh = recovery.groupReports.find((g) => g.status === 'fresh');
    nextWorkoutTitle = fresh ? `${fresh.group} & Conditioning Focus` : 'Active Recovery Walk';
    nextWorkoutReason = fresh
      ? `${fresh.group} is fully rested and ready — ideal time to train it today.`
      : 'Today is marked as recovery; enjoy a brisk walk and full-body stretching.';
  }

  // 4. Intensity Adjustment
  const goal = profile?.primaryGoal || 'build_muscle';
  let intensityAdjustment = 'Maintain RPE 7–8 with strict full range of motion.';
  if (recentWorkouts.length === 0) {
    intensityAdjustment =
      'Start at RPE 6–7 for your first 2 sessions this week to dial in technique and calibrate weights.';
  } else if (goal === 'lose_fat' && recentCardio.length === 0) {
    intensityAdjustment =
      'Add 15–20 minutes of incline walking, cycling, or jump rope post-lifting to accelerate weekly calorie burn.';
  } else if (plateaus.length > 0) {
    intensityAdjustment = `Deload or micro-progress stalled movements (${plateaus[0].exerciseName}) with slower 3s lowering tempo.`;
  } else if (overloadQueue.length > 0) {
    intensityAdjustment = `Form & recovery look solid—apply small progressive overload on ${overloadQueue[0].exerciseName}.`;
  }

  const weeklyMinutes = Math.round(
    recentWorkouts.reduce((sum, w) => sum + (w.activeDurationSeconds || w.durationSeconds), 0) / 60
  );

  const weeklyMomentumSummary = `${recentWorkouts.length} workouts & ${recentCardio.length} cardio logs in the past 7 days (~${weeklyMinutes} active min).`;

  return {
    nextWorkoutTitle,
    nextWorkoutDay,
    nextWorkoutReason,
    recoveryAdvice,
    intensityAdjustment,
    plateaus,
    overloadQueue,
    weeklyMomentumSummary,
  };
}
