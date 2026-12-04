import { CompletedWorkout, FitnessGoalType, WeightEntry } from '../types/fitness';

export const GOAL_LABELS: Record<FitnessGoalType, string> = {
  lose_fat: 'Lose Body Fat',
  build_muscle: 'Build Muscle',
  improve_strength: 'Improve Strength',
  master_calisthenics: 'Master Calisthenics',
  cardio_endurance: 'Cardiovascular Endurance',
  increase_flexibility: 'Increase Flexibility',
};

export function calculateBMI(weightKg: number, heightCm: number): {
  bmi: number;
  category: string;
} {
  if (!weightKg || !heightCm || heightCm <= 0) {
    return { bmi: 0, category: 'Not set' };
  }
  const heightM = heightCm / 100;
  const bmi = Number((weightKg / (heightM * heightM)).toFixed(1));
  let category = 'Healthy range';
  if (bmi < 18.5) category = 'Underweight range';
  else if (bmi < 25) category = 'Healthy range';
  else if (bmi < 30) category = 'Overweight range';
  else category = 'Elevated range';
  return { bmi, category };
}

export function formatWeight(weightKg: number, unit: 'kg' | 'lbs'): string {
  if (!weightKg) return '—';
  if (unit === 'lbs') {
    return `${(weightKg * 2.20462).toFixed(1)} lbs`;
  }
  return `${weightKg.toFixed(1)} kg`;
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function toLocalDateKey(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function calculateWorkoutStreak(completedWorkouts: CompletedWorkout[]): number {
  if (completedWorkouts.length === 0) return 0;
  const uniqueDays = Array.from(
    new Set(completedWorkouts.map((w) => toLocalDateKey(w.date)))
  ).sort((a, b) => (a > b ? -1 : 1));

  const todayKey = toLocalDateKey(new Date());
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = toLocalDateKey(yesterday);

  if (uniqueDays[0] !== todayKey && uniqueDays[0] !== yesterdayKey) {
    return 0;
  }

  let streak = 1;
  for (let i = 0; i < uniqueDays.length - 1; i++) {
    const curr = new Date(`${uniqueDays[i]}T12:00:00`);
    const next = new Date(`${uniqueDays[i + 1]}T12:00:00`);
    const diffDays = Math.round((curr.getTime() - next.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

export function getWeeklySummary(completedWorkouts: CompletedWorkout[]) {
  const now = new Date();
  const day = now.getDay(); // 0 Sun..6 Sat
  const diffToMonday = day === 0 ? 6 : day - 1;
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(now.getDate() - diffToMonday);

  const thisWeek = completedWorkouts.filter((w) => new Date(w.date) >= monday);
  const totalCalories = thisWeek.reduce((sum, w) => sum + w.caloriesBurned, 0);
  const totalMinutes = Math.round(
    thisWeek.reduce((sum, w) => sum + w.durationSeconds, 0) / 60
  );
  const avgCompletion =
    thisWeek.length > 0
      ? Math.round(
          thisWeek.reduce((sum, w) => sum + w.completionPercentage, 0) / thisWeek.length
        )
      : 0;

  return {
    sessionsCount: thisWeek.length,
    totalCalories,
    totalMinutes,
    avgCompletion,
  };
}

export function getSortedWeightHistory(entries: WeightEntry[]): WeightEntry[] {
  return [...entries].sort((a, b) => (a.date > b.date ? 1 : -1));
}
