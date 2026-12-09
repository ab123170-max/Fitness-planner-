import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  SkipForward,
  Timer,
  Vibrate,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CameraPositionGuideModal } from '../components/CameraPositionGuideModal';
import { LiveCameraStage } from '../components/LiveCameraStage';
import { StickFigureStageSvg } from '../components/StickFigureStageSvg';
import { useFitness } from '../context/FitnessContext';
import { sampleExerciseCycle } from '../data/animationRigs';
import { getExerciseAnimation } from '../data/exerciseAnimations';
import { getExerciseById } from '../data/exercises';
import { getTodayDayOfWeek } from '../db/database';
import { AppScreen } from '../types/fitness';
import { LiveTrainingResultSummary, PostureEvaluationState } from '../types/liveTraining';
import {
  acquireLiveCameraStream,
  acquireScreenWakeLock,
  CameraFacing,
  getRuntimePlatformLabel,
  releaseScreenWakeLock,
  speakCoachingCue,
  stopCoachingSpeech,
  stopMediaStream,
  triggerTactileFeedback,
} from '../utils/capacitorBridge';
import { energyFromKcal } from '../utils/fitnessMath';
import { ExercisePostureEngine } from '../utils/postureEngine';

function parseTargetRepNumber(repText?: string): number {
  if (!repText) return 10;
  const matches = repText.match(/\d+/g);
  if (!matches || matches.length === 0) return 10;
  return Math.max(1, Number(matches[matches.length - 1]) || 10);
}

interface LiveTrainingScreenProps {
  exerciseId: string;
  targetSets?: number;
  targetReps?: string;
  restSeconds?: number;
  fromScreen?: AppScreen;
}

