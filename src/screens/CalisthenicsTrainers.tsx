import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  Camera,
  Check,
  CheckCircle2,
  Footprints,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import { ExerciseAnimator } from '../components/ExerciseAnimator';
import { useFitness } from '../context/FitnessContext';
import { getExerciseById } from '../data/exercises';
import {
  distanceFromKm,
  distanceToKm,
  formatDistance,
  formatDuration,
  formatEnergy,
  toLocalDateKey,
} from '../utils/fitnessMath';

const CHINUP_STAGES = [
  {
    index: 0,
    name: 'Dead Hangs',
    targetText: '3 sets × 30s hang',
    targetMetric: 30,
    unit: 'sec',
    cue: 'Grip bar shoulder-width, relax shoulders slightly, build grip & tendon tolerance.',
  },
  {
    index: 1,
    name: 'Scapular Pull-Ups',
    targetText: '3 sets × 10 reps',
    targetMetric: 10,
    unit: 'reps',
    cue: 'Keep arms straight and pull shoulder blades down and together.',
  },
  {
    index: 2,
    name: 'Assisted Chin-Ups',
    targetText: '3 sets × 8 reps',
    targetMetric: 8,
    unit: 'reps',
    cue: 'Use band or foot support with palms facing you; control every inch.',
  },
  {
    index: 3,
    name: 'Negative Chin-Ups',
    targetText: '3 sets × 6 slow 5s lowers',
    targetMetric: 6,
    unit: 'reps',
    cue: 'Step to top position, pause 1s with chin over bar, lower for 5 full seconds.',
  },
  {
    index: 4,
    name: 'Full Chin-Ups',
    targetText: '3 sets × 5 strict reps',
    targetMetric: 5,
    unit: 'reps',
    cue: 'Pull from full dead hang until chin clears bar without swinging legs.',
  },
  {
    index: 5,
    name: 'Multiple Chin-Ups',
    targetText: '4 sets × 8+ strict reps',
    targetMetric: 8,
    unit: 'reps',
    cue: 'Accumulate high-quality volume with 90–120s rest between sets.',
  },
];

