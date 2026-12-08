import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  BedDouble,
  Check,
  Play,
  Send,
  Sparkles,
  TrendingUp,
  WifiOff,
} from 'lucide-react';
import { useFitness } from '../context/FitnessContext';
import { EXERCISES, getExerciseById } from '../data/exercises';
import { DAYS_OF_WEEK, WORKOUT_PROGRAMS, buildInitialScheduleFromProgram } from '../data/programs';
import { putMany } from '../db/database';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { DayOfWeek, WorkoutDaySchedule } from '../types/fitness';
import { generateLocalCoachInsights } from '../utils/aiCoachEngine';
import { GOAL_LABELS } from '../utils/fitnessMath';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

function useRealUserCoachContext() {
  const {
    profile,
    bodyMeasurements,
    weightHistory,
    completedWorkouts,
    exerciseRecords,
    chinUpProgress,
    pushUpProgress,
    plankRecords,
    cardioRecords,
    schedules,
  } = useFitness();

  return useMemo(
    () => ({
      profile: profile
        ? {
            name: profile.name,
            age: profile.age,
            heightCm: profile.heightCm,
            weightKg: profile.weightKg,
            experience: profile.experience,
            primaryGoal: GOAL_LABELS[profile.primaryGoal],
            equipment: profile.equipment,
            workoutDays: profile.workoutDays,
            dailyMinutesAvailable: profile.dailyMinutesAvailable,
          }
        : null,
      recentWeightEntries: weightHistory.slice(-10),
      latestBodyMeasurement:
        bodyMeasurements.length > 0 ? bodyMeasurements[bodyMeasurements.length - 1] : null,
      completedWorkoutsCount: completedWorkouts.length,
      recentCompletedWorkouts: completedWorkouts.slice(-8),
      recentExerciseRecords: exerciseRecords.slice(-15),
      chinUpProgress: chinUpProgress.slice(-5),
      pushUpProgress: pushUpProgress.slice(-5),
      plankBestSeconds:
        plankRecords.length > 0 ? Math.max(...plankRecords.map((p) => p.heldSeconds)) : null,
      recentCardio: cardioRecords.slice(-5),
      currentWeeklySchedule: schedules.map((s) => ({
        dayOfWeek: s.dayOfWeek,
        title: s.title,
        isRecoveryDay: s.isRecoveryDay,
        exerciseCount: s.exercises.length,
      })),
    }),
    [
      profile,
      bodyMeasurements,
      weightHistory,
      completedWorkouts,
      exerciseRecords,
      chinUpProgress,
      pushUpProgress,
      plankRecords,
      cardioRecords,
      schedules,
    ]
  );
}

