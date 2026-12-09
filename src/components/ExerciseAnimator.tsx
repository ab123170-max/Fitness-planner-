import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Gauge,
  ListOrdered,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  SkipBack,
  SkipForward,
  Wind,
  X,
} from 'lucide-react';
import { getExerciseAnimation } from '../data/exerciseAnimations';
import { sampleExerciseCycle } from '../data/animationRigs';
import { Exercise } from '../types/fitness';
import { StickFigureStageSvg } from './StickFigureStageSvg';

const SLOW_MO_SPEEDS = [0.25, 0.5, 1] as const;
const ALL_SPEEDS = [0.25, 0.5, 1, 1.5] as const;

interface ExerciseAnimatorProps {
  exercise: Exercise;
  /** Lightweight static preview for library grid cards (avoids active rAF loops) */
  cardPreview?: boolean;
  /** Compact player mode for Active Workout screen */
  workoutCompact?: boolean;
  /** Override machine-specific setup callout banner */
  machineSetupBanner?: string;
  /** Previous & Next exercise navigation */
  onPrevExercise?: () => void;
  onNextExercise?: () => void;
  prevDisabled?: boolean;
  nextDisabled?: boolean;
  /** Fires each time a full loop rep finishes during continuous play */
  onRepComplete?: (repNumber: number) => void;
  /** Optional prescribed sets/reps label shown cleanly inside player & fullscreen HUD */
  prescribedMeta?: string;
}

