import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Award,
  Camera,
  CheckCircle2,
  Clock,
  Flame,
  History,
  Minus,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Square,
  Timer,
  Vibrate,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { LiveCameraStage } from '../components/LiveCameraStage';
import { StickFigureStageSvg } from '../components/StickFigureStageSvg';
import { useFitness } from '../context/FitnessContext';
import { sampleExerciseCycle } from '../data/animationRigs';
import { getExerciseAnimation } from '../data/exerciseAnimations';
import { getExerciseById } from '../data/exercises';
import { PlankSession, PlankVariationId } from '../types/fitness';
import { PostureEvaluationState } from '../types/liveTraining';
import { estimateExerciseCalories } from '../utils/calorieEngine';
import {
  acquireLiveCameraStream,
  acquireScreenWakeLock,
  CameraFacing,
  releaseScreenWakeLock,
  speakCoachingCue,
  stopCoachingSpeech,
  stopMediaStream,
  triggerTactileFeedback,
} from '../utils/capacitorBridge';
import { formatDuration, formatEnergy, toLocalDateKey } from '../utils/fitnessMath';
import { ExercisePostureEngine } from '../utils/postureEngine';

interface PlankVariationSpec {
  id: PlankVariationId;
  name: string;
  shortLabel: string;
  exerciseId: string;
  mode: 'static' | 'dynamic';
  difficulty: 'Beginner' | 'Intermediate';
  defaultTargetSeconds: number;
  defaultTargetReps?: number;
  cameraAngleLabel: string;
  postureHint: string;
}

const PLANK_VARIATIONS: PlankVariationSpec[] = [
  {
    id: 'forearm_plank',
    name: 'Standard Forearm Plank',
    shortLabel: 'Forearm',
    exerciseId: 'cal-planks',
    mode: 'static',
    difficulty: 'Beginner',
    defaultTargetSeconds: 45,
    cameraAngleLabel: 'Side View',
    postureHint: 'Elbows directly under shoulders, ribs tucked, straight head-to-heel line.',
  },
  {
    id: 'high_plank',
    name: 'High Plank',
    shortLabel: 'High',
    exerciseId: 'core-high-plank',
    mode: 'static',
    difficulty: 'Beginner',
    defaultTargetSeconds: 45,
    cameraAngleLabel: 'Side View',
    postureHint: 'Straight arms with palms stacked under shoulders; glutes and quads tight.',
  },
  {
    id: 'side_plank_left',
    name: 'Side Plank (Left)',
    shortLabel: 'Side Left',
    exerciseId: 'core-side-planks',
    mode: 'static',
    difficulty: 'Beginner',
    defaultTargetSeconds: 30,
    cameraAngleLabel: 'Front View',
    postureHint: 'Left forearm grounded, stack top hip vertically and drive waist upward.',
  },
  {
    id: 'side_plank_right',
    name: 'Side Plank (Right)',
    shortLabel: 'Side Right',
    exerciseId: 'core-side-planks',
    mode: 'static',
    difficulty: 'Beginner',
    defaultTargetSeconds: 30,
    cameraAngleLabel: 'Front View',
    postureHint: 'Right forearm grounded, stack shoulders evenly without rolling torso forward.',
  },
  {
    id: 'reverse_plank',
    name: 'Reverse Plank',
    shortLabel: 'Reverse',
    exerciseId: 'core-reverse-plank',
    mode: 'static',
    difficulty: 'Intermediate',
    defaultTargetSeconds: 30,
    cameraAngleLabel: 'Side View',
    postureHint: 'Hands planted under shoulders, press through heels and keep chest lifted.',
  },
  {
    id: 'shoulder_tap_plank',
    name: 'Shoulder Tap Plank',
    shortLabel: 'Shoulder Tap',
    exerciseId: 'core-shoulder-tap-plank',
    mode: 'dynamic',
    difficulty: 'Intermediate',
    defaultTargetSeconds: 45,
    defaultTargetReps: 16,
    cameraAngleLabel: '45° Front-Side',
    postureHint: 'Tap opposite shoulder cleanly and return palm without letting hips rock.',
  },
  {
    id: 'plank_up_down',
    name: 'Plank Up-Down',
    shortLabel: 'Up-Down',
    exerciseId: 'core-plank-up-down',
    mode: 'dynamic',
    difficulty: 'Intermediate',
    defaultTargetSeconds: 45,
    defaultTargetReps: 12,
    cameraAngleLabel: 'Side View',
    postureHint: 'Press cleanly from forearms to straight arms and lower under control.',
  },
  {
    id: 'knee_plank',
    name: 'Knee Plank',
    shortLabel: 'Knee',
    exerciseId: 'core-knee-plank',
    mode: 'static',
    difficulty: 'Beginner',
    defaultTargetSeconds: 30,
    cameraAngleLabel: 'Side View',
    postureHint: 'Align shoulders, hips, and padded knees along one straight diagonal.',
  },
];

const PLANK_TIME_TARGETS = [15, 20, 30, 45, 60, 90, 120, 180];
const PLANK_REP_TARGETS = [8, 10, 12, 16, 20, 24, 30];

interface PlankResultSummary {
  variation: PlankVariationSpec;
  heldSeconds: number;
  completedReps: number;
  caloriesBurned: number;
  postureAccuracyPct: number | null;
  trackingSource: 'camera' | 'manual';
  isNewHoldPr: boolean;
  isNewRepsPr: boolean;
  bestHoldRecord: number;
  bestRepsRecord: number;
  completedTarget: boolean;
}