export const AICoachScreen: React.FC = () => {
  const {
    profile,
    schedules,
    completedWorkouts,
    exerciseRecords,
    cardioRecords,
    sleepRecoveryLogs,
    setScreen,
  } = useFitness();
  const isOnline = useOnlineStatus();
  const coachContext = useRealUserCoachContext();

  const insights = useMemo(
    () =>
      generateLocalCoachInsights({
        profile,
        schedules,
        completedWorkouts,
        exerciseRecords,
        cardioRecords,
        sleepRecoveryLogs,
      }),
    [profile, schedules, completedWorkouts, exerciseRecords, cardioRecords, sleepRecoveryLogs]
  );

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `Hi ${
        profile?.name || 'there'
      }. I read your actual workout logs (${completedWorkouts.length} completed sessions) and body metrics stored on this device. Ask me to analyze your training history, suggest exercise swaps, adjust progressive overload, or explain form cues.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);

  const quickPrompts = [
    'Analyze my logged workout history and suggest my next overload step',
    'Which recovery day adjustments fit my current weekly schedule?',
    'Suggest bodyweight alternatives for my current exercises',
    'Explain proper chin-up and push-up form cues',
  ];

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setStatusError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/coach/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: nextMessages.slice(-8).map((m) => ({ role: m.role, content: m.content })),
          context: coachContext,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setStatusError(
          data?.message ||
            'AI Coach is currently unavailable. Your offline workout tracker remains fully active.'
        );
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data.reply,
        },
      ]);
    } catch {
      setStatusError(
        'Cannot reach AI Coach right now (offline or network error). All local training logs remain available.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#1769FF]">
            Grounded in Your Device Records
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#101828] dark:text-white">
            AI Fitness Coach
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setScreen({ type: 'ai_generator' })}
          className="self-start sm:self-auto min-h-[44px] px-4 rounded-xl bg-[#1769FF] text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
        >
          <Sparkles className="w-4 h-4" />
          <span>AI Workout Generator</span>
        </button>
      </div>

      {!isOnline && (
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 p-3.5 flex items-center gap-2.5 text-xs text-amber-800 dark:text-amber-200">
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>
            Offline mode active. On-device Coach Insights, Plateau Detection, and the Workout
            Generator work 100% offline; conversational chat resumes when internet reconnects.
          </span>
        </div>
      )}

      {/* On-Device Intelligent Coaching Panel (Works 100% Offline) */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#1769FF] flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5" />
              <span>Recommended Next Workout</span>
            </span>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {insights.nextWorkoutDay}
            </span>
          </div>
          <h2 className="font-display text-lg font-bold text-[#101828] dark:text-white">
            {insights.nextWorkoutTitle}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {insights.nextWorkoutReason}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() =>
                setScreen({ type: 'active_workout', dayOfWeek: insights.nextWorkoutDay })
              }
              className="min-h-[38px] px-3.5 rounded-xl bg-[#1769FF] text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Start Workout</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setScreen({ type: 'daily_workout', dayOfWeek: insights.nextWorkoutDay })
              }
              className="min-h-[38px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Preview Plan
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`text-xs font-semibold flex items-center gap-1.5 ${
                insights.recoveryAdvice.status === 'rest_recommended'
                  ? 'text-amber-600 dark:text-amber-400'
                  : insights.recoveryAdvice.status === 'caution'
                  ? 'text-[#1769FF]'
                  : 'text-[#16A34A]'
              }`}
            >
              <BedDouble className="w-3.5 h-3.5" />
              <span>Recovery & Intensity Guidance</span>
            </span>
          </div>
          <div className="font-semibold text-sm text-[#101828] dark:text-white">
            {insights.recoveryAdvice.headline}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {insights.recoveryAdvice.detail}
          </p>
          <p className="text-xs font-medium text-[#1769FF]">
            Intensity cue: {insights.intensityAdjustment}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {insights.weeklyMomentumSummary}
          </p>
        </div>
      </section>

      {(insights.plateaus.length > 0 || insights.overloadQueue.length > 0) && (
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
          {insights.plateaus.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Plateau Alerts Detected</span>
              </div>
              {insights.plateaus.map((pl) => (
                <div
                  key={pl.exerciseId}
                  className="text-xs text-slate-700 dark:text-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 py-1.5 border-b last:border-b-0 border-slate-100 dark:border-slate-800"
                >
                  <div>
                    <span className="font-semibold text-[#101828] dark:text-white">
                      {pl.exerciseName}
                    </span>{' '}
                    — {pl.suggestion}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setScreen({ type: 'exercise_progress', initialExerciseId: pl.exerciseId })
                    }
                    className="text-xs font-semibold text-[#1769FF] hover:underline shrink-0 text-left"
                  >
                    Inspect Trend
                  </button>
                </div>
              ))}
            </div>
          )}

          {insights.overloadQueue.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[#16A34A] flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Progressive Overload Ready</span>
              </div>
              {insights.overloadQueue.map((ov) => (
                <div
                  key={ov.exerciseId}
                  className="text-xs text-slate-700 dark:text-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5"
                >
                  <div>
                    <span className="font-semibold text-[#101828] dark:text-white">
                      {ov.exerciseName}
                    </span>{' '}
                    — {ov.recommendation}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setScreen({ type: 'exercise_progress', initialExerciseId: ov.exerciseId })
                    }
                    className="text-xs font-semibold text-[#1769FF] hover:underline shrink-0 text-left"
                  >
                    View Chart
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Quick Prompts */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {quickPrompts.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => sendMessage(p)}
            disabled={loading}
            className="min-h-[38px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-[#1769FF] whitespace-nowrap shrink-0"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Chat Thread */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4 min-h-[360px] max-h-[55vh] overflow-y-auto">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                m.role === 'user'
                  ? 'bg-[#1769FF] text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="text-xs text-slate-500 animate-pulse">
            Analyzing your logged training data...
          </div>
        )}
      </div>

      {statusError && (
        <div className="rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-3 text-xs text-slate-700 dark:text-slate-300">
          {statusError}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about form, progressive overload, swaps, or recovery..."
          className="flex-1 min-h-[48px] rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1769FF]"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Send message"
          className="min-h-[48px] min-w-[48px] px-4 rounded-2xl bg-[#1769FF] text-white flex items-center justify-center disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};

interface GeneratedPlanDay {
  dayOfWeek: DayOfWeek;
  title: string;
  muscleGroups: string[];
  durationMinutes: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  isRecoveryDay: boolean;
  exercises: {
    exerciseId: string;
    sets: number;
    reps: string;
    restSeconds: number;
  }[];
}

interface GeneratedPlan {
  planName: string;
  summary: string;
  days: GeneratedPlanDay[];
}

export const AIGeneratorScreen: React.FC = () => {
  const { profile, reloadAllFromDatabase, navigateTab } = useFitness();
  const coachContext = useRealUserCoachContext();

  const [goal, setGoal] = useState(
    profile ? GOAL_LABELS[profile.primaryGoal] : 'Master Calisthenics'
  );
  const [focus, setFocus] = useState('Balanced Strength & Calisthenics');
  const [daysPerWeek, setDaysPerWeek] = useState(
    String(profile?.workoutDays.length || 4)
  );
  const [minutesPerSession, setMinutesPerSession] = useState(
    String(profile?.dailyMinutesAvailable || 35)
  );
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [generatedPlan, setGeneratedPlan] = useState<GeneratedPlan | null>(null);
  const [applied, setApplied] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setApplied(false);

    try {
      const res = await fetch('/api/coach/generate-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goal,
          focus,
          daysPerWeek: Number(daysPerWeek) || 4,
          minutesPerSession: Number(minutesPerSession) || 35,
          equipment: profile?.equipment || ['Bodyweight Only'],
          experience: profile?.experience || 'beginner',
          context: coachContext,
          availableExercises: EXERCISES.map((ex) => ({
            id: ex.id,
            name: ex.name,
            category: ex.category,
            equipment: ex.equipment,
            difficulty: ex.difficulty,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(
          data?.message ||
            'AI Generator is unavailable right now. You can build an offline template plan below.'
        );
        return;
      }

      if (Array.isArray(data.days) && data.days.length > 0) {
        setGeneratedPlan(data as GeneratedPlan);
      } else {
        setErrorMsg('Received incomplete plan format. Please try again.');
      }
    } catch {
      setErrorMsg(
        'Offline or network error. You can generate an offline template plan below.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleBuildOfflineTemplate = () => {
    const lowerGoal = goal.toLowerCase();
    const matched =
      WORKOUT_PROGRAMS.find((p) => lowerGoal.includes('fat') && p.id === 'prog-fat-loss') ||
      WORKOUT_PROGRAMS.find((p) => lowerGoal.includes('muscle') && p.id === 'prog-muscle') ||
      WORKOUT_PROGRAMS.find((p) => lowerGoal.includes('calisthenics') && p.id === 'prog-calisthenics') ||
      WORKOUT_PROGRAMS.find((p) => lowerGoal.includes('cardio') && p.id === 'prog-cardio') ||
      WORKOUT_PROGRAMS[0];

    setGeneratedPlan({
      planName: `${matched.name} (Offline Match)`,
      summary: matched.description,
      days: matched.days.map((d) => ({
        dayOfWeek: d.dayOfWeek,
        title: d.title,
        muscleGroups: d.muscleGroups,
        durationMinutes: d.durationMinutes,
        difficulty: d.difficulty,
        isRecoveryDay: d.isRecoveryDay,
        exercises: d.exercises.map((ex) => ({
          exerciseId: ex.exerciseId,
          sets: ex.sets,
          reps: ex.reps,
          restSeconds: ex.restSeconds,
        })),
      })),
    });
    setErrorMsg(null);
  };

  const handleApplyToCalendar = async () => {
    if (!generatedPlan) return;
    const now = new Date().toISOString();
    const fallbackDays = buildInitialScheduleFromProgram(WORKOUT_PROGRAMS[0]);

    const mapped: WorkoutDaySchedule[] = DAYS_OF_WEEK.map((dayName) => {
      const found = generatedPlan.days.find(
        (d) => d.dayOfWeek.toLowerCase() === dayName.toLowerCase()
      );
      if (!found) {
        const fb = fallbackDays.find((f) => f.dayOfWeek === dayName)!;
        return fb;
      }
      const validExercises = (found.exercises || [])
        .filter((ex) => Boolean(getExerciseById(ex.exerciseId)))
        .map((ex) => ({
          instanceId: `${ex.exerciseId}-${Math.random().toString(36).slice(2, 8)}`,
          exerciseId: ex.exerciseId,
          sets: Math.max(1, ex.sets || 3),
          reps: ex.reps || '10',
          restSeconds: Math.max(0, ex.restSeconds ?? 60),
        }));

      return {
        id: dayName,
        dayOfWeek: dayName,
        title: found.title || `${dayName} Session`,
        muscleGroups:
          Array.isArray(found.muscleGroups) && found.muscleGroups.length > 0
            ? found.muscleGroups
            : ['Full Body'],
        durationMinutes: found.isRecoveryDay ? 0 : found.durationMinutes || 35,
        difficulty:
          found.difficulty === 'Beginner' ||
          found.difficulty === 'Intermediate' ||
          found.difficulty === 'Advanced'
            ? found.difficulty
            : 'Intermediate',
        isRecoveryDay: Boolean(found.isRecoveryDay),
        exercises: found.isRecoveryDay ? [] : validExercises,
        updatedAt: now,
      };
    });

    await putMany('workoutSchedules', mapped);
    await reloadAllFromDatabase();
    setApplied(true);
    setTimeout(() => navigateTab('workouts'), 600);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigateTab('coach')}
          aria-label="Back to AI Coach"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <p className="text-xs font-semibold text-[#1769FF]">Tailored 7-Day Split</p>
          <h1 className="font-display text-3xl font-bold">AI Workout Generator</h1>
        </div>
      </div>

      <form
        onSubmit={handleGenerate}
        className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4"
      >
        <div className="grid sm:grid-cols-2 gap-3">
          <label className="block">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Goal
            </span>
            <input
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Training Focus
            </span>
            <input
              type="text"
              value={focus}
              onChange={(e) => setFocus(e.target.value)}
              className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Training Days / Week
            </span>
            <input
              type="number"
              min={2}
              max={6}
              value={daysPerWeek}
              onChange={(e) => setDaysPerWeek(e.target.value)}
              className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm tabular-nums"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Minutes / Session
            </span>
            <input
              type="number"
              min={15}
              max={90}
              value={minutesPerSession}
              onChange={(e) => setMinutesPerSession(e.target.value)}
              className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm tabular-nums"
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 min-h-[48px] rounded-xl bg-[#1769FF] text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4" />
            <span>{loading ? 'Generating Plan...' : 'Generate Custom AI Plan'}</span>
          </button>
          <button
            type="button"
            onClick={handleBuildOfflineTemplate}
            className="min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
          >
            Offline Smart Match
          </button>
        </div>

        {errorMsg && (
          <div className="rounded-xl bg-slate-100 dark:bg-slate-800 px-3.5 py-2.5 text-xs text-slate-700 dark:text-slate-300">
            {errorMsg}
          </div>
        )}
      </form>

      {generatedPlan && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-bold">{generatedPlan.planName}</h2>
              <p className="text-xs text-slate-500 mt-0.5">{generatedPlan.summary}</p>
            </div>
            <button
              type="button"
              onClick={handleApplyToCalendar}
              className="min-h-[44px] px-5 rounded-xl bg-[#16A34A] text-white text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap"
            >
              <Check className="w-4 h-4" />
              <span>{applied ? 'Applied!' : 'Apply to Weekly Calendar'}</span>
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {generatedPlan.days.map((d) => (
              <div
                key={d.dayOfWeek}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4"
              >
                <div className="flex justify-between text-xs font-semibold text-[#1769FF]">
                  <span>{d.dayOfWeek}</span>
                  <span>{d.isRecoveryDay ? 'Recovery' : `${d.durationMinutes} min`}</span>
                </div>
                <div className="font-semibold text-sm mt-1">{d.title}</div>
                <div className="text-xs text-slate-500 mt-1">
                  {d.isRecoveryDay
                    ? 'Active rest & recovery'
                    : d.exercises
                        .map((ex) => `${getExerciseById(ex.exerciseId)?.name || ex.exerciseId} (${ex.sets}×${ex.reps})`)
                        .join(', ')}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