export const ChinUpTrainerScreen: React.FC = () => {
  const { chinUpProgress, logChinUpSession, navigateTab, setScreen } = useFitness();
  const latestStage =
    chinUpProgress.length > 0
      ? chinUpProgress[chinUpProgress.length - 1].stageIndex
      : 0;

  const [selectedStage, setSelectedStage] = useState(latestStage);
  const [maxReps, setMaxReps] = useState(
    String(CHINUP_STAGES[latestStage]?.targetMetric ?? 8)
  );
  const [sets, setSets] = useState('3');
  const [goodForm, setGoodForm] = useState(true);
  const [loggedBanner, setLoggedBanner] = useState(false);

  const stage = CHINUP_STAGES[selectedStage];

  const stats = useMemo(() => {
    const maxSingle =
      chinUpProgress.length > 0
        ? Math.max(...chinUpProgress.map((s) => s.maxRepsOrSeconds))
        : 0;
    const totalVolume = chinUpProgress.reduce(
      (sum, s) => sum + s.totalRepsOrSeconds,
      0
    );
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const weeklySessions = new Set(
      chinUpProgress
        .filter((s) => new Date(s.date) >= sevenDaysAgo)
        .map((s) => toLocalDateKey(s.date))
    ).size;

    return { maxSingle, totalVolume, weeklySessions };
  }, [chinUpProgress]);

  const handleLog = async (e: React.FormEvent) => {
    e.preventDefault();
    const m = Math.max(1, Number(maxReps) || 1);
    const s = Math.max(1, Number(sets) || 1);
    await logChinUpSession({
      date: new Date().toISOString(),
      stageIndex: stage.index,
      stageName: stage.name,
      maxRepsOrSeconds: m,
      totalRepsOrSeconds: m * s,
      sets: s,
      goodForm,
    });
    setLoggedBanner(true);
    setTimeout(() => setLoggedBanner(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigateTab('home')}
            aria-label="Back to home"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <p className="text-xs font-semibold text-[#1769FF]">Calisthenics Progression</p>
            <h1 className="font-display text-3xl font-bold text-[#101828] dark:text-white">
              Chin-Up Trainer
            </h1>
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            setScreen({
              type: 'live_training',
              exerciseId: selectedStage === 0 ? 'arm-dead-hangs' : 'cal-chinups',
              targetSets: Number(sets) || 3,
              targetReps: String(stage.targetMetric),
              fromScreen: { type: 'chinup_trainer' },
            })
          }
          className="min-h-[44px] px-4 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shadow-sm transition"
        >
          <Camera className="w-4 h-4" />
          <span>START LIVE TRAINING</span>
        </button>
      </div>

      {/* Metrics Summary */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Max Reps / Hold</div>
          <div className="mt-1 font-mono-num text-2xl font-bold">{stats.maxSingle}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Total Volume</div>
          <div className="mt-1 font-mono-num text-2xl font-bold">{stats.totalVolume}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">7-Day Frequency</div>
          <div className="mt-1 font-mono-num text-2xl font-bold">
            {stats.weeklySessions}x
          </div>
        </div>
      </div>

      {/* 6-Level Progression Selector */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <h2 className="font-semibold text-base">6-Step Progression Ladder</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {CHINUP_STAGES.map((st) => (
            <button
              key={st.index}
              type="button"
              onClick={() => {
                setSelectedStage(st.index);
                setMaxReps(String(st.targetMetric));
              }}
              className={`min-h-[56px] p-3 rounded-xl border text-left transition ${
                selectedStage === st.index
                  ? 'bg-[#1769FF] text-white border-[#1769FF]'
                  : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200'
              }`}
            >
              <div className="text-[11px] opacity-80">Level {st.index + 1}</div>
              <div className="font-semibold text-sm">{st.name}</div>
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-5 pt-2 items-center">
          {(() => {
            const ex =
              getExerciseById(
                selectedStage === 0 ? 'arm-dead-hangs' : 'cal-chinups'
              ) || getExerciseById('cal-chinups');
            return ex ? <ExerciseAnimator exercise={ex} workoutCompact /> : null;
          })()}
          <form onSubmit={handleLog} className="space-y-3">
            <div>
              <p className="text-xs font-semibold text-[#1769FF]">
                Level {stage.index + 1} · {stage.targetText}
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{stage.cue}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Max {stage.unit} / set
                </span>
                <input
                  type="number"
                  min={1}
                  value={maxReps}
                  onChange={(e) => setMaxReps(e.target.value)}
                  className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Sets completed
                </span>
                <input
                  type="number"
                  min={1}
                  value={sets}
                  onChange={(e) => setSets(e.target.value)}
                  className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm tabular-nums"
                />
              </label>
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={goodForm}
                onChange={(e) => setGoodForm(e.target.checked)}
                className="w-4 h-4 accent-[#1769FF]"
              />
              <span className="text-sm text-slate-700 dark:text-slate-300">
                Completed with strict form (no kipping)
              </span>
            </label>

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-xl bg-[#1769FF] text-white text-sm font-semibold flex items-center justify-center gap-2"
            >
              {loggedBanner ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Session Logged</span>
                </>
              ) : (
                <span>Log Chin-Up Session</span>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Progress Over Time */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
        <h2 className="font-semibold text-base">Progress History</h2>
        {chinUpProgress.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">
            No chin-up sessions logged yet. Start at Level 1 Dead Hangs or your current level.
          </p>
        ) : (
          <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
            {[...chinUpProgress]
              .reverse()
              .slice(0, 8)
              .map((entry) => (
                <div key={entry.id} className="py-2.5 flex items-center justify-between text-sm">
                  <div>
                    <span className="font-medium text-[#101828] dark:text-white">
                      {entry.stageName}
                    </span>
                    <span className="text-xs text-slate-500 block">
                      {new Date(entry.date).toLocaleDateString()} ·{' '}
                      {entry.goodForm ? 'Strict form' : 'Form needs work'}
                    </span>
                  </div>
                  <span className="font-mono-num font-semibold">
                    {entry.sets} × {entry.maxRepsOrSeconds} ({entry.totalRepsOrSeconds} total)
                  </span>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
};

const PUSHUP_STAGES = [
  {
    index: 0,
    name: 'Wall Push-Ups',
    targetReps: 15,
    cue: 'Hands on wall at chest height; keep body straight from head to heels.',
  },
  {
    index: 1,
    name: 'Incline Push-Ups',
    targetReps: 12,
    cue: 'Hands on a sturdy bench or table; lower chest smoothly to edge.',
  },
  {
    index: 2,
    name: 'Knee Push-Ups',
    targetReps: 12,
    cue: 'Straight line from knees to head; elbows angled 45 degrees.',
  },
  {
    index: 3,
    name: 'Standard Push-Ups',
    targetReps: 12,
    cue: 'Full high plank, chest touches near floor, lock out cleanly.',
  },
  {
    index: 4,
    name: 'Diamond Push-Ups',
    targetReps: 10,
    cue: 'Thumbs and index fingers form a diamond under sternum; elbows stay close.',
  },
  {
    index: 5,
    name: 'Advanced Variations (Decline / Archer)',
    targetReps: 10,
    cue: 'Elevate feet or shift weight laterally for unilateral pressing mastery.',
  },
];

export const PushUpTrainerScreen: React.FC = () => {
  const { pushUpProgress, logPushUpSession, navigateTab, setScreen } = useFitness();

  // Compute safe recommended stage based strictly on performance + good form
  const recommendedStage = useMemo(() => {
    if (pushUpProgress.length === 0) return 0;
    const latest = pushUpProgress[pushUpProgress.length - 1];
    const target = PUSHUP_STAGES[latest.stageIndex]?.targetReps ?? 12;
    if (latest.goodForm && latest.repsPerSet >= target && latest.stageIndex < PUSHUP_STAGES.length - 1) {
      return latest.stageIndex + 1;
    }
    return latest.stageIndex;
  }, [pushUpProgress]);

  const latestSession = pushUpProgress[pushUpProgress.length - 1];
  const formBlockedProgression =
    latestSession &&
    (!latestSession.goodForm ||
      latestSession.repsPerSet < (PUSHUP_STAGES[latestSession.stageIndex]?.targetReps ?? 12));

  const [selectedStage, setSelectedStage] = useState(recommendedStage);
  const [repsPerSet, setRepsPerSet] = useState('10');
  const [sets, setSets] = useState('3');
  const [goodForm, setGoodForm] = useState(true);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const stage = PUSHUP_STAGES[selectedStage];

  const handleLog = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = Math.max(1, Number(repsPerSet) || 1);
    const s = Math.max(1, Number(sets) || 1);
    await logPushUpSession({
      date: new Date().toISOString(),
      stageIndex: stage.index,
      stageName: stage.name,
      repsPerSet: r,
      sets: s,
      totalReps: r * s,
      goodForm,
    });

    if (!goodForm) {
      setFeedbackMsg(
        `Session logged. Stay on ${stage.name} until every rep feels crisp with zero hip sag.`
      );
    } else if (r >= stage.targetReps && stage.index < PUSHUP_STAGES.length - 1) {
      const next = PUSHUP_STAGES[stage.index + 1];
      setFeedbackMsg(
        `Target achieved with clean form! Recommended next level: ${next.name}.`
      );
      setSelectedStage(next.index);
    } else {
      setFeedbackMsg(
        `Great work! Aim for ${stage.targetReps} clean reps on ${stage.name} before advancing.`
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigateTab('home')}
            aria-label="Back to home"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <p className="text-xs font-semibold text-[#1769FF]">Form-First Progression</p>
            <h1 className="font-display text-3xl font-bold text-[#101828] dark:text-white">
              Push-Up Trainer
            </h1>
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            setScreen({
              type: 'live_training',
              exerciseId:
                selectedStage <= 1
                  ? 'chest-incline-pushups'
                  : selectedStage === 4
                  ? 'chest-diamond-pushups'
                  : selectedStage === 5
                  ? 'chest-decline-pushups'
                  : 'cal-pushups',
              targetSets: Number(sets) || 3,
              targetReps: String(stage.targetReps),
              fromScreen: { type: 'pushup_trainer' },
            })
          }
          className="min-h-[44px] px-4 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shadow-sm transition"
        >
          <Camera className="w-4 h-4" />
          <span>START LIVE TRAINING</span>
        </button>
      </div>

      {/* Form Recommendation Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-start gap-3">
        {formBlockedProgression ? (
          <ShieldAlert className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
        ) : (
          <TrendingUp className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
        )}
        <div className="text-sm">
          <div className="font-semibold text-[#101828] dark:text-white">
            Recommended Level: {PUSHUP_STAGES[recommendedStage].name}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {formBlockedProgression
              ? 'Form check: Master your current level with strict alignment before moving up.'
              : `Hit ${PUSHUP_STAGES[recommendedStage].targetReps} clean reps per set with good form to unlock the next variation.`}
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {PUSHUP_STAGES.map((st) => (
            <button
              key={st.index}
              type="button"
              onClick={() => setSelectedStage(st.index)}
              className={`min-h-[56px] p-3 rounded-xl border text-left transition ${
                selectedStage === st.index
                  ? 'bg-[#1769FF] text-white border-[#1769FF]'
                  : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="text-[11px] opacity-80">
                Level {st.index + 1} · Target {st.targetReps} reps
              </div>
              <div className="font-semibold text-sm">{st.name}</div>
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-5 pt-2 items-center">
          {(() => {
            const targetId =
              selectedStage <= 1
                ? 'chest-incline-pushups'
                : selectedStage === 4
                ? 'chest-diamond-pushups'
                : selectedStage === 5
                ? 'chest-decline-pushups'
                : 'cal-pushups';
            const ex = getExerciseById(targetId) || getExerciseById('cal-pushups');
            return ex ? <ExerciseAnimator exercise={ex} workoutCompact /> : null;
          })()}
          <form onSubmit={handleLog} className="space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-300">{stage.cue}</p>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Reps per set
                </span>
                <input
                  type="number"
                  min={1}
                  value={repsPerSet}
                  onChange={(e) => setRepsPerSet(e.target.value)}
                  className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Sets
                </span>
                <input
                  type="number"
                  min={1}
                  value={sets}
                  onChange={(e) => setSets(e.target.value)}
                  className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm tabular-nums"
                />
              </label>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 block">
                Form Quality Assessment
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setGoodForm(true)}
                  className={`min-h-[42px] rounded-xl text-xs font-semibold border ${
                    goodForm
                      ? 'bg-[#16A34A] text-white border-[#16A34A]'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  Good Form
                </button>
                <button
                  type="button"
                  onClick={() => setGoodForm(false)}
                  className={`min-h-[42px] rounded-xl text-xs font-semibold border ${
                    !goodForm
                      ? 'bg-amber-500 text-white border-amber-500'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  Form Broke Down
                </button>
              </div>
            </div>

            {feedbackMsg && (
              <div className="rounded-xl bg-slate-100 dark:bg-slate-800 px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-200">
                {feedbackMsg}
              </div>
            )}

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-xl bg-[#1769FF] text-white text-sm font-semibold"
            >
              Log Push-Up Set
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const PLANK_TARGETS = [15, 20, 30, 45, 60, 90, 120, 180];

export const PlankTrainerScreen: React.FC = () => {
  const { plankRecords, logPlankSession, navigateTab, setScreen } = useFitness();
  const [targetSeconds, setTargetSeconds] = useState(45);
  const [remaining, setRemaining] = useState(45);
  const [running, setRunning] = useState(false);
  const [goodForm, setGoodForm] = useState(true);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (!running || remaining <= 0) return;
    const id = window.setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          setRunning(false);
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, remaining]);

  const selectLevel = (secs: number) => {
    setRunning(false);
    setTargetSeconds(secs);
    setRemaining(secs);
  };

  const handleLogHold = async () => {
    const held = Math.max(1, targetSeconds - remaining);
    await logPlankSession({
      date: new Date().toISOString(),
      targetSeconds,
      heldSeconds: held,
      completedTarget: remaining === 0,
      goodForm,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const bestHold =
    plankRecords.length > 0 ? Math.max(...plankRecords.map((p) => p.heldSeconds)) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigateTab('home')}
            aria-label="Back to home"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <p className="text-xs font-semibold text-[#1769FF]">
              Core Endurance · Best Hold: {bestHold}s
            </p>
            <h1 className="font-display text-3xl font-bold text-[#101828] dark:text-white">
              Plank Trainer
            </h1>
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            setScreen({
              type: 'live_training',
              exerciseId: 'cal-planks',
              targetSets: 3,
              targetReps: `${targetSeconds}s`,
              fromScreen: { type: 'plank_trainer' },
            })
          }
          className="min-h-[44px] px-4 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shadow-sm transition"
        >
          <Camera className="w-4 h-4" />
          <span>START LIVE TRAINING</span>
        </button>
      </div>

      {/* Progression Levels: 15s -> 180s */}
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
        {PLANK_TARGETS.map((secs) => (
          <button
            key={secs}
            type="button"
            onClick={() => selectLevel(secs)}
            className={`min-h-[44px] rounded-xl font-mono-num text-sm font-bold border transition ${
              targetSeconds === secs
                ? 'bg-[#1769FF] text-white border-[#1769FF]'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
            }`}
          >
            {secs}s
          </button>
        ))}
      </div>

      {/* Integrated Countdown Timer */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        {(() => {
          const ex = getExerciseById('cal-planks');
          return ex ? <ExerciseAnimator exercise={ex} workoutCompact /> : null;
        })()}

        <div className="text-center">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Target {targetSeconds}s Hold
          </div>
          <div className="mt-1 font-mono-num text-6xl font-bold text-[#101828] dark:text-white">
            {formatDuration(remaining)}
          </div>
          <div className="mt-3 w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-[#1769FF] transition-all duration-300"
              style={{
                width: `${((targetSeconds - remaining) / Math.max(1, targetSeconds)) * 100}%`,
              }}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {running ? (
            <button
              type="button"
              onClick={() => setRunning(false)}
              className="min-h-[48px] rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold flex items-center justify-center gap-2"
            >
              <Pause className="w-4 h-4" />
              <span>Pause</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (remaining === 0) setRemaining(targetSeconds);
                setRunning(true);
              }}
              className="min-h-[48px] rounded-xl bg-[#1769FF] text-white text-sm font-semibold flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{remaining < targetSeconds && remaining > 0 ? 'Resume' : 'Start'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setRemaining(targetSeconds);
            }}
            className="min-h-[48px] rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={handleLogHold}
            className="min-h-[48px] rounded-xl bg-[#16A34A] text-white text-sm font-semibold flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{savedNotice ? 'Saved' : 'Log Hold'}</span>
          </button>
        </div>

        <label className="flex items-center justify-center gap-2 text-sm text-slate-600 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={goodForm}
            onChange={(e) => setGoodForm(e.target.checked)}
            className="w-4 h-4 accent-[#1769FF]"
          />
          <span>Maintained neutral spine & braced glutes</span>
        </label>
      </div>
    </div>
  );
};

const CARDIO_CAL_PER_MIN = {
  Walking: 4.8,
  Running: 10.5,
  Cycling: 8.5,
  'Jump Rope': 11.5,
  'Mountain Climbers': 9.5,
} as const;

export const CardioTrackerScreen: React.FC = () => {
  const {
    cardioRecords,
    logCardioSession,
    profile,
    settings,
    updateSettings,
    setScreen,
    navigateTab,
  } = useFitness();
  const [activity, setActivity] = useState<
    'Walking' | 'Running' | 'Cycling' | 'Jump Rope' | 'Mountain Climbers'
  >('Running');
  const [durationMinutes, setDurationMinutes] = useState('25');
  const [distanceInput, setDistanceInput] = useState(() =>
    String(distanceFromKm(4.0, settings.distanceUnit))
  );
  const [effort, setEffort] = useState('Moderate Tempo');
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => setTimerSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const mins =
      timerSeconds >= 60
        ? Math.round(timerSeconds / 60)
        : Math.max(1, Number(durationMinutes) || 20);
    const weightScale = profile?.weightKg ? profile.weightKg / 70 : 1;
    const caloriesBurned = Math.round(CARDIO_CAL_PER_MIN[activity] * mins * weightScale);
    const rawDist = Number(distanceInput);
    const kmValue =
      rawDist > 0 ? Number(distanceToKm(rawDist, settings.distanceUnit).toFixed(3)) : undefined;

    await logCardioSession({
      date: new Date().toISOString(),
      activity,
      durationMinutes: mins,
      distanceKm: kmValue,
      caloriesBurned,
      avgPaceOrEffort: effort,
    });
    setTimerRunning(false);
    setTimerSeconds(0);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigateTab('home')}
            aria-label="Back to home"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <p className="text-xs font-semibold text-[#1769FF]">Endurance & Conditioning</p>
            <h1 className="font-display text-3xl font-bold text-[#101828] dark:text-white">
              Cardio Tracker
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex gap-1 p-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {(['km', 'mi', 'm'] as const).map((unit) => (
              <button
                key={unit}
                type="button"
                onClick={() => {
                  const currentKm = Number(distanceInput) > 0 ? distanceToKm(Number(distanceInput), settings.distanceUnit) : 0;
                  updateSettings({ distanceUnit: unit });
                  if (currentKm > 0) setDistanceInput(String(distanceFromKm(currentKm, unit)));
                }}
                className={`min-h-[34px] px-2.5 rounded-lg text-xs font-semibold ${
                  settings.distanceUnit === unit
                    ? 'bg-[#1769FF] text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {unit}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setScreen({ type: 'pedometer' })}
            className="min-h-[42px] px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold flex items-center gap-1.5"
          >
            <Footprints className="w-3.5 h-3.5 text-[#16A34A]" />
            <span>Steps</span>
          </button>
          <button
            type="button"
            onClick={() => setScreen({ type: 'unit_converter' })}
            className="min-h-[42px] px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold flex items-center gap-1.5"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-[#1769FF]" />
            <span>Converter</span>
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Live Cardio Stopwatch</span>
            <span className="font-mono-num text-2xl font-bold text-[#1769FF]">
              {formatDuration(timerSeconds)}
            </span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTimerRunning((r) => !r)}
              className="flex-1 min-h-[44px] rounded-xl bg-[#101828] dark:bg-white text-white dark:text-[#101828] text-xs font-semibold"
            >
              {timerRunning ? 'Pause Stopwatch' : 'Start Stopwatch'}
            </button>
            <button
              type="button"
              onClick={() => {
                setTimerRunning(false);
                if (timerSeconds >= 60) {
                  setDurationMinutes(String(Math.round(timerSeconds / 60)));
                }
                setTimerSeconds(0);
              }}
              className="min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
            >
              Reset
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <label className="block">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Activity
              </span>
              <select
                value={activity}
                onChange={(e) => setActivity(e.target.value as typeof activity)}
                className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm"
              >
                <option value="Walking">Walking</option>
                <option value="Running">Running</option>
                <option value="Cycling">Cycling</option>
                <option value="Jump Rope">Jump Rope</option>
                <option value="Mountain Climbers">Mountain Climbers</option>
              </select>
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Duration (min)
                </span>
                <input
                  type="number"
                  min={1}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Distance ({settings.distanceUnit}, opt.)
                </span>
                <input
                  type="number"
                  step="any"
                  value={distanceInput}
                  onChange={(e) => setDistanceInput(e.target.value)}
                  className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm tabular-nums"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Pace / Effort
              </span>
              <input
                type="text"
                value={effort}
                onChange={(e) => setEffort(e.target.value)}
                className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm"
              />
            </label>

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-xl bg-[#1769FF] text-white text-sm font-semibold"
            >
              Save Cardio Session
            </button>
          </form>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5">
          <h2 className="font-semibold text-base">Recent Cardio History</h2>
          {cardioRecords.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              No cardio sessions recorded yet.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
              {[...cardioRecords]
                .reverse()
                .slice(0, 8)
                .map((c) => (
                  <div key={c.id} className="py-3 flex items-center justify-between text-sm">
                    <div>
                      <div className="font-semibold">{c.activity}</div>
                      <div className="text-xs text-slate-500">
                        {new Date(c.date).toLocaleDateString()} · {c.avgPaceOrEffort}
                      </div>
                    </div>
                    <div className="text-right font-mono-num">
                      <div className="font-semibold">
                        {c.durationMinutes} min
                        {c.distanceKm ? ` · ${formatDistance(c.distanceKm, settings.distanceUnit)}` : ''}
                      </div>
                      <div className="text-xs text-[#16A34A]">
                        {formatEnergy(c.caloriesBurned, settings.energyUnit)}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