export const PlankTrainerScreen: React.FC = () => {
  const { plankRecords, logPlankSession, profile, settings, navigateTab } = useFitness();

  const [selectedVarId, setSelectedVarId] = useState<PlankVariationId>('forearm_plank');
  const [trackerTab, setTrackerTab] = useState<'camera' | 'manual'>('camera');

  const selectedVariation = useMemo(
    () => PLANK_VARIATIONS.find((v) => v.id === selectedVarId) || PLANK_VARIATIONS[0],
    [selectedVarId]
  );

  const exercise = useMemo(
    () => getExerciseById(selectedVariation.exerciseId),
    [selectedVariation.exerciseId]
  );
  const animSpec = useMemo(
    () => (exercise ? getExerciseAnimation(exercise.id) : undefined),
    [exercise]
  );

  // Target settings
  const [targetSeconds, setTargetSeconds] = useState<number>(45);
  const [targetReps, setTargetReps] = useState<number>(16);

  // Smart Camera State
  const engine = useMemo(
    () => (exercise ? new ExercisePostureEngine(exercise, selectedVariation.id) : null),
    [exercise, selectedVariation.id]
  );
  const [facingMode, setFacingMode] = useState<CameraFacing>('environment');
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);
  const [vibrationEnabled, setVibrationEnabled] = useState<boolean>(
    settings.vibrationEnabled ?? true
  );
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraPaused, setCameraPaused] = useState<boolean>(false);
  const [isStartingCamera, setIsStartingCamera] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [permissionDenied, setPermissionDenied] = useState<boolean>(false);
  const [modelError, setModelError] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [evalState, setEvalState] = useState<PostureEvaluationState | null>(null);
  const [stickmanMistakePreview, setStickmanMistakePreview] = useState<boolean>(false);
  const [animProgress, setAnimProgress] = useState<number>(0.08);

  const streamRef = useRef<MediaStream | null>(null);
  const wakeLockRef = useRef<Awaited<ReturnType<typeof acquireScreenWakeLock>>>(null);
  const scoreHistoryRef = useRef<number[]>([]);
  const lastVoiceCueRef = useRef<string>('');
  const wasInStartRef = useRef<boolean>(false);

  // Offline Manual Timer State
  const [manualRunning, setManualRunning] = useState<boolean>(false);
  const [manualElapsedSeconds, setManualElapsedSeconds] = useState<number>(0);
  const [manualRepsCount, setManualRepsCount] = useState<number>(0);
  const [manualGoodForm, setManualGoodForm] = useState<boolean>(true);

  // Post-Workout Result Card
  const [sessionResult, setSessionResult] = useState<PlankResultSummary | null>(null);

  const shutdownCamera = useCallback(() => {
    stopMediaStream(streamRef.current);
    streamRef.current = null;
    setStream(null);
    setCameraActive(false);
    setCameraPaused(false);
    stopCoachingSpeech();
    releaseScreenWakeLock(wakeLockRef.current);
    wakeLockRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      shutdownCamera();
    };
  }, [shutdownCamera]);

  // Reset active session counters smoothly when changing plank variation
  const handleSelectVariation = (nextId: PlankVariationId) => {
    if (nextId === selectedVarId) return;
    shutdownCamera();
    setManualRunning(false);
    setManualElapsedSeconds(0);
    setManualRepsCount(0);
    setEvalState(null);
    setSessionResult(null);
    scoreHistoryRef.current = [];
    lastVoiceCueRef.current = '';
    wasInStartRef.current = false;
    setSelectedVarId(nextId);
    const nextSpec = PLANK_VARIATIONS.find((v) => v.id === nextId);
    if (nextSpec) {
      setTargetSeconds(nextSpec.defaultTargetSeconds);
      if (nextSpec.defaultTargetReps) {
        setTargetReps(nextSpec.defaultTargetReps);
      }
    }
  };

  // Offline Manual Timer Interval (works 100% offline with 0 dependencies)
  useEffect(() => {
    if (trackerTab !== 'manual' || !manualRunning) return;
    const id = window.setInterval(() => {
      setManualElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [trackerTab, manualRunning]);

  // Animate synchronized stick-figure when idle, in mistake preview, or manual mode
  useEffect(() => {
    if (cameraActive && !cameraPaused && evalState?.inStartPosition && !stickmanMistakePreview) {
      return;
    }
    if (!animSpec) return;
    let raf = 0;
    let last = performance.now();
    const cycleMs = animSpec.cycleMs || 2600;
    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      setAnimProgress((p) => (p + dt / cycleMs) % 1);
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [cameraActive, cameraPaused, evalState?.inStartPosition, stickmanMistakePreview, animSpec]);

  const startCameraTracker = async (desiredFacing: CameraFacing = facingMode) => {
    setSessionResult(null);
    setIsStartingCamera(true);
    setCameraError(null);
    setPermissionDenied(false);
    setModelError(null);
    scoreHistoryRef.current = [];
    lastVoiceCueRef.current = '';
    wasInStartRef.current = false;

    stopMediaStream(streamRef.current);
    const res = await acquireLiveCameraStream(desiredFacing);
    setIsStartingCamera(false);

    if (!res.stream) {
      setCameraError(res.message);
      setPermissionDenied(res.errorType === 'permission_denied');
      return;
    }

    streamRef.current = res.stream;
    setStream(res.stream);
    setFacingMode(desiredFacing);
    engine?.resetForNewSet();
    setEvalState(null);
    setCameraActive(true);
    setCameraPaused(false);
    wakeLockRef.current = await acquireScreenWakeLock();

    if (voiceEnabled) {
      speakCoachingCue(
        `${selectedVariation.name} ready. Move into position to auto-start tracking.`,
        true,
        { priority: true }
      );
    }
  };

  const handleFlipCamera = async () => {
    const nextFacing: CameraFacing = facingMode === 'user' ? 'environment' : 'user';
    await startCameraTracker(nextFacing);
  };

  const handleEvaluation = useCallback(
    (next: PostureEvaluationState) => {
      setEvalState(next);

      if (next.postureScore !== null) {
        scoreHistoryRef.current.push(next.postureScore);
        if (scoreHistoryRef.current.length > 360) scoreHistoryRef.current.shift();
      }

      // Announce auto-start moment
      if (next.inStartPosition && !wasInStartRef.current) {
        wasInStartRef.current = true;
        triggerTactileFeedback('rep', vibrationEnabled);
        speakCoachingCue(
          selectedVariation.mode === 'static'
            ? 'Plank detected. Timer started.'
            : 'Plank position detected. Begin repetitions.',
          voiceEnabled,
          { priority: true, cooldownMs: 1200 }
        );
      }

      if (next.repJustCompleted) {
        triggerTactileFeedback('rep', vibrationEnabled);
        speakCoachingCue(`${next.repCount}`, voiceEnabled, {
          priority: false,
          cooldownMs: 750,
        });
      } else if (
        next.feedback.voiceText &&
        next.feedback.severity !== 'good' &&
        next.feedback.text !== lastVoiceCueRef.current
      ) {
        lastVoiceCueRef.current = next.feedback.text;
        if (next.feedback.severity === 'warning') {
          triggerTactileFeedback('warning', vibrationEnabled);
        }
        speakCoachingCue(next.feedback.voiceText, voiceEnabled, {
          cooldownMs: 3000,
        });
      }
    },
    [selectedVariation.mode, vibrationEnabled, voiceEnabled]
  );

  // Records & Analytics computed cleanly from IndexedDB `plankRecords`
  const stats = useMemo(() => {
    const todayKey = toLocalDateKey(new Date());
    const now = Date.now();
    const sevenDaysAgoMs = now - 6 * 24 * 60 * 60 * 1000;

    let bestHoldOverall = 0;
    let bestDynamicRepsOverall = 0;
    let totalDurationSeconds = 0;
    let todayDurationSeconds = 0;
    let todayDynamicReps = 0;
    let weeklyDurationSeconds = 0;
    let bestForCurrentVarHold = 0;
    let bestForCurrentVarReps = 0;

    const dailyMap = new Map<string, number>();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now - i * 24 * 60 * 60 * 1000);
      dailyMap.set(toLocalDateKey(d), 0);
    }

    for (const rec of plankRecords) {
      const secs = Math.max(0, rec.heldSeconds || 0);
      const reps = Math.max(0, rec.completedReps || 0);
      totalDurationSeconds += secs;
      if (rec.mode !== 'dynamic' && secs > bestHoldOverall) {
        bestHoldOverall = secs;
      } else if (bestHoldOverall === 0 && secs > bestHoldOverall) {
        bestHoldOverall = secs;
      }
      if (reps > bestDynamicRepsOverall) {
        bestDynamicRepsOverall = reps;
      }

      const varKey = rec.variationId || 'forearm_plank';
      if (varKey === selectedVariation.id) {
        if (secs > bestForCurrentVarHold) bestForCurrentVarHold = secs;
        if (reps > bestForCurrentVarReps) bestForCurrentVarReps = reps;
      }

      const dKey = toLocalDateKey(rec.date);
      if (dKey === todayKey) {
        todayDurationSeconds += secs;
        todayDynamicReps += reps;
      }
      if (new Date(rec.date).getTime() >= sevenDaysAgoMs) {
        weeklyDurationSeconds += secs;
      }
      if (dailyMap.has(dKey)) {
        dailyMap.set(dKey, (dailyMap.get(dKey) || 0) + secs);
      }
    }

    const dailySeries = Array.from(dailyMap.entries()).map(([dateKey, secs]) => {
      const d = new Date(`${dateKey}T12:00:00`);
      const label = d.toLocaleDateString(undefined, { weekday: 'short' });
      return { dateKey, label, secs };
    });

    return {
      bestHoldOverall,
      bestDynamicRepsOverall,
      totalDurationSeconds,
      todayDurationSeconds,
      todayDynamicReps,
      weeklyDurationSeconds,
      bestForCurrentVarHold,
      bestForCurrentVarReps,
      dailySeries,
    };
  }, [plankRecords, selectedVariation.id]);

  const sortedHistory = useMemo(
    () =>
      [...plankRecords].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      ),
    [plankRecords]
  );

  const finalizeAndSaveSession = async (source: 'camera' | 'manual') => {
    const heldSeconds =
      source === 'camera'
        ? Math.max(0, evalState?.holdSeconds ?? 0)
        : Math.max(0, manualElapsedSeconds);
    const completedReps =
      selectedVariation.mode === 'dynamic'
        ? source === 'camera'
          ? Math.max(0, evalState?.repCount ?? 0)
          : Math.max(0, manualRepsCount)
        : 0;

    if (source === 'camera') {
      shutdownCamera();
    } else {
      setManualRunning(false);
    }

    // Do not save an empty zero-second/zero-rep cancelled session
    if (heldSeconds === 0 && completedReps === 0) {
      return;
    }

    const effectiveHoldForCal =
      heldSeconds > 0
        ? heldSeconds
        : completedReps > 0
        ? Math.max(10, completedReps * 3)
        : 1;

    const calOut = estimateExerciseCalories({
      exercise,
      exerciseId: selectedVariation.exerciseId,
      weightKg: profile?.weightKg || 72,
      setsCompleted: 1,
      reps:
        selectedVariation.mode === 'dynamic'
          ? `${completedReps}`
          : `${effectiveHoldForCal}s`,
      activeDurationSeconds: effectiveHoldForCal,
    });

    const scores = scoreHistoryRef.current;
    const postureAccuracyPct =
      source === 'camera' && scores.length > 0
        ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
        : null;

    const goodForm =
      source === 'camera'
        ? postureAccuracyPct === null
          ? true
          : postureAccuracyPct >= 75
        : manualGoodForm;

    const completedTarget =
      selectedVariation.mode === 'dynamic'
        ? completedReps >= targetReps
        : heldSeconds >= targetSeconds;

    const isNewHoldPr =
      heldSeconds > 0 && heldSeconds > stats.bestForCurrentVarHold;
    const isNewRepsPr =
      selectedVariation.mode === 'dynamic' &&
      completedReps > 0 &&
      completedReps > stats.bestForCurrentVarReps;

    await logPlankSession({
      date: new Date().toISOString(),
      variationId: selectedVariation.id,
      variationName: selectedVariation.name,
      mode: selectedVariation.mode,
      targetSeconds,
      heldSeconds,
      completedTarget,
      goodForm,
      completedReps: selectedVariation.mode === 'dynamic' ? completedReps : undefined,
      targetReps: selectedVariation.mode === 'dynamic' ? targetReps : undefined,
      postureAccuracyPct,
      caloriesBurned: calOut.estimatedCalories,
      trackingSource: source,
    });

    triggerTactileFeedback('set_done', vibrationEnabled);

    setSessionResult({
      variation: selectedVariation,
      heldSeconds,
      completedReps,
      caloriesBurned: calOut.estimatedCalories,
      postureAccuracyPct,
      trackingSource: source,
      isNewHoldPr,
      isNewRepsPr,
      bestHoldRecord: Math.max(stats.bestHoldOverall, heldSeconds),
      bestRepsRecord: Math.max(stats.bestDynamicRepsOverall, completedReps),
      completedTarget,
    });

    if (source === 'manual') {
      setManualElapsedSeconds(0);
      setManualRepsCount(0);
    }
  };

  // Determine synchronized stick-figure frame
  const activeSyncProgress =
    cameraActive && !stickmanMistakePreview && evalState?.inStartPosition
      ? evalState.syncCycleProgress
      : animProgress;
  const sampledPose = animSpec ? sampleExerciseCycle(animSpec, activeSyncProgress) : null;
  const stickPose =
    stickmanMistakePreview && animSpec
      ? animSpec.incorrectPose
      : sampledPose?.pose || animSpec?.startPose;

  const maxWeeklyDaySecs = Math.max(
    45,
    ...stats.dailySeries.map((d) => d.secs)
  );

  const liveFeedbackText =
    evalState?.feedback.text || 'Move into frame so camera can detect your plank posture.';
  const liveSeverity = evalState?.feedback.severity || 'neutral';

  const feedbackBannerClass =
    liveSeverity === 'good'
      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-200'
      : liveSeverity === 'warning'
      ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200'
      : liveSeverity === 'caution'
      ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-200'
      : 'bg-slate-100 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200';

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              shutdownCamera();
              navigateTab('home');
            }}
            aria-label="Back to home"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#1769FF]">
              Plank Repetition Counter & Posture Tracker
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101828] dark:text-white truncate">
              {selectedVariation.name}
            </h1>
          </div>
        </div>

        {/* Camera / Offline Switcher */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => {
              setManualRunning(false);
              setTrackerTab('camera');
            }}
            className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              trackerTab === 'camera'
                ? 'bg-[#1769FF] text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Camera className="w-4 h-4" />
            <span>Smart Camera</span>
          </button>
          <button
            type="button"
            onClick={() => {
              shutdownCamera();
              setTrackerTab('manual');
            }}
            className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              trackerTab === 'manual'
                ? 'bg-[#1769FF] text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Timer className="w-4 h-4" />
            <span>Offline Timer</span>
          </button>
        </div>
      </div>

      {/* 8 Plank Variations Selector */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[#101828] dark:text-white">
            Select Plank Variation
          </span>
          <span className="text-slate-500 dark:text-slate-400 font-medium">
            {selectedVariation.mode === 'static'
              ? 'Static Hold · Timer (sec)'
              : 'Dynamic · Camera Rep Counter'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {PLANK_VARIATIONS.map((v) => {
            const active = v.id === selectedVarId;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => handleSelectVariation(v.id)}
                className={`min-h-[52px] px-3 py-2 rounded-xl border text-left transition flex flex-col justify-center ${
                  active
                    ? 'bg-[#1769FF] text-white border-[#1769FF] shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-[#101828] dark:text-slate-200 hover:border-[#1769FF]/50'
                }`}
              >
                <span className="text-xs font-bold leading-tight truncate">{v.name}</span>
                <span
                  className={`text-[10px] mt-0.5 ${
                    active ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {v.mode === 'static' ? 'Hold (sec)' : 'Auto Reps'} · {v.difficulty}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Personal Records & Daily/Weekly Progress Telemetry */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <Award className="w-3.5 h-3.5 text-[#1769FF]" />
            Best Hold Record
          </span>
          <div className="mt-1 font-mono-num text-2xl font-bold text-[#101828] dark:text-white">
            {stats.bestHoldOverall}s
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            This plank PR: {stats.bestForCurrentVarHold}s
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <Activity className="w-3.5 h-3.5 text-[#16A34A]" />
            Best Dynamic Reps PR
          </span>
          <div className="mt-1 font-mono-num text-2xl font-bold text-[#101828] dark:text-white">
            {stats.bestDynamicRepsOverall}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Today: {stats.todayDynamicReps} reps
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-amber-500" />
            Today / 7-Day Plank
          </span>
          <div className="mt-1 font-mono-num text-2xl font-bold text-[#101828] dark:text-white">
            {stats.todayDurationSeconds}s
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Weekly: {formatDuration(stats.weeklyDurationSeconds)}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-orange-500" />
            Total Plank Duration
          </span>
          <div className="mt-1 font-mono-num text-2xl font-bold text-[#101828] dark:text-white">
            {formatDuration(stats.totalDurationSeconds)}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {plankRecords.length} logged sessions
          </p>
        </div>
      </div>

      {/* Target Goal Controls (Seconds for static; Reps + Seconds for dynamic) */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#101828] dark:text-white">
            {selectedVariation.mode === 'dynamic' ? 'Target Repetitions' : 'Target Hold Duration'}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {selectedVariation.cameraAngleLabel} · {selectedVariation.postureHint}
          </span>
        </div>

        {selectedVariation.mode === 'static' ? (
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {PLANK_TIME_TARGETS.map((secs) => (
              <button
                key={secs}
                type="button"
                onClick={() => setTargetSeconds(secs)}
                className={`min-h-[44px] rounded-xl font-mono-num text-sm font-bold border transition ${
                  targetSeconds === secs
                    ? 'bg-[#1769FF] text-white border-[#1769FF]'
                    : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800'
                }`}
              >
                {secs}s
              </button>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
            {PLANK_REP_TARGETS.map((reps) => (
              <button
                key={reps}
                type="button"
                onClick={() => setTargetReps(reps)}
                className={`min-h-[44px] rounded-xl font-mono-num text-sm font-bold border transition ${
                  targetReps === reps
                    ? 'bg-[#1769FF] text-white border-[#1769FF]'
                    : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800'
                }`}
              >
                {reps} reps
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Post-Workout Results Summary Card */}
      {sessionResult && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-[#16A34A]/60 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-6 h-6 text-[#16A34A] shrink-0" />
              <div>
                <p className="text-xs font-semibold text-[#16A34A]">
                  Workout Saved · {sessionResult.trackingSource === 'camera' ? 'Smart Camera Session' : 'Offline Timer Session'}
                </p>
                <h2 className="font-display text-xl font-bold text-[#101828] dark:text-white">
                  {sessionResult.variation.name} Results
                </h2>
              </div>
            </div>

            {(sessionResult.isNewHoldPr || sessionResult.isNewRepsPr) && (
              <span className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                <Award className="w-4 h-4" />
                New Personal Record!
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3">
              <span className="text-[11px] text-slate-500">Total Holding Time</span>
              <div className="font-mono-num text-xl font-bold text-[#101828] dark:text-white">
                {sessionResult.heldSeconds}s
              </div>
            </div>

            {sessionResult.variation.mode === 'dynamic' ? (
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3">
                <span className="text-[11px] text-slate-500">Completed Reps</span>
                <div className="font-mono-num text-xl font-bold text-[#1769FF]">
                  {sessionResult.completedReps}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3">
                <span className="text-[11px] text-slate-500">Best Hold Record</span>
                <div className="font-mono-num text-xl font-bold text-[#1769FF]">
                  {sessionResult.bestHoldRecord}s
                </div>
              </div>
            )}

            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3">
              <span className="text-[11px] text-slate-500">Posture Accuracy</span>
              <div className="font-mono-num text-xl font-bold text-[#16A34A]">
                {sessionResult.postureAccuracyPct !== null
                  ? `${sessionResult.postureAccuracyPct}%`
                  : 'Manual Timer'}
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3">
              <span className="text-[11px] text-slate-500">Calories Burned</span>
              <div className="font-mono-num text-xl font-bold text-orange-600 dark:text-orange-400">
                {formatEnergy(sessionResult.caloriesBurned, settings.energyUnit)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB A: SMART CAMERA MODE ==================== */}
      {trackerTab === 'camera' && (
        <div className="space-y-4">
          {!cameraActive ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
              {/* Synchronized Stickman Reference Preview */}
              {animSpec && stickPose && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-[#1769FF]">
                        Reference Form Guide
                      </p>
                      <h2 className="font-semibold text-sm text-[#101828] dark:text-white">
                        {stickmanMistakePreview
                          ? animSpec.incorrectTitle
                          : sampledPose?.activePhase.title || animSpec.correctTitle}
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => setStickmanMistakePreview((v) => !v)}
                      className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold border transition ${
                        stickmanMistakePreview
                          ? 'bg-rose-500 text-white border-rose-500'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {stickmanMistakePreview ? 'Show Correct Form' : 'Mistake Preview'}
                    </button>
                  </div>

                  <StickFigureStageSvg
                    spec={animSpec}
                    pose={stickPose}
                    majorGroup={exercise?.majorGroup || 'Core & Abs'}
                    subGroup={exercise?.subGroup || 'Deep Core'}
                    breathing={sampledPose?.breathing || 'brace'}
                    breathScale={sampledPose?.breathScale || 1}
                    effortLevel={sampledPose?.effortLevel || 0.5}
                    arrows={
                      stickmanMistakePreview
                        ? []
                        : sampledPose?.arrowStage === 'start'
                        ? animSpec.startArrows
                        : sampledPose?.arrowStage === 'mid'
                        ? animSpec.midArrows
                        : animSpec.endArrows
                    }
                    isIncorrect={stickmanMistakePreview}
                    showBreathing={!stickmanMistakePreview}
                    showAnchors
                    showAlignmentLine
                  />

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    <span className="font-semibold text-[#101828] dark:text-white">
                      {stickmanMistakePreview ? 'Avoid: ' : 'Alignment: '}
                    </span>
                    {stickmanMistakePreview ? animSpec.incorrectReason : animSpec.alignmentCue}
                  </p>
                </div>
              )}

              {/* Camera Setup & Auto-Start Launch Panel */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div>
                    <p className="text-xs font-semibold text-[#1769FF]">
                      On-Device MediaPipe Pose Tracking
                    </p>
                    <h2 className="font-display text-xl font-bold text-[#101828] dark:text-white">
                      Camera Setup & Auto-Start
                    </h2>
                  </div>

                  <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                    <p>
                      <span className="font-semibold text-[#101828] dark:text-white">Angle: </span>
                      {engine?.getProfile().cameraGuidance.recommendedAngle} (1.8–2.5 m away, floor level)
                    </p>
                    <p>
                      <span className="font-semibold text-[#101828] dark:text-white">
                        {selectedVariation.mode === 'static' ? 'Auto Hold Timer: ' : 'Auto Rep Counter: '}
                      </span>
                      {selectedVariation.mode === 'static'
                        ? 'Starts automatically once your plank body line is detected. Stops if you stand up.'
                        : 'Counts only full controlled reps with solid hip & spine alignment.'}
                    </p>
                  </div>

                  {/* Camera Lens & Feedback Toggles */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setFacingMode('user')}
                      className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold ${
                        facingMode === 'user'
                          ? 'bg-[#1769FF]/10 border-[#1769FF] text-[#1769FF]'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      Front Camera
                    </button>
                    <button
                      type="button"
                      onClick={() => setFacingMode('environment')}
                      className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold ${
                        facingMode === 'environment'
                          ? 'bg-[#1769FF]/10 border-[#1769FF] text-[#1769FF]'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      Rear Camera
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setVoiceEnabled((v) => !v)}
                      className={`flex-1 min-h-[44px] px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 ${
                        voiceEnabled
                          ? 'border-[#1769FF] text-[#1769FF] bg-[#1769FF]/10'
                          : 'border-slate-200 dark:border-slate-700 text-slate-500'
                      }`}
                    >
                      {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                      <span>Voice Cues {voiceEnabled ? 'On' : 'Off'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setVibrationEnabled((v) => !v)}
                      className={`flex-1 min-h-[44px] px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 ${
                        vibrationEnabled
                          ? 'border-[#16A34A] text-[#16A34A] bg-[#16A34A]/10'
                          : 'border-slate-200 dark:border-slate-700 text-slate-500'
                      }`}
                    >
                      <Vibrate className="w-4 h-4" />
                      <span>Haptics {vibrationEnabled ? 'On' : 'Off'}</span>
                    </button>
                  </div>

                  {cameraError && (
                    <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 p-3 text-xs text-rose-800 dark:text-rose-200 space-y-1.5">
                      <p className="font-semibold flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>{permissionDenied ? 'Camera Permission Required' : 'Camera Unavailable'}</span>
                      </p>
                      <p>{cameraError}</p>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    disabled={isStartingCamera}
                    onClick={() => startCameraTracker(facingMode)}
                    className="w-full min-h-[48px] rounded-xl bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-60 text-white text-sm font-bold flex items-center justify-center gap-2 transition"
                  >
                    <Camera className="w-4 h-4" />
                    <span>{isStartingCamera ? 'Starting Camera...' : 'Start Smart Camera'}</span>
                  </button>

                  {cameraError && (
                    <button
                      type="button"
                      onClick={() => setTrackerTab('manual')}
                      className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                    >
                      Use Offline Hold Timer Instead
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* Active Live Camera + Synchronized Stickman View */
            <div className="space-y-4">
              {/* Live Metrics HUD */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {selectedVariation.mode === 'dynamic' ? (
                  <>
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
                      <span className="text-[11px] text-slate-500">Completed Reps</span>
                      <div className="mt-0.5 font-mono-num text-2xl font-bold text-[#1769FF]">
                        {evalState?.repCount ?? 0} / {targetReps}
                      </div>
                    </div>
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
                      <span className="text-[11px] text-slate-500">Active Plank Time</span>
                      <div className="mt-0.5 font-mono-num text-2xl font-bold text-[#101828] dark:text-white">
                        {evalState?.holdSeconds ?? 0}s
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
                      <span className="text-[11px] text-slate-500">Live Hold Timer</span>
                      <div className="mt-0.5 font-mono-num text-2xl font-bold text-[#1769FF]">
                        {evalState?.holdSeconds ?? 0}s / {targetSeconds}s
                      </div>
                    </div>
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
                      <span className="text-[11px] text-slate-500">Auto-Start Status</span>
                      <div
                        className={`mt-1 text-sm font-bold ${
                          evalState?.inStartPosition
                            ? 'text-[#16A34A]'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {evalState?.inStartPosition ? 'Holding Plank' : 'Waiting for Pose'}
                      </div>
                    </div>
                  </>
                )}

                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
                  <span className="text-[11px] text-slate-500">Posture Accuracy</span>
                  <div className="mt-0.5 font-mono-num text-2xl font-bold text-[#16A34A]">
                    {evalState?.postureScore !== null && evalState?.postureScore !== undefined
                      ? `${evalState.postureScore}%`
                      : '--'}
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
                  <span className="text-[11px] text-slate-500">Clean Hold Streak</span>
                  <div className="mt-0.5 font-mono-num text-2xl font-bold text-[#101828] dark:text-white">
                    {evalState?.cleanHoldStreakSeconds ?? 0}s
                  </div>
                </div>
              </div>

              {/* Real-Time Posture Feedback Banner */}
              <div
                className={`rounded-2xl border px-4 py-3 flex items-center justify-between gap-3 ${feedbackBannerClass}`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {liveSeverity === 'good' ? (
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                  ) : liveSeverity === 'warning' ? (
                    <ShieldAlert className="w-5 h-5 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 shrink-0" />
                  )}
                  <p className="text-sm font-bold truncate">{liveFeedbackText}</p>
                </div>
                <span className="text-[11px] font-semibold shrink-0">
                  {evalState?.framingStatus === 'ok' ? 'Full Body Tracked' : 'Adjust Framing'}
                </span>
              </div>

              {modelError && (
                <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-900 dark:text-amber-200">
                  <p>{modelError}</p>
                  <button
                    type="button"
                    onClick={() => {
                      shutdownCamera();
                      setTrackerTab('manual');
                    }}
                    className="min-h-[40px] px-3.5 rounded-xl bg-amber-600 text-white font-semibold whitespace-nowrap shrink-0"
                  >
                    Switch to Offline Timer
                  </button>
                </div>
              )}

              {/* Split Screen: Live Camera Overlay + Synchronized Stickman View */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
                {engine && (
                  <LiveCameraStage
                    stream={stream}
                    facingMode={facingMode}
                    engine={engine}
                    paused={cameraPaused}
                    fullScreen={false}
                    onModelStatusChange={(status, msg) => {
                      if (status === 'error') setModelError(msg || 'Pose model load failed.');
                      else setModelError(null);
                    }}
                    onEvaluation={handleEvaluation}
                  />
                )}

                {animSpec && stickPose && (
                  <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-semibold text-[#1769FF]">
                          Synchronized Reference Form
                        </p>
                        <h3 className="font-semibold text-sm text-[#101828] dark:text-white">
                          {stickmanMistakePreview
                            ? animSpec.incorrectTitle
                            : sampledPose?.activePhase.title || selectedVariation.name}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => setStickmanMistakePreview((v) => !v)}
                        className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold border transition ${
                          stickmanMistakePreview
                            ? 'bg-rose-500 text-white border-rose-500'
                            : 'border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {stickmanMistakePreview ? 'Correct Form' : 'Mistake View'}
                      </button>
                    </div>

                    <StickFigureStageSvg
                      spec={animSpec}
                      pose={stickPose}
                      majorGroup={exercise?.majorGroup || 'Core & Abs'}
                      subGroup={exercise?.subGroup || 'Deep Core'}
                      breathing={sampledPose?.breathing || 'brace'}
                      breathScale={sampledPose?.breathScale || 1}
                      effortLevel={sampledPose?.effortLevel || 0.6}
                      arrows={
                        stickmanMistakePreview
                          ? []
                          : sampledPose?.arrowStage === 'start'
                          ? animSpec.startArrows
                          : sampledPose?.arrowStage === 'mid'
                          ? animSpec.midArrows
                          : animSpec.endArrows
                      }
                      isIncorrect={stickmanMistakePreview}
                      showBreathing={!stickmanMistakePreview}
                      showAnchors
                      showAlignmentLine
                    />

                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      <span className="font-semibold text-[#101828] dark:text-white">Cue: </span>
                      {stickmanMistakePreview
                        ? animSpec.incorrectReason
                        : animSpec.alignmentCue}
                    </p>
                  </div>
                )}
              </div>

              {/* Camera Session Transport Controls */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCameraPaused((p) => !p)}
                    className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5"
                  >
                    {cameraPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                    <span>{cameraPaused ? 'Resume' : 'Pause'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleFlipCamera}
                    className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-4 h-4 text-[#1769FF]" />
                    <span>Flip Camera</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      engine?.resetForNewSet();
                      scoreHistoryRef.current = [];
                      wasInStartRef.current = false;
                      setEvalState(null);
                    }}
                    className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reset</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => finalizeAndSaveSession('camera')}
                  className="min-h-[44px] px-5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>Stop Workout & Save</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB B: OFFLINE MANUAL TIMER ==================== */}
      {trackerTab === 'manual' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
          {animSpec && stickPose && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-[#1769FF]">Animated Technique Guide</p>
                  <h2 className="font-semibold text-sm text-[#101828] dark:text-white">
                    {stickmanMistakePreview
                      ? animSpec.incorrectTitle
                      : sampledPose?.activePhase.title || selectedVariation.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setStickmanMistakePreview((v) => !v)}
                  className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold border transition ${
                    stickmanMistakePreview
                      ? 'bg-rose-500 text-white border-rose-500'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {stickmanMistakePreview ? 'Correct Form' : 'Mistake Preview'}
                </button>
              </div>

              <StickFigureStageSvg
                spec={animSpec}
                pose={stickPose}
                majorGroup={exercise?.majorGroup || 'Core & Abs'}
                subGroup={exercise?.subGroup || 'Deep Core'}
                breathing={sampledPose?.breathing || 'brace'}
                breathScale={sampledPose?.breathScale || 1}
                effortLevel={sampledPose?.effortLevel || 0.6}
                arrows={
                  stickmanMistakePreview
                    ? []
                    : sampledPose?.arrowStage === 'start'
                    ? animSpec.startArrows
                    : sampledPose?.arrowStage === 'mid'
                    ? animSpec.midArrows
                    : animSpec.endArrows
                }
                isIncorrect={stickmanMistakePreview}
                showBreathing={!stickmanMistakePreview}
                showAnchors
                showAlignmentLine
              />

              <p className="text-xs text-slate-600 dark:text-slate-300">
                {stickmanMistakePreview ? animSpec.incorrectReason : animSpec.alignmentCue}
              </p>
            </div>
          )}

          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between gap-5">
            <div className="text-center space-y-2">
              <p className="text-xs font-semibold text-[#1769FF]">
                Works 100% Offline · {selectedVariation.name}
              </p>

              <div className="font-mono-num text-6xl font-bold text-[#101828] dark:text-white">
                {formatDuration(manualElapsedSeconds)}
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                {selectedVariation.mode === 'static'
                  ? `Goal Hold: ${targetSeconds}s (${Math.min(
                      100,
                      Math.round((manualElapsedSeconds / Math.max(1, targetSeconds)) * 100)
                    )}%)`
                  : `Target: ${targetReps} reps`}
              </p>

              <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    manualElapsedSeconds >= targetSeconds ? 'bg-[#16A34A]' : 'bg-[#1769FF]'
                  }`}
                  style={{
                    width: `${Math.min(
                      100,
                      (manualElapsedSeconds / Math.max(1, targetSeconds)) * 100
                    )}%`,
                  }}
                />
              </div>
            </div>

            {selectedVariation.mode === 'dynamic' && (
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold text-[#101828] dark:text-white block">
                    Completed Repetitions
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Log reps performed during set
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setManualRepsCount((r) => Math.max(0, r - 1))}
                    aria-label="Decrease reps"
                    className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-300 dark:border-slate-700 flex items-center justify-center"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="font-mono-num text-2xl font-bold w-10 text-center">
                    {manualRepsCount}
                  </span>
                  <button
                    type="button"
                    onClick={() => setManualRepsCount((r) => r + 1)}
                    aria-label="Increase reps"
                    className="min-h-[44px] min-w-[44px] rounded-xl bg-[#1769FF] text-white flex items-center justify-center"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2.5">
                {manualRunning ? (
                  <button
                    type="button"
                    onClick={() => setManualRunning(false)}
                    className="min-h-[48px] rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Pause className="w-4 h-4" />
                    <span>Pause</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setManualRunning(true)}
                    className="min-h-[48px] rounded-xl bg-[#1769FF] text-white text-sm font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>{manualElapsedSeconds > 0 ? 'Resume' : 'Start'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setManualRunning(false);
                    setManualElapsedSeconds(0);
                    setManualRepsCount(0);
                  }}
                  className="min-h-[48px] rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset</span>
                </button>

                <button
                  type="button"
                  disabled={manualElapsedSeconds === 0 && manualRepsCount === 0}
                  onClick={() => finalizeAndSaveSession('manual')}
                  className="min-h-[48px] rounded-xl bg-[#16A34A] disabled:opacity-50 text-white text-sm font-semibold flex items-center justify-center gap-1.5"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>Stop & Save</span>
                </button>
              </div>

              <label className="flex items-center justify-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={manualGoodForm}
                  onChange={(e) => setManualGoodForm(e.target.checked)}
                  className="w-4 h-4 accent-[#1769FF]"
                />
                <span>Maintained straight body line & neutral neck</span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Weekly 7-Day Plank Progress Chart + Workout History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 7-Day Weekly Plank Progress */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-[#1769FF]">Daily & Weekly Progress</p>
              <h2 className="font-display text-lg font-bold text-[#101828] dark:text-white">
                Last 7 Days Plank Time
              </h2>
            </div>
            <span className="font-mono-num text-sm font-bold text-[#16A34A]">
              {formatDuration(stats.weeklyDurationSeconds)}
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-36 pt-2">
            {stats.dailySeries.map((day) => {
              const pct = Math.max(6, Math.round((day.secs / maxWeeklyDaySecs) * 100));
              const isToday = day.dateKey === toLocalDateKey(new Date());
              return (
                <div key={day.dateKey} className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="font-mono-num text-[10px] text-slate-500">
                    {day.secs > 0 ? `${day.secs}s` : '0'}
                  </span>
                  <div className="w-full max-w-[30px] flex-1 flex items-end">
                    <div
                      className={`w-full rounded-t-lg transition-all ${
                        day.secs === 0
                          ? 'bg-slate-200 dark:bg-slate-800'
                          : isToday
                          ? 'bg-[#16A34A]'
                          : 'bg-[#1769FF]'
                      }`}
                      style={{ height: `${day.secs === 0 ? 8 : pct}%` }}
                    />
                  </div>
                  <span
                    className={`text-[11px] font-medium ${
                      isToday
                        ? 'text-[#1769FF] font-bold'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Workout History */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-[#1769FF]" />
              <h2 className="font-display text-lg font-bold text-[#101828] dark:text-white">
                Plank Workout History
              </h2>
            </div>
            <span className="text-xs text-slate-500">{sortedHistory.length} total</span>
          </div>

          {sortedHistory.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">
              Complete a smart camera or offline hold session to start building your plank history.
            </p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {sortedHistory.slice(0, 14).map((item: PlankSession) => {
                const name = item.variationName || 'Standard Forearm Plank';
                const isDyn = item.mode === 'dynamic';
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#101828] dark:text-white truncate">
                        {name}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {new Date(item.date).toLocaleDateString()} ·{' '}
                        {item.trackingSource === 'camera' ? 'Camera' : 'Timer'}
                        {item.postureAccuracyPct !== null &&
                        item.postureAccuracyPct !== undefined
                          ? ` · Form ${item.postureAccuracyPct}%`
                          : ''}
                      </p>
                    </div>

                    <div className="text-right shrink-0 font-mono-num">
                      <div className="text-sm font-bold text-[#1769FF]">
                        {isDyn && item.completedReps !== undefined
                          ? `${item.completedReps} reps`
                          : `${item.heldSeconds}s`}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {isDyn ? `${item.heldSeconds}s` : `Goal ${item.targetSeconds}s`}
                        {item.caloriesBurned ? ` · ${item.caloriesBurned} kcal` : ''}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