export const ExerciseAnimator: React.FC<ExerciseAnimatorProps> = ({
  exercise,
  cardPreview = false,
  workoutCompact = false,
  machineSetupBanner,
  onPrevExercise,
  onNextExercise,
  prevDisabled = false,
  nextDisabled = false,
  onRepComplete,
  prescribedMeta,
}) => {
  const spec = useMemo(() => getExerciseAnimation(exercise.id), [exercise.id]);

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [isPlaying, setIsPlaying] = useState<boolean>(() => !cardPreview && !prefersReducedMotion);
  const [speed, setSpeed] = useState<number>(1);
  const [stepMode, setStepMode] = useState<boolean>(false);
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [loopEnabled, setLoopEnabled] = useState<boolean>(true);
  const [showMistakeMode, setShowMistakeMode] = useState<boolean>(false);
  const [showStartEndGhosts, setShowStartEndGhosts] = useState<boolean>(true);
  const [isFullScreen, setIsFullScreen] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0.06);
  const [repCount, setRepCount] = useState<number>(1);

  const lastTimeRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const fullScreenRef = useRef<HTMLDivElement | null>(null);
  const onRepCompleteRef = useRef(onRepComplete);

  useEffect(() => {
    onRepCompleteRef.current = onRepComplete;
  }, [onRepComplete]);

  useEffect(() => {
    // Reset cleanly when switching exercises
    setProgress(0.06);
    setStepIndex(0);
    setRepCount(1);
    setShowMistakeMode(false);
    setIsPlaying(!cardPreview && !prefersReducedMotion);
    lastTimeRef.current = null;
  }, [exercise.id, cardPreview, prefersReducedMotion]);

  // Escape key & fullscreen change handling
  useEffect(() => {
    if (!isFullScreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullScreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullScreen]);

  const enterFullScreen = () => {
    setIsFullScreen(true);
    try {
      if (fullScreenRef.current?.requestFullscreen) {
        void fullScreenRef.current.requestFullscreen().catch(() => {});
      }
    } catch {
      // Responsive fixed overlay already covers full screen
    }
  };

  const exitFullScreen = () => {
    setIsFullScreen(false);
    try {
      if (typeof document !== 'undefined' && document.fullscreenElement) {
        void document.exitFullscreen().catch(() => {});
      }
    } catch {
      // Ignore fullscreen exit errors
    }
  };

  useEffect(() => {
    if (cardPreview || stepMode || !isPlaying || !spec || showMistakeMode) {
      lastTimeRef.current = null;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      return;
    }

    const cycleDuration = spec.cycleMs || 3400;

    const tick = (now: number) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = now;
      }
      const delta = Math.min(100, now - lastTimeRef.current);
      lastTimeRef.current = now;

      setProgress((prev) => {
        const next = prev + (delta / cycleDuration) * speed;
        if (next >= 1) {
          if (!loopEnabled) {
            setIsPlaying(false);
            return 0.99;
          }
          setRepCount((r) => {
            const updated = r + 1;
            onRepCompleteRef.current?.(updated - 1);
            return updated;
          });
          return next % 1;
        }
        return next;
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [cardPreview, stepMode, isPlaying, speed, loopEnabled, spec, showMistakeMode]);

  // Explicit notice when an exercise has no bespoke animation (never substitute unrelated animation)
  if (!spec) {
    if (cardPreview) {
      return (
        <div className="w-24 h-20 rounded-xl bg-white border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center p-2 text-center">
          <span className="text-[10px] font-semibold text-slate-500 leading-tight">
            Demonstration Unavailable
          </span>
        </div>
      );
    }

    return (
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 text-center space-y-2">
        <div className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 mx-auto flex items-center justify-center">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <h3 className="font-semibold text-base text-[#101828] dark:text-white">
          Demonstration Unavailable
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          No verified stickman animation exists for {exercise.name} yet. Follow the written starting position and step instructions below safely.
        </p>
      </div>
    );
  }

  // Library grid card lightweight snapshot (light studio background + dark stickman character)
  if (cardPreview) {
    return (
      <div className="w-24 h-20 rounded-xl bg-white border border-slate-200/90 overflow-hidden shrink-0 flex items-center justify-center p-1">
        <StickFigureStageSvg
          spec={spec}
          pose={spec.initPose}
          majorGroup={exercise.majorGroup}
          subGroup={exercise.subGroup}
          muscleIds={exercise.muscleIds}
          arrows={spec.midArrows.slice(0, 1)}
          showBreathing={false}
          showAnchors={false}
          studioLight
          compact
        />
      </div>
    );
  }

  const effectiveProgress = stepMode
    ? spec.phases[stepIndex]?.targetProgress ?? 0.06
    : progress;

  const frame = sampleExerciseCycle(spec, effectiveProgress);
  const currentPhaseIdx = stepMode ? stepIndex : frame.activePhaseIndex;
  const activePhase = spec.phases[currentPhaseIdx] || frame.activePhase;

  const arrows =
    showMistakeMode
      ? []
      : frame.arrowStage === 'start'
      ? spec.startArrows
      : frame.arrowStage === 'mid'
      ? spec.midArrows
      : spec.endArrows;

  const displayedPose = showMistakeMode ? spec.incorrectPose : frame.pose;

  const handleReplay = () => {
    setShowMistakeMode(false);
    setStepMode(false);
    setProgress(0);
    setStepIndex(0);
    setRepCount(1);
    setIsPlaying(true);
  };

  const handlePrevStep = () => {
    setShowMistakeMode(false);
    setIsPlaying(false);
    setStepMode(true);
    setStepIndex((prev) => (prev - 1 + spec.phases.length) % spec.phases.length);
  };

  const handleNextStep = () => {
    setShowMistakeMode(false);
    setIsPlaying(false);
    setStepMode(true);
    setStepIndex((prev) => (prev + 1) % spec.phases.length);
  };

  const handleTogglePlay = () => {
    if (showMistakeMode) {
      setShowMistakeMode(false);
      setIsPlaying(true);
      return;
    }
    if (stepMode) {
      setStepMode(false);
      setProgress(spec.phases[stepIndex]?.targetProgress ?? 0.06);
      setIsPlaying(true);
      return;
    }
    if (!isPlaying && progress >= 0.98) {
      setProgress(0);
    }
    setIsPlaying((prev) => !prev);
  };

  const breathLabel =
    frame.breathing === 'inhale'
      ? 'INHALE'
      : frame.breathing === 'exhale'
      ? 'EXHALE'
      : 'BRACE CORE';

  const breathColorClass =
    frame.breathing === 'inhale'
      ? 'text-sky-600'
      : frame.breathing === 'exhale'
      ? 'text-[#16A34A]'
      : 'text-amber-600';

  const speedChoices = workoutCompact && !isFullScreen ? SLOW_MO_SPEEDS : ALL_SPEEDS;

  const renderPlayerContent = (fullView: boolean) => (
    <div
      className={
        fullView
          ? 'w-full h-full max-w-5xl mx-auto flex flex-col justify-between gap-3 p-3 sm:p-5 overflow-y-auto'
          : 'space-y-3.5'
      }
    >
      {/* Top Status / Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[11px] font-semibold text-[#1769FF] truncate">
            {fullView
              ? `${exercise.name}${prescribedMeta ? ` · ${prescribedMeta}` : ''} · `
              : ''}
            {showMistakeMode
              ? `Common Mistake · ${spec.incorrectTitle}`
              : `Phase 0${currentPhaseIdx + 1} of 06 · ${activePhase.title}`}
          </div>
          <p className="text-xs sm:text-sm font-medium text-[#101828] dark:text-slate-100 mt-0.5 leading-snug">
            {showMistakeMode ? spec.incorrectReason : activePhase.cue}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 font-mono-num text-xs">
          <span className={`flex items-center gap-1 font-bold ${breathColorClass}`}>
            <Wind className="w-3.5 h-3.5" />
            <span>{breathLabel}</span>
          </span>
          {!stepMode && !showMistakeMode && (
            <span className="text-slate-500 dark:text-slate-400">
              {speed}x · Rep {repCount}
            </span>
          )}
          {fullView ? (
            <button
              type="button"
              onClick={exitFullScreen}
              aria-label="Exit full-screen animation"
              className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Minimize2 className="w-4 h-4" />
              <span>Close</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={enterFullScreen}
              aria-label="Full-screen animation"
              className="min-h-[38px] px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1 hover:border-[#1769FF] transition"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Full Screen</span>
            </button>
          )}
        </div>
      </div>

      {/* Crisp White Studio Viewport with Dark Stickman Character */}
      <div
        className={`relative rounded-2xl bg-white border border-slate-200 overflow-hidden px-2 py-2 sm:px-4 ${
          fullView ? 'flex-1 min-h-[260px] flex flex-col justify-center' : ''
        }`}
      >
        <div className="flex items-center justify-between gap-2 px-1 pb-1 text-[11px] font-medium text-slate-500">
          <span className="truncate">
            Target: <strong className="text-[#101828]">{exercise.primaryMuscle}</strong> · {spec.breathSummary}
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowStartEndGhosts((prev) => !prev)}
              className={`px-2 py-0.5 rounded-md border text-[10px] font-semibold transition ${
                showStartEndGhosts
                  ? 'border-[#1769FF]/40 text-[#1769FF] bg-blue-50'
                  : 'border-slate-200 text-slate-500 bg-slate-50'
              }`}
            >
              Start/End
            </button>
            <button
              type="button"
              onClick={() => setShowMistakeMode((prev) => !prev)}
              className={`px-2 py-0.5 rounded-md border text-[10px] font-semibold flex items-center gap-1 transition ${
                showMistakeMode
                  ? 'border-amber-500 text-amber-800 bg-amber-50'
                  : 'border-emerald-300 text-[#16A34A] bg-emerald-50/70'
              }`}
            >
              {showMistakeMode ? (
                <>
                  <AlertTriangle className="w-3 h-3" />
                  <span>Common Mistake</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Correct Form</span>
                </>
              )}
            </button>
          </div>
        </div>

        <StickFigureStageSvg
          spec={spec}
          pose={displayedPose}
          majorGroup={exercise.majorGroup}
          subGroup={exercise.subGroup}
          muscleIds={exercise.muscleIds}
          breathing={frame.breathing}
          breathScale={frame.breathScale}
          effortLevel={showMistakeMode ? 0.35 : frame.effortLevel}
          arrows={arrows}
          isIncorrect={showMistakeMode}
          showBreathing={!showMistakeMode}
          showAnchors={!workoutCompact || fullView}
          showAlignmentLine
          showStartEndGhosts={showStartEndGhosts && !showMistakeMode}
          studioLight
          className={
            fullView
              ? 'max-h-[58vh] mx-auto'
              : workoutCompact
              ? 'max-h-[215px]'
              : 'max-h-[280px]'
          }
        />
      </div>

      {/* Machine Setup Cue Banner */}
      {(machineSetupBanner || spec.machineSetupCue) && (
        <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/60 px-3 py-2 text-xs text-amber-900 dark:text-amber-200">
          <span className="font-semibold">Machine Alignment Setup: </span>
          {machineSetupBanner || spec.machineSetupCue}
        </div>
      )}

      {/* Scrubbable Timeline & 6-Phase Selector */}
      {!showMistakeMode && (
        <div className="space-y-2">
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(effectiveProgress * 100)}
            onChange={(e) => {
              setIsPlaying(false);
              setStepMode(false);
              setProgress(Number(e.target.value) / 100);
            }}
            aria-label="Scrub exercise animation timeline"
            className="w-full accent-[#1769FF] cursor-pointer"
          />

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
            {spec.phases.map((ph, idx) => {
              const active = currentPhaseIdx === idx;
              return (
                <button
                  key={ph.id}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepMode(true);
                    setStepIndex(idx);
                  }}
                  className={`min-h-[38px] px-2 py-1 rounded-xl text-left border transition ${
                    active
                      ? 'bg-[#1769FF] text-white border-[#1769FF]'
                      : 'bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-[#1769FF]/50'
                  }`}
                >
                  <div className="text-[10px] font-mono-num opacity-80">0{idx + 1}</div>
                  <div className="text-[11px] font-semibold truncate">{ph.title.split(' ')[0]}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Transport + Slow-Motion Speed Row (Always Accessible, >=44px Android Touch Targets) */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleTogglePlay}
            className="min-h-[44px] px-4 rounded-xl bg-[#1769FF] text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap hover:bg-[#1255D6] transition"
          >
            {isPlaying && !stepMode && !showMistakeMode ? (
              <>
                <Pause className="w-4 h-4" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>Play</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReplay}
            className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 whitespace-nowrap hover:border-[#1769FF]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Replay</span>
          </button>

          <button
            type="button"
            onClick={() => setLoopEnabled((prev) => !prev)}
            className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition ${
              loopEnabled
                ? 'border-[#16A34A]/50 text-[#16A34A] bg-emerald-50/60 dark:bg-emerald-950/20'
                : 'border-slate-200 dark:border-slate-700 text-slate-500'
            }`}
          >
            <Repeat className="w-3.5 h-3.5" />
            <span>{loopEnabled ? 'Loop On' : 'Single'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowMistakeMode((prev) => !prev)}
            className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition ${
              showMistakeMode
                ? 'bg-amber-500 text-white border-amber-500'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-amber-400'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{showMistakeMode ? 'Show Correct' : 'Mistake Check'}</span>
          </button>
        </div>

        {/* Dedicated Slow Motion Selector (0.25x, 0.5x, 1x) */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <Gauge className="w-3.5 h-3.5 text-[#1769FF]" />
            <span className="hidden sm:inline">Speed</span>
          </span>
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl shrink-0">
            {speedChoices.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setSpeed(s);
                  if (!isPlaying && !stepMode) setIsPlaying(true);
                }}
                aria-label={`Set playback speed to ${s}x`}
                className={`min-h-[36px] px-2.5 rounded-lg font-mono-num text-xs font-semibold whitespace-nowrap ${
                  speed === s
                    ? 'bg-white dark:bg-slate-900 text-[#1769FF] shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Exercise Navigation (Previous / Next Exercise) & Step-by-Step Posture Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
        {(onPrevExercise || onNextExercise) && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={!onPrevExercise || prevDisabled}
              onClick={onPrevExercise}
              className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 disabled:opacity-40 hover:border-[#1769FF] transition"
            >
              <SkipBack className="w-3.5 h-3.5" />
              <span>Previous Exercise</span>
            </button>
            <button
              type="button"
              disabled={!onNextExercise || nextDisabled}
              onClick={onNextExercise}
              className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 disabled:opacity-40 hover:border-[#1769FF] transition"
            >
              <span>Next Exercise</span>
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="flex items-center gap-1.5 ml-auto">
          <button
            type="button"
            onClick={handlePrevStep}
            aria-label="Previous movement step"
            className="min-h-[40px] px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1 hover:border-[#1769FF]"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Prev Step</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setShowMistakeMode(false);
              setIsPlaying(false);
              setStepMode((prev) => !prev);
            }}
            className={`min-h-[40px] px-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1 ${
              stepMode
                ? 'bg-[#1769FF]/10 border-[#1769FF] text-[#1769FF]'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            <ListOrdered className="w-3.5 h-3.5" />
            <span>{stepMode ? `${stepIndex + 1}/6` : 'Step'}</span>
          </button>

          <button
            type="button"
            onClick={handleNextStep}
            aria-label="Next movement step"
            className="min-h-[40px] px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1 hover:border-[#1769FF]"
          >
            <span>Next Step</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {!workoutCompact && (
        <div className="text-[11px] text-slate-500 dark:text-slate-400">
          Spine Alignment: {spec.alignmentCue}
        </div>
      )}
    </div>
  );

  return (
    <>
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
        {renderPlayerContent(false)}
      </div>

      {/* Responsive Portrait & Landscape Full-Screen Animation Modal */}
      {isFullScreen && (
        <div
          ref={fullScreenRef}
          role="dialog"
          aria-modal="true"
          aria-label={`${exercise.name} full-screen demonstration`}
          className="fixed inset-0 z-50 bg-slate-50 dark:bg-slate-950 flex flex-col"
        >
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <span className="font-display font-bold text-base text-[#101828] dark:text-white truncate">
              {exercise.name} · {exercise.primaryMuscle}
            </span>
            <button
              type="button"
              onClick={exitFullScreen}
              aria-label="Close full-screen mode"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">{renderPlayerContent(true)}</div>
        </div>
      )}
    </>
  );
};
