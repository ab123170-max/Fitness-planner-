import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Gauge,
  ListOrdered,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Wind,
} from 'lucide-react';
import { getExerciseAnimation } from '../data/exerciseAnimations';
import { sampleExerciseCycle } from '../data/animationRigs';
import { Exercise } from '../types/fitness';
import { StickFigureStageSvg } from './StickFigureStageSvg';

const SPEEDS = [0.25, 0.5, 1, 1.5, 2] as const;

interface ExerciseAnimatorProps {
  exercise: Exercise;
  /** Lightweight static preview for library grid cards (avoids 154 active rAF loops) */
  cardPreview?: boolean;
  /** Compact player mode for Active Workout screen */
  workoutCompact?: boolean;
  /** Override machine-specific setup callout banner */
  machineSetupBanner?: string;
}

export const ExerciseAnimator: React.FC<ExerciseAnimatorProps> = ({
  exercise,
  cardPreview = false,
  workoutCompact = false,
  machineSetupBanner,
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
  const [progress, setProgress] = useState<number>(0.06);
  const [repCount, setRepCount] = useState<number>(1);

  const lastTimeRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    // Reset cleanly when switching exercises
    setProgress(0.06);
    setStepIndex(0);
    setRepCount(1);
    setIsPlaying(!cardPreview && !prefersReducedMotion);
    lastTimeRef.current = null;
  }, [exercise.id, cardPreview, prefersReducedMotion]);

  useEffect(() => {
    if (cardPreview || stepMode || !isPlaying || !spec) {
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
          setRepCount((r) => r + 1);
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
  }, [cardPreview, stepMode, isPlaying, speed, loopEnabled, spec]);

  if (!spec) {
    return null;
  }

  // Library grid card lightweight snapshot (zero rAF overhead)
  if (cardPreview) {
    return (
      <div className="w-24 h-20 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 overflow-hidden shrink-0 flex items-center justify-center p-1">
        <StickFigureStageSvg
          spec={spec}
          pose={spec.initPose}
          majorGroup={exercise.majorGroup}
          arrows={spec.midArrows.slice(0, 1)}
          showBreathing={false}
          showAnchors={false}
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
    frame.arrowStage === 'start'
      ? spec.startArrows
      : frame.arrowStage === 'mid'
      ? spec.midArrows
      : spec.endArrows;

  const handleReplay = () => {
    setStepMode(false);
    setProgress(0);
    setStepIndex(0);
    setRepCount(1);
    setIsPlaying(true);
  };

  const handlePrevStep = () => {
    setIsPlaying(false);
    setStepMode(true);
    setStepIndex((prev) => (prev - 1 + spec.phases.length) % spec.phases.length);
  };

  const handleNextStep = () => {
    setIsPlaying(false);
    setStepMode(true);
    setStepIndex((prev) => (prev + 1) % spec.phases.length);
  };

  const handleTogglePlay = () => {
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

  const handleToggleSlowMo = () => {
    setSpeed((prev) => (prev === 0.5 ? 1 : 0.5));
  };

  const breathLabel =
    frame.breathing === 'inhale'
      ? 'INHALE'
      : frame.breathing === 'exhale'
      ? 'EXHALE'
      : 'BRACE CORE';

  const breathColorClass =
    frame.breathing === 'inhale'
      ? 'text-sky-600 dark:text-sky-400'
      : frame.breathing === 'exhale'
      ? 'text-[#16A34A]'
      : 'text-amber-600 dark:text-amber-400';

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
      {/* Top Status Readout Bar (Zero Pill Bloat) */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-[#1769FF] truncate">
            Phase 0{currentPhaseIdx + 1} of 06 · {activePhase.title}
          </p>
          <p className="text-xs sm:text-sm font-medium text-[#101828] dark:text-slate-100 mt-0.5 leading-snug">
            {activePhase.cue}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 font-mono-num text-xs">
          <span className={`flex items-center gap-1.5 font-bold ${breathColorClass}`}>
            <Wind className="w-3.5 h-3.5" />
            <span>{breathLabel}</span>
          </span>
          {!stepMode && (
            <span className="text-slate-500 dark:text-slate-400">
              {speed}x · Rep {repCount}
            </span>
          )}
        </div>
      </div>

      {/* Interactive SVG Stick-Figure Stage */}
      <div className="relative rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 overflow-hidden px-2 py-2 sm:px-4">
        <StickFigureStageSvg
          spec={spec}
          pose={frame.pose}
          majorGroup={exercise.majorGroup}
          subGroup={exercise.subGroup}
          breathing={frame.breathing}
          breathScale={frame.breathScale}
          effortLevel={frame.effortLevel}
          arrows={arrows}
          showBreathing
          showAnchors={!workoutCompact}
          showAlignmentLine
          className={workoutCompact ? 'max-h-[210px]' : 'max-h-[280px]'}
        />
      </div>

      {/* Machine Setup Cue Banner (shown whenever applicable) */}
      {(machineSetupBanner || spec.machineSetupCue) && (
        <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/60 px-3 py-2 text-xs text-amber-900 dark:text-amber-200">
          <span className="font-semibold">Machine Alignment Setup: </span>
          {machineSetupBanner || spec.machineSetupCue}
        </div>
      )}

      {/* Scrubbable 6-Phase Progress Selector */}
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

      {/* Animation Transport & Speed Controls (Android >=44px touch targets) */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleTogglePlay}
            className="min-h-[44px] px-4 rounded-xl bg-[#1769FF] text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap hover:bg-[#1255D6] transition"
          >
            {isPlaying && !stepMode ? (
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
            onClick={handleToggleSlowMo}
            className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition ${
              speed === 0.5
                ? 'bg-[#101828] dark:bg-white text-white dark:text-[#101828] border-transparent'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#1769FF]'
            }`}
          >
            <Gauge className="w-3.5 h-3.5" />
            <span>Slow-Mo 0.5x</span>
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
            <span>{loopEnabled ? 'Repeat On' : 'Single Rep'}</span>
          </button>
        </div>

        {/* Step-by-Step Controls & Speed Selector */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handlePrevStep}
            aria-label="Previous movement step"
            className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1 whitespace-nowrap hover:border-[#1769FF]"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Prev Step</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepMode((prev) => !prev);
            }}
            className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap ${
              stepMode
                ? 'bg-[#1769FF]/10 border-[#1769FF] text-[#1769FF]'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            <ListOrdered className="w-3.5 h-3.5" />
            <span>{stepMode ? `Step ${stepIndex + 1}/6` : 'Step Mode'}</span>
          </button>

          <button
            type="button"
            onClick={handleNextStep}
            aria-label="Next movement step"
            className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1 whitespace-nowrap hover:border-[#1769FF]"
          >
            <span>Next Step</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Granular Speed Row */}
      {!workoutCompact && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400 font-medium">
            Playback Speed · Spine Alignment: {spec.alignmentCue}
          </span>
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl shrink-0">
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpeed(s)}
                className={`min-h-[32px] px-2.5 rounded-lg font-mono-num text-xs font-semibold whitespace-nowrap ${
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
      )}
    </div>
  );
};
