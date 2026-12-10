import React, { useMemo } from 'react';
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  BedDouble,
  ChevronRight,
  Dumbbell,
  Flame,
  Footprints,
  History,
  Play,
  Timer,
  TrendingUp,
  Utensils,
} from 'lucide-react';
import { useFitness } from '../context/FitnessContext';
import { getTodayDayOfWeek } from '../db/database';
import { DAYS_OF_WEEK } from '../data/programs';
import { getTodayEstimatedWorkoutCalories } from '../utils/calorieEngine';
import {
  calculateWorkoutStreak,
  energyFromKcal,
  formatWeight,
  getWeeklySummary,
  GOAL_LABELS,
  toLocalDateKey,
} from '../utils/fitnessMath';
import { analyzeMuscleRecovery, estimateMifflinStJeorTargets } from '../utils/progressionEngine';

export const HomeScreen: React.FC = () => {
  const {
    profile,
    settings,
    schedules,
    completedWorkouts,
    cardioRecords,
    nutritionLogs,
    dailySteps,
    sleepRecoveryLogs,
    setScreen,
    navigateTab,
  } = useFitness();

  const todayDay = getTodayDayOfWeek();
  const todaySchedule = schedules.find((d) => d.dayOfWeek === todayDay) || schedules[0];
  const todayKey = toLocalDateKey(new Date());

  const todayCompleted = completedWorkouts.filter((w) => toLocalDateKey(w.date) === todayKey);
  const todayCompletionPct =
    todayCompleted.length > 0
      ? Math.max(...todayCompleted.map((w) => w.completionPercentage))
      : 0;

  const todayStepRec = dailySteps.find((d) => d.dateKey === todayKey);
  const todayStepsCount = todayStepRec?.totalSteps || 0;
  const todayStepGoal = todayStepRec?.goalSteps || settings.dailyStepGoal || 8000;
  const todayStepCals = todayStepRec?.estimatedCalories || 0;

  const todayBurnSummary = useMemo(
    () =>
      getTodayEstimatedWorkoutCalories(
        completedWorkouts,
        cardioRecords,
        profile?.weightKg || 72
      ),
    [completedWorkouts, cardioRecords, profile?.weightKg]
  );

  const dailyBurnTargetKcal = settings.dailyBurnTargetKcal || 350;
  const workoutBurnProgressPct = Math.min(
    100,
    Math.round((todayBurnSummary.totalBurn / Math.max(1, dailyBurnTargetKcal)) * 100)
  );

  const todayFoodCalories = useMemo(
    () =>
      nutritionLogs
        .filter((n) => n.dateKey === todayKey)
        .reduce((sum, n) => sum + n.calories, 0),
    [nutritionLogs, todayKey]
  );
  const nutritionTargets = settings.nutritionTargets || estimateMifflinStJeorTargets(profile);

  const todayMinutes =
    todayBurnSummary.activeMinutes + (todayStepRec?.activeMinutes || 0);

  const streak = calculateWorkoutStreak(completedWorkouts);
  const weekly = getWeeklySummary(completedWorkouts);
  const recoverySummary = useMemo(
    () => analyzeMuscleRecovery(completedWorkouts, sleepRecoveryLogs),
    [completedWorkouts, sleepRecoveryLogs]
  );

  const todayIndex = DAYS_OF_WEEK.indexOf(todayDay);
  let upcomingWorkout = schedules.find(
    (s, idx) => idx > todayIndex && !s.isRecoveryDay && s.exercises.length > 0
  );
  if (!upcomingWorkout) {
    upcomingWorkout = schedules.find((s) => s.dayOfWeek !== todayDay && !s.isRecoveryDay);
  }

  const greetingHour = new Date().getHours();
  const greeting =
    greetingHour < 12 ? 'Good morning' : greetingHour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-6">
      {/* Greeting & Goal */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {todayDay} · {profile ? GOAL_LABELS[profile.primaryGoal] : 'Personal Fitness'}
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-[#101828] dark:text-white text-balance">
            {greeting}, {profile?.name || 'Athlete'}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setScreen({ type: 'daily_workout' })}
            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-[#1769FF] hover:bg-slate-50 dark:hover:bg-slate-800 transition whitespace-nowrap"
          >
            Daily Workout
          </button>
          <button
            type="button"
            onClick={() => setScreen({ type: 'machine_hub' })}
            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition whitespace-nowrap"
          >
            Gym Machines
          </button>
          <button
            type="button"
            onClick={() => setScreen({ type: 'muscle_coverage' })}
            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition whitespace-nowrap"
          >
            Muscle Map
          </button>
          <button
            type="button"
            onClick={() => setScreen({ type: 'workout_programs' })}
            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition whitespace-nowrap"
          >
            Programs
          </button>
        </div>
      </div>

      {/* Dominant Focal Card: Today's Workout */}
      <section className="grid lg:grid-cols-3 gap-4 items-stretch">
        <div className="lg:col-span-2 relative overflow-hidden rounded-3xl bg-[#101828] text-white p-5 sm:p-6 md:p-7 flex flex-col justify-between min-h-[185px] sm:min-h-[240px]">
          <img
            src="/src/assets/images/hero_athletic_training_1796400097708.jpg"
            alt="Today's training session"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#101828] via-[#101828]/85 to-[#101828]/45" />

          <div className="relative z-10 flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-blue-300">
                Today&apos;s Workout · {todaySchedule?.dayOfWeek || todayDay}
              </p>
              <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-white">
                {todaySchedule?.isRecoveryDay
                  ? `${todaySchedule.title} (Recovery)`
                  : todaySchedule?.title || 'Custom Training Session'}
              </h2>
              <p className="mt-1.5 text-sm text-slate-300">
                {todaySchedule?.isRecoveryDay
                  ? 'Active mobility & light walking focus'
                  : `${todaySchedule?.exercises.length ?? 0} exercises · ${todaySchedule?.durationMinutes ?? 30} min · ${todaySchedule?.difficulty || 'Beginner'}`}
              </p>
            </div>

            <div className="text-right shrink-0">
              <div className="font-mono-num text-2xl font-bold text-white">
                {todayCompletionPct}%
              </div>
              <div className="text-[11px] text-slate-300">Completed</div>
            </div>
          </div>

          <div className="relative z-10 mt-6 flex flex-wrap items-center gap-3">
            {todaySchedule && !todaySchedule.isRecoveryDay && todaySchedule.exercises.length > 0 ? (
              <button
                type="button"
                onClick={() =>
                  setScreen({ type: 'active_workout', dayOfWeek: todaySchedule.dayOfWeek })
                }
                className="min-h-[48px] px-6 py-3 rounded-xl bg-[#1769FF] text-white text-sm font-semibold flex items-center gap-2 hover:bg-[#1255D6] active:scale-[0.98] transition shadow-lg shadow-[#1769FF]/30 whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>START WORKOUT</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigateTab('workouts')}
                className="min-h-[48px] px-6 py-3 rounded-xl bg-[#1769FF] text-white text-sm font-semibold flex items-center gap-2 hover:bg-[#1255D6] transition whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>View Weekly Plan</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setScreen({ type: 'daily_workout', dayOfWeek: todayDay })}
              className="min-h-[48px] px-4 py-3 rounded-xl bg-white/10 backdrop-blur-sm text-white text-sm font-medium hover:bg-white/20 transition whitespace-nowrap"
            >
              Preview Plan & Weights
            </button>
          </div>
        </div>

        {/* Daily Activity Summary + Upcoming Workout */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Daily Activity Summary
              </span>
              <button
                type="button"
                onClick={() => setScreen({ type: 'calorie_analytics' })}
                className="text-xs font-semibold text-[#1769FF] flex items-center gap-1 hover:underline"
              >
                <Activity className="w-3.5 h-3.5" />
                <span>Analytics</span>
              </button>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-4">
              <div>
                <div className="font-mono-num text-2xl font-bold text-[#101828] dark:text-white">
                  ~{energyFromKcal(todayBurnSummary.totalBurn, settings.energyUnit).toLocaleString()}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Est. {settings.energyUnit} workout burn
                </div>
              </div>
              <div>
                <div className="font-mono-num text-2xl font-bold text-[#101828] dark:text-white">
                  {todayMinutes}m
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Active time</div>
              </div>
            </div>

            {/* Daily Workout Burn Target Progress */}
            <div className="mt-3 space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-medium text-slate-600 dark:text-slate-300">
                  Target: {energyFromKcal(dailyBurnTargetKcal, settings.energyUnit)} {settings.energyUnit}
                </span>
                <span className="font-mono-num font-semibold text-[#16A34A]">
                  {workoutBurnProgressPct}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#16A34A] transition-all"
                  style={{ width: `${workoutBurnProgressPct}%` }}
                />
              </div>
              {todayStepCals > 0 && (
                <p className="text-[11px] text-slate-400 dark:text-slate-500">
                  Plus ~{energyFromKcal(todayStepCals, settings.energyUnit)} est. {settings.energyUnit} from steps (tracked separately)
                </p>
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Upcoming Workout
              </span>
              {upcomingWorkout && (
                <button
                  type="button"
                  onClick={() =>
                    setScreen({
                      type: 'daily_workout',
                      dayOfWeek: upcomingWorkout!.dayOfWeek,
                    })
                  }
                  className="text-xs font-semibold text-[#1769FF] flex items-center gap-0.5 hover:underline"
                >
                  <span>Preview</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <p className="mt-1 font-semibold text-sm text-[#101828] dark:text-white truncate">
              {upcomingWorkout
                ? `${upcomingWorkout.dayOfWeek} · ${upcomingWorkout.title}`
                : 'Schedule a workout in Planner'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {upcomingWorkout
                ? `${upcomingWorkout.exercises.length} exercises · ${upcomingWorkout.durationMinutes} min`
                : 'Tap Workouts to customize'}
            </p>
          </div>
        </div>
      </section>

      {/* 4-Column KPI Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Workout Streak</span>
            <Flame className="w-4 h-4 text-[#16A34A]" />
          </div>
          <div className="mt-2 font-mono-num text-2xl font-bold text-[#101828] dark:text-white">
            {streak} {streak === 1 ? 'day' : 'days'}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {completedWorkouts.length} total sessions
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Current Weight</span>
            <TrendingUp className="w-4 h-4 text-[#1769FF]" />
          </div>
          <div className="mt-2 font-mono-num text-2xl font-bold text-[#101828] dark:text-white">
            {profile ? formatWeight(profile.weightKg, settings.weightUnit) : '—'}
          </div>
          <button
            type="button"
            onClick={() => setScreen({ type: 'weight_tracker' })}
            className="mt-1 text-xs font-medium text-[#1769FF] hover:underline"
          >
            Update weight
          </button>
        </div>

        <button
          type="button"
          onClick={() => setScreen({ type: 'pedometer' })}
          className="text-left bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 hover:border-[#1769FF] transition"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Daily Steps</span>
            <Footprints className="w-4 h-4 text-[#1769FF]" />
          </div>
          <div className="mt-2 font-mono-num text-2xl font-bold text-[#101828] dark:text-white">
            {todayStepsCount.toLocaleString()}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Goal {todayStepGoal.toLocaleString()} · Pedometer
          </p>
        </button>

        <button
          type="button"
          onClick={() => setScreen({ type: 'nutrition_tracker' })}
          className="text-left bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 hover:border-[#1769FF] transition"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Nutrition Log</span>
            <Utensils className="w-4 h-4 text-[#16A34A]" />
          </div>
          <div className="mt-2 font-mono-num text-2xl font-bold text-[#101828] dark:text-white">
            {energyFromKcal(todayFoodCalories, settings.energyUnit).toLocaleString()}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            / {energyFromKcal(nutritionTargets.dailyCalories, settings.energyUnit).toLocaleString()} {settings.energyUnit}
          </p>
        </button>
      </section>

      {/* Samsung Health-inspired Training & Analytics Hub Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => setScreen({ type: 'calorie_analytics' })}
          className="text-left bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-2 hover:border-[#1769FF] transition"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F97316]">
              <Flame className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Calorie Analytics</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
              Daily, weekly & yearly burn
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => setScreen({ type: 'exercise_progress' })}
          className="text-left bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-2 hover:border-[#1769FF] transition"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1769FF]">
              <BarChart3 className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Exercise Progress</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
              PRs, reps & load charts
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => setScreen({ type: 'workout_history' })}
          className="text-left bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-2 hover:border-[#1769FF] transition"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#16A34A]">
              <History className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Workout History</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
              Past sessions & exercise logs
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => setScreen({ type: 'workout_programs' })}
          className="text-left bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-2 hover:border-[#1769FF] transition"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#101828] dark:text-white">
              <Dumbbell className="w-3.5 h-3.5 text-[#1769FF] shrink-0" />
              <span className="truncate">Programs (A–I)</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
              9 categories & 7-day splits
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
        </button>
      </section>

      {/* Recovery & Weekly Health Strip */}
      <section className="grid sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setScreen({ type: 'recovery_tracker' })}
          className="text-left bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3 hover:border-[#1769FF] transition"
        >
          <div className="flex items-center gap-3 min-w-0">
            <BedDouble
              className={`w-5 h-5 shrink-0 ${
                recoverySummary.needsRecoveryDay ? 'text-amber-500' : 'text-[#16A34A]'
              }`}
            />
            <div className="min-w-0">
              <div className="font-semibold text-sm text-[#101828] dark:text-white">
                {recoverySummary.needsRecoveryDay ? 'Recovery Advisory Active' : 'Recovery & Sleep Status'}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {recoverySummary.avgSleepHours
                  ? `Avg ${recoverySummary.avgSleepHours}h sleep · `
                  : ''}
                {recoverySummary.hoursSinceLastWorkout !== null
                  ? `${recoverySummary.hoursSinceLastWorkout}h since last session`
                  : 'Log sleep & readiness'}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => setScreen({ type: 'fitness_tests' })}
          className="text-left bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3 hover:border-[#1769FF] transition"
        >
          <div className="flex items-center gap-3 min-w-0">
            <Timer className="w-5 h-5 text-[#1769FF] shrink-0" />
            <div className="min-w-0">
              <div className="font-semibold text-sm text-[#101828] dark:text-white">
                Weekly Fitness Assessments
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Test max push-ups, pull-ups, plank, squats & endurance ({weekly.sessionsCount}wk)
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
        </button>
      </section>

      {/* Specialized Calisthenics & Cardio Trainers */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-xl font-bold text-[#101828] dark:text-white">
            Skill Progressions & Cardio
          </h2>
          <button
            type="button"
            onClick={() => setScreen({ type: 'exercise_library' })}
            className="text-xs font-semibold text-[#1769FF] hover:underline"
          >
            Exercise Library
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              title: 'Chin-Up Trainer',
              sub: '6-stage vertical pull ladder',
              action: () => setScreen({ type: 'chinup_trainer' }),
            },
            {
              title: 'Push-Up Trainer',
              sub: 'Form-verified press progression',
              action: () => setScreen({ type: 'pushup_trainer' }),
            },
            {
              title: 'Plank Trainer',
              sub: '15s to 180s countdown holds',
              action: () => setScreen({ type: 'plank_trainer' }),
            },
            {
              title: 'Cardio & Walking',
              sub: 'Run, walk, cycle & intervals',
              action: () => setScreen({ type: 'cardio_tracker' }),
            },
          ].map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={item.action}
              className="min-h-[68px] text-left bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between hover:border-[#1769FF] transition"
            >
              <div>
                <div className="font-semibold text-sm text-[#101828] dark:text-white">
                  {item.title}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{item.sub}</div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