export const LiveTrainingScreen: React.FC<LiveTrainingScreenProps> = ({
  exerciseId,
  targetSets: initialSets,
  targetReps: initialRepsText,
  restSeconds: initialRestSeconds,
  fromScreen,
}) => {
  const {
    profile,
    settings,
    logCompletedWorkout,
    logPlankSession,
    logPushUpSession,
    logChinUpSession,
    setScreen,
    navigateTab,
  } = useFitness();

  const exercise = getExerciseById(exerciseId);
  const animSpec = useMemo(() => (exercise ? getExerciseAnimation(exercise.id) : undefined), [exercise]);

  const engine = useMemo(() => (exercise ? new ExercisePostureEngine(exercise) : null), [exercise]);
  const biomechanics = engine?.getProfile();

  const [stageMode, setStageMode] = useState<'setup' | 'active' | 'summary'>('setup');
  const [facingMode, setFacingMode] = useState<CameraFacing>('user');
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);
  const [vibrationEnabled, setVibrationEnabled] = useState<boolean>(true);
  const [fullScreenCamera, setFullScreenCamera] = useState<boolean>(false);
  const [syncMode, setSyncMode] = useState<'match_user' | 'target_tempo'>('match_user');

  const [targetSets, setTargetSets] = useState<number>(initialSets ?? exercise?.defaultSets ?? 3);
  const [targetReps, setTargetReps] = useState<number>(() =>
    parseTargetRepNumber(initialRepsText || exercise?.defaultReps)
  );
  const [targetHoldSeconds, setTargetHoldSeconds] = useState<number>(() => {
    const raw = initialRepsText || exercise?.defaultReps || '45';
    return raw.toLowerCase().includes('s') ? parseTargetRepNumber(raw) : 45;
  });
  const restSeconds = initialRestSeconds ?? Math.max(30, exercise?.defaultRestSeconds ?? 60);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const wakeLockRef = useRef<Awaited<ReturnType<typeof acquireScreenWakeLock>>>(null);

  const [isStartingCamera, setIsStartingCamera] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [modelError, setModelError] = useState<string | null>(null);

  const [paused, setPaused] = useState(false);
  const [currentSet, setCurrentSet] = useState(1);
  const [completedSets, setCompletedSets] = useState(0);
  const [accumulatedReps, setAccumulatedReps] = useState(0);
  const [accumulatedHoldSec, setAccumulatedHoldSec] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [restRemaining, setRestRemaining] = useState<number | null>(null);

  const [evalState, setEvalState] = useState<PostureEvaluationState | null>(null);
  const [tempoProgress, setTempoProgress] = useState(0.06);
  const [summary, setSummary] = useState<LiveTrainingResultSummary | null>(null);

  const scoreHistoryRef = useRef<number[]>([]);
  const lastFeedbackCueRef = useRef<string>('');
  const setAutoCompletedRef = useRef<boolean>(false);

  const shutdownCameraResources = useCallback(() => {
    stopMediaStream(streamRef.current);
    streamRef.current = null;
    setStream(null);
    stopCoachingSpeech();
    releaseScreenWakeLock(wakeLockRef.current);
    wakeLockRef.current = null;
  }, []);

  // Ensure camera & sensors shut down automatically when leaving screen
  useEffect(() => {
    return () => {
      shutdownCameraResources();
    };
  }, [shutdownCameraResources]);

  // Training duration timer
  useEffect(() => {
    if (stageMode !== 'active' || paused || restRemaining !== null) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [stageMode, paused, restRemaining]);

  // Rest countdown timer
  useEffect(() => {
    if (stageMode !== 'active' || restRemaining === null || paused) return;
    if (restRemaining <= 0) {
      setRestRemaining(null);
      engine?.resetForNewSet();
      setAutoCompletedRef.current = false;
      speakCoachingCue(`Start set ${currentSet}`, voiceEnabled, { priority: true });
      return;
    }
    const id = window.setInterval(() => {
      setRestRemaining((prev) => (prev !== null && prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [stageMode, restRemaining, paused, engine, currentSet, voiceEnabled]);

  // Reference stick-figure target tempo clock
  useEffect(() => {
    if (stageMode !== 'active' || paused || syncMode !== 'target_tempo' || !animSpec) return;
    let raf = 0;
    let last = performance.now();
    const cycleMs = biomechanics?.targetCycleMs || animSpec.cycleMs || 2600;
    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      setTempoProgress((prev) => (prev + dt / cycleMs) % 1);
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [stageMode, paused, syncMode, animSpec, biomechanics]);

  const startLiveCamera = async (desiredFacing: CameraFacing = facingMode) => {
    setIsStartingCamera(true);
    setCameraError(null);
    setPermissionDenied(false);
    setModelError(null);

    stopMediaStream(streamRef.current);
    const result = await acquireLiveCameraStream(desiredFacing);
    setIsStartingCamera(false);

    if (!result.stream) {
      setCameraError(result.message);
      setPermissionDenied(result.errorType === 'permission_denied');
      return;
    }

    streamRef.current = result.stream;
    setStream(result.stream);
    setFacingMode(desiredFacing);
    engine?.resetForNewSet();
    setStageMode('active');
    setPaused(false);
    wakeLockRef.current = await acquireScreenWakeLock();

    if (voiceEnabled) {
      speakCoachingCue(
        `Live training started for ${exercise?.name || 'exercise'}. Position your full body in frame.`,
        true,
        { priority: true }
      );
    }
  };

  const handleFlipCamera = async () => {
    const next: CameraFacing = facingMode === 'user' ? 'environment' : 'user';
    await startLiveCamera(next);
  };

  const handleAdvanceSet = useCallback(
    (autoTriggered = false) => {
      if (!engine || !biomechanics) return;
      const doneReps = biomechanics.isIsometric ? 0 : evalState?.repCount ?? 0;
      const doneHold = biomechanics.isIsometric ? evalState?.holdSeconds ?? 0 : 0;

      setAccumulatedReps((prev) => prev + doneReps);
      setAccumulatedHoldSec((prev) => prev + doneHold);
      setCompletedSets((prev) => prev + 1);
      triggerTactileFeedback('set_done', vibrationEnabled);

      if (currentSet >= targetSets) {
        engine.resetForNewSet();
        setEvalState(null);
        speakCoachingCue('All target sets completed. Tap finish and save session.', voiceEnabled, {
          priority: true,
        });
        if (autoTriggered) {
          setPaused(true);
        }
        return;
      }

      setCurrentSet((s) => s + 1);
      setRestRemaining(restSeconds);
      engine.resetForNewSet();
      setAutoCompletedRef.current = false;
      speakCoachingCue(
        `Set ${currentSet} complete. Rest for ${restSeconds} seconds.`,
        voiceEnabled,
        { priority: true }
      );
    },
    [engine, biomechanics, evalState, vibrationEnabled, currentSet, targetSets, restSeconds, voiceEnabled]
  );

  const handleEvaluation = useCallback(
    (nextEval: PostureEvaluationState) => {
      setEvalState(nextEval);

      if (nextEval.postureScore !== null) {
        scoreHistoryRef.current.push(nextEval.postureScore);
        if (scoreHistoryRef.current.length > 300) scoreHistoryRef.current.shift();
      }

      if (nextEval.repJustCompleted) {
        triggerTactileFeedback('rep', vibrationEnabled);
        speakCoachingCue(
          `Repetition ${nextEval.repCount}`,
          voiceEnabled,
          { priority: false, cooldownMs: 900 }
        );
      } else if (
        nextEval.feedback.voiceText &&
        nextEval.feedback.severity !== 'good' &&
        nextEval.feedback.text !== lastFeedbackCueRef.current
      ) {
        lastFeedbackCueRef.current = nextEval.feedback.text;
        if (nextEval.feedback.severity === 'warning') {
          triggerTactileFeedback('warning', vibrationEnabled);
        }
        speakCoachingCue(nextEval.feedback.voiceText, voiceEnabled, {
          cooldownMs: 3200,
        });
      }

      // Auto-complete set when user reaches target reps / target hold
      if (!setAutoCompletedRef.current) {
        if (!nextEval.isIsometric && nextEval.repCount >= targetReps) {
          setAutoCompletedRef.current = true;
          handleAdvanceSet(true);
        } else if (nextEval.isIsometric && nextEval.holdSeconds >= targetHoldSeconds) {
          setAutoCompletedRef.current = true;
          handleAdvanceSet(true);
        }
      }
    },
    [vibrationEnabled, voiceEnabled, targetReps, targetHoldSeconds, handleAdvanceSet]
  );

  const handleFinishAndSave = async () => {
    if (!exercise || !biomechanics) return;

    const currentSetReps = biomechanics.isIsometric ? 0 : evalState?.repCount ?? 0;
    const currentSetHold = biomechanics.isIsometric ? evalState?.holdSeconds ?? 0 : 0;
    const totalReps = accumulatedReps + currentSetReps;
    const totalHoldSeconds = accumulatedHoldSec + currentSetHold;
    const totalSetsDone = Math.max(
      completedSets + (currentSetReps > 0 || currentSetHold >= 5 ? 1 : 0),
      completedSets
    );

    const scores = scoreHistoryRef.current;
    const avgScore =
      scores.length > 0
        ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
        : null;

    const weightFactor = profile?.weightKg ? profile.weightKg / 70 : 1;
    const activeMinutes = Math.max(1, Math.round(elapsedSeconds / 60));
    const caloriesBurned = Math.max(
      8,
      Math.round(exercise.caloriesPerMinute * activeMinutes * weightFactor)
    );

    // Shutdown camera immediately on finish
    shutdownCameraResources();

    const nowIso = new Date().toISOString();
    const effectiveSets = Math.max(1, totalSetsDone);
    const repText = biomechanics.isIsometric
      ? `${Math.max(1, totalHoldSeconds)}s hold`
      : String(Math.max(1, Math.round(totalReps / effectiveSets)));

    await logCompletedWorkout({
      id: `live-${Date.now()}`,
      date: nowIso,
      dayOfWeek: getTodayDayOfWeek(),
      title: `Live Form Training · ${exercise.name}`,
      durationSeconds: Math.max(10, elapsedSeconds),
      caloriesBurned,
      completionPercentage: Math.min(100, Math.round((effectiveSets / targetSets) * 100)),
      exercises: [
        {
          exerciseId: exercise.id,
          exerciseName: exercise.name,
          targetSets,
          completedSets: effectiveSets,
          reps: repText,
          durationSeconds: biomechanics.isIsometric ? totalHoldSeconds : undefined,
          restSeconds,
          skipped: false,
        },
      ],
    });

    // Also update specialized calisthenics trackers if relevant
    const goodForm = avgScore === null ? true : avgScore >= 75;
    if (biomechanics.plankSubType && (totalHoldSeconds > 0 || totalReps > 0)) {
      const isDyn = biomechanics.archetype === 'plank_dynamic';
      await logPlankSession({
        date: nowIso,
        variationId: biomechanics.plankSubType,
        variationName: exercise.name,
        mode: isDyn ? 'dynamic' : 'static',
        targetSeconds: targetHoldSeconds,
        heldSeconds: totalHoldSeconds,
        completedTarget: isDyn ? totalReps >= targetReps : totalHoldSeconds >= targetHoldSeconds,
        goodForm,
        completedReps: isDyn ? totalReps : undefined,
        targetReps: isDyn ? targetReps : undefined,
        postureAccuracyPct: avgScore,
        caloriesBurned,
        trackingSource: 'camera',
      });
    } else if (exercise.id === 'cal-pushups' && totalReps > 0) {
      await logPushUpSession({
        date: nowIso,
        stageIndex: 3,
        stageName: 'Standard Push-Ups',
        repsPerSet: Math.round(totalReps / effectiveSets),
        sets: effectiveSets,
        totalReps,
        goodForm,
      });
    } else if (exercise.id === 'cal-chinups' && totalReps > 0) {
      await logChinUpSession({
        date: nowIso,
        stageIndex: 4,
        stageName: 'Full Chin-Ups',
        maxRepsOrSeconds: Math.round(totalReps / effectiveSets),
        totalRepsOrSeconds: totalReps,
        sets: effectiveSets,
        goodForm,
      });
    }

    setSummary({
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      setsCompleted: effectiveSets,
      totalReps,
      totalHoldSeconds,
      avgPostureScore: avgScore,
      durationSeconds: elapsedSeconds,
      caloriesBurned,
    });
    setStageMode('summary');
  };

  const handleExitBack = () => {
    shutdownCameraResources();
    setScreen(fromScreen || { type: 'exercise_detail', exerciseId });
  };

  const handleManualFallback = () => {
    shutdownCameraResources();
    if (fromScreen && fromScreen.type === 'active_workout') {
      setScreen(fromScreen);
      return;
    }
    setScreen({
      type: 'active_workout',
      dayOfWeek: getTodayDayOfWeek(),
    });
  };

  if (!exercise || !engine || !biomechanics) {
    return (
      <div className="p-6 text-center space-y-3">
        <p className="text-sm text-slate-500">Exercise not found for live training.</p>
        <button
          type="button"
          onClick={() => navigateTab('workouts')}
          className="min-h-[44px] px-4 rounded-xl bg-[#1769FF] text-white text-xs font-semibold"
        >
          Back to Workouts
        </button>
      </div>
    );
  }

  const formatClock = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Sample reference animation pose synchronized either with user phase or target tempo
  const refProgress =
    syncMode === 'match_user' ? evalState?.syncCycleProgress ?? 0.06 : tempoProgress;
  const refSampled = animSpec ? sampleExerciseCycle(animSpec, refProgress) : null;

  return (
    <div className="space-y-4">
      {/* Compact Session Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={handleExitBack}
            aria-label="End Live Training and go back"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#1769FF] truncate">
              Live AI Form Coach · {getRuntimePlatformLabel()}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101828] dark:text-white truncate">
              {exercise.name}
            </h1>
          </div>
        </div>

        {stageMode === 'active' && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFullScreenCamera((prev) => !prev)}
              className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
            >
              {fullScreenCamera ? (
                <Minimize2 className="w-4 h-4 text-[#1769FF]" />
              ) : (
                <Maximize2 className="w-4 h-4 text-[#1769FF]" />
              )}
              <span>{fullScreenCamera ? 'Split View' : 'Full Camera'}</span>
            </button>

            <button
              type="button"
              onClick={handleFlipCamera}
              className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
            >
              <RefreshCw className="w-4 h-4 text-[#1769FF]" />
              <span>Flip</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setVoiceEnabled((v) => {
                  if (v) stopCoachingSpeech();
                  return !v;
                });
              }}
              aria-label="Toggle voice guidance"
              className={`min-h-[44px] min-w-[44px] px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 ${
                voiceEnabled
                  ? 'border-[#1769FF] text-[#1769FF] bg-[#1769FF]/10'
                  : 'border-slate-200 dark:border-slate-700 text-slate-500'
              }`}
            >
              {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setVibrationEnabled((v) => !v)}
              aria-label="Toggle vibration feedback"
              className={`min-h-[44px] min-w-[44px] px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 ${
                vibrationEnabled
                  ? 'border-[#16A34A] text-[#16A34A] bg-[#16A34A]/10'
                  : 'border-slate-200 dark:border-slate-700 text-slate-500'
              }`}
            >
              <Vibrate className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* STAGE 1: Camera Placement Guide & Permission Onboarding */}
      {stageMode === 'setup' && (
        <CameraPositionGuideModal
          exercise={exercise}
          biomechanics={biomechanics}
          facingMode={facingMode}
          voiceEnabled={voiceEnabled}
          vibrationEnabled={vibrationEnabled}
          targetSets={targetSets}
          targetReps={targetReps}
          targetHoldSeconds={targetHoldSeconds}
          cameraError={cameraError}
          permissionDenied={permissionDenied}
          isStarting={isStartingCamera}
          onChangeFacing={setFacingMode}
          onToggleVoice={() => setVoiceEnabled((v) => !v)}
          onToggleVibration={() => setVibrationEnabled((v) => !v)}
          onChangeTargetSets={setTargetSets}
          onChangeTargetReps={setTargetReps}
          onChangeTargetHold={setTargetHoldSeconds}
          onStartCamera={() => startLiveCamera(facingMode)}
          onManualFallback={handleManualFallback}
        />
      )}

      {/* STAGE 2: Active Live Training HUD + Synchronized Split-Screen */}
      {stageMode === 'active' && (
        <>
          {/* Live Workout Telemetry Strip (Reps, Set, Posture Score, Duration) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {biomechanics.isIsometric ? 'Clean Hold' : 'Completed Reps'}
              </span>
              <div className="mt-0.5 font-mono-num text-2xl font-bold text-[#1769FF]">
                {biomechanics.isIsometric
                  ? `${evalState?.holdSeconds ?? 0}s / ${targetHoldSeconds}s`
                  : `${evalState?.repCount ?? 0} / ${targetReps}`}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">Current Set</span>
              <div className="mt-0.5 font-mono-num text-2xl font-bold text-[#101828] dark:text-white">
                {currentSet} / {targetSets}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">Posture Score</span>
              <div
                className={`mt-0.5 font-mono-num text-2xl font-bold ${
                  evalState?.postureScore == null
                    ? 'text-slate-400'
                    : evalState.postureScore >= 85
                    ? 'text-[#16A34A]'
                    : evalState.postureScore >= 70
                    ? 'text-amber-500'
                    : 'text-rose-500'
                }`}
              >
                {evalState?.postureScore !== null && evalState?.postureScore !== undefined
                  ? `${evalState.postureScore}%`
                  : '--'}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Training Duration
              </span>
              <div className="mt-0.5 font-mono-num text-2xl font-bold text-[#101828] dark:text-white">
                {formatClock(elapsedSeconds)}
              </div>
            </div>
          </div>

          {/* Model Load Error Notice (graceful fallback) */}
          {modelError && (
            <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-900 dark:text-amber-200">
              <div>
                <p className="font-semibold">Pose Model Notice</p>
                <p>{modelError}</p>
              </div>
              <button
                type="button"
                onClick={handleManualFallback}
                className="min-h-[40px] px-3.5 rounded-xl bg-amber-600 text-white font-semibold whitespace-nowrap shrink-0"
              >
                Switch to Manual Tracker
              </button>
            </div>
          )}

          {/* Rest Timer Overlay Between Sets */}
          {restRemaining !== null && (
            <div className="bg-[#101828] text-white rounded-3xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-blue-300 flex items-center gap-1.5">
                  <Timer className="w-4 h-4" />
                  <span>Rest Before Set {currentSet}</span>
                </span>
                <span className="font-mono-num text-3xl font-bold">{restRemaining}s</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setRestRemaining((r) => (r !== null ? Math.max(5, r - 15) : null))}
                  className="min-h-[44px] rounded-xl bg-white/10 text-xs font-semibold"
                >
                  -15s
                </button>
                <button
                  type="button"
                  onClick={() => setRestRemaining((r) => (r !== null ? r + 15 : null))}
                  className="min-h-[44px] rounded-xl bg-white/10 text-xs font-semibold"
                >
                  +15s
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRestRemaining(null);
                    engine.resetForNewSet();
                    setAutoCompletedRef.current = false;
                  }}
                  className="min-h-[44px] rounded-xl bg-[#1769FF] text-xs font-semibold flex items-center justify-center gap-1"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                  <span>Skip Rest</span>
                </button>
              </div>
            </div>
          )}

          {/* Synchronized Split-Screen (Reference Animation Left + Live Camera Right) */}
          <div
            className={`grid gap-4 items-stretch ${
              fullScreenCamera ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'
            }`}
          >
            {/* LEFT SIDE: Synchronized Reference Exercise Stick Figure */}
            {!fullScreenCamera && animSpec && refSampled && (
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold text-[#1769FF]">
                      Reference Demonstration
                    </p>
                    <h2 className="font-semibold text-sm text-[#101828] dark:text-white">
                      {refSampled.activePhase.title}
                    </h2>
                  </div>

                  {/* Synchronize Mode Selector */}
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                    <button
                      type="button"
                      onClick={() => setSyncMode('match_user')}
                      className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition ${
                        syncMode === 'match_user'
                          ? 'bg-white dark:bg-slate-900 text-[#1769FF] shadow-sm'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Sync to You
                    </button>
                    <button
                      type="button"
                      onClick={() => setSyncMode('target_tempo')}
                      className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition ${
                        syncMode === 'target_tempo'
                          ? 'bg-white dark:bg-slate-900 text-[#1769FF] shadow-sm'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Target Speed
                    </button>
                  </div>
                </div>

                <StickFigureStageSvg
                  spec={animSpec}
                  pose={refSampled.pose}
                  majorGroup={exercise.majorGroup}
                  subGroup={exercise.subGroup}
                  breathing={refSampled.breathing}
                  breathScale={refSampled.breathScale}
                  effortLevel={refSampled.effortLevel}
                  arrows={
                    refSampled.arrowStage === 'start'
                      ? animSpec.startArrows
                      : refSampled.arrowStage === 'mid'
                      ? animSpec.midArrows
                      : animSpec.endArrows
                  }
                  showBreathing
                  showAnchors
                  showAlignmentLine
                />

                <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <p className="text-slate-700 dark:text-slate-300 leading-snug">
                    <span className="font-semibold text-[#101828] dark:text-white">Cue: </span>
                    {refSampled.activePhase.cue}
                  </p>
                  {evalState?.consistencyScore !== null && evalState?.consistencyScore !== undefined && (
                    <span className="font-mono-num text-[11px] font-semibold text-[#16A34A] whitespace-nowrap shrink-0">
                      Consistency {evalState.consistencyScore}%
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* RIGHT SIDE (or Full Screen): Live Camera + Detected Skeleton Overlay */}
            <LiveCameraStage
              stream={stream}
              facingMode={facingMode}
              engine={engine}
              paused={paused || restRemaining !== null}
              fullScreen={fullScreenCamera}
              onModelStatusChange={(status, msg) => {
                if (status === 'error') setModelError(msg || 'Pose model load failed.');
                else setModelError(null);
              }}
              onEvaluation={handleEvaluation}
            />
          </div>

          {/* Session Transport & Set Controls */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
              >
                {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                <span>{paused ? 'Resume' : 'Pause'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  engine.resetForNewSet();
                  setAutoCompletedRef.current = false;
                }}
                className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset Set</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {currentSet < targetSets && (
                <button
                  type="button"
                  onClick={() => handleAdvanceSet(false)}
                  className="min-h-[44px] px-4 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold whitespace-nowrap"
                >
                  Complete Set & Rest
                </button>
              )}

              <button
                type="button"
                onClick={handleFinishAndSave}
                className="min-h-[44px] px-5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Finish & Save Session</span>
              </button>
            </div>
          </div>
        </>
      )}

      {/* STAGE 3: Saved Live Training Summary */}
      {stageMode === 'summary' && summary && (
        <div className="max-w-xl mx-auto bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-7 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-[#16A34A]/15 text-[#16A34A] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div>
            <p className="text-xs font-semibold text-[#16A34A]">
              Live Training Logged · Camera Stopped
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold text-[#101828] dark:text-white">
              {summary.exerciseName}
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3">
              <div className="font-mono-num text-xl font-bold">
                {biomechanics.isIsometric
                  ? `${summary.totalHoldSeconds}s`
                  : summary.totalReps}
              </div>
              <div className="text-[11px] text-slate-500">
                {biomechanics.isIsometric ? 'Hold Time' : 'Total Reps'}
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3">
              <div className="font-mono-num text-xl font-bold">{summary.setsCompleted}</div>
              <div className="text-[11px] text-slate-500">Sets</div>
            </div>

            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3">
              <div className="font-mono-num text-xl font-bold text-[#1769FF]">
                {summary.avgPostureScore !== null ? `${summary.avgPostureScore}%` : '--'}
              </div>
              <div className="text-[11px] text-slate-500">Avg Posture</div>
            </div>

            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3">
              <div className="font-mono-num text-xl font-bold text-[#16A34A]">
                {energyFromKcal(summary.caloriesBurned, settings.energyUnit)}
              </div>
              <div className="text-[11px] text-slate-500">{settings.energyUnit} Burned</div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={() => {
                setCurrentSet(1);
                setCompletedSets(0);
                setAccumulatedReps(0);
                setAccumulatedHoldSec(0);
                setElapsedSeconds(0);
                scoreHistoryRef.current = [];
                setStageMode('setup');
              }}
              className="flex-1 min-h-[46px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <Camera className="w-4 h-4 text-[#1769FF]" />
              <span>Train Again</span>
            </button>
            <button
              type="button"
              onClick={handleExitBack}
              className="flex-1 min-h-[46px] rounded-xl bg-[#1769FF] text-white text-xs font-semibold"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
