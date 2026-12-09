import React, { useMemo } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { getExerciseAnimation } from '../data/exerciseAnimations';
import { Exercise } from '../types/fitness';
import { StickFigureStageSvg } from './StickFigureStageSvg';

interface ExercisePostureSequenceProps {
  exercise: Exercise;
}

export const ExercisePostureSequence: React.FC<ExercisePostureSequenceProps> = ({ exercise }) => {
  const spec = useMemo(() => getExerciseAnimation(exercise.id), [exercise.id]);

  if (!spec) {
    return (
      <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 text-center space-y-1.5">
        <h2 className="font-semibold text-base text-[#101828] dark:text-white">
          Posture Demonstration Unavailable
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Verified keyframe posture diagrams are not available for {exercise.name}.
        </p>
      </section>
    );
  }

  const frames = [
    {
      step: '01 · Starting Posture',
      title: 'Setup & Brace',
      caption: exercise.startingPosition,
      pose: spec.startPose,
      arrows: spec.startArrows,
      effort: 0.25,
      breath: spec.eccentricBreath,
    },
    {
      step: '02 · Mid-Movement Posture',
      title: 'Controlled Execution',
      caption: spec.phases[2]?.cue || exercise.instructions[1] || exercise.instructions[0],
      pose: spec.initPose,
      arrows: spec.midArrows,
      effort: 0.65,
      breath: spec.concentricBreath,
    },
    {
      step: '03 · Ending Posture',
      title: 'Peak Range & Return',
      caption: spec.phases[3]?.cue || exercise.instructions[exercise.instructions.length - 1],
      pose: spec.peakPose,
      arrows: spec.endArrows,
      effort: 1.0,
      breath: spec.concentricBreath,
    },
  ];

  return (
    <section className="space-y-4">
      {/* Starting, Mid-Movement & Ending Posture Cards */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <div>
            <p className="text-xs font-semibold text-[#1769FF]">
              Keyframe Form Breakdown
            </p>
            <h2 className="font-display text-xl font-bold text-[#101828] dark:text-white">
              Starting, Mid-Movement & Ending Postures
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Arrows indicate movement direction · Blue glow marks target muscle tension
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {frames.map((frame) => (
            <div
              key={frame.step}
              className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-3.5 flex flex-col gap-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold font-mono-num text-[#1769FF]">
                  {frame.step}
                </span>
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 capitalize">
                  {frame.breath}
                </span>
              </div>

              <div className="rounded-xl bg-white border border-slate-200 overflow-hidden px-1 py-1">
                <StickFigureStageSvg
                  spec={spec}
                  pose={frame.pose}
                  majorGroup={exercise.majorGroup}
                  subGroup={exercise.subGroup}
                  muscleIds={exercise.muscleIds}
                  breathing={frame.breath}
                  breathScale={frame.breath === 'inhale' ? 1.18 : 0.94}
                  effortLevel={frame.effort}
                  arrows={frame.arrows}
                  showBreathing
                  showAnchors
                  showAlignmentLine
                  studioLight
                />
              </div>

              <div>
                <h3 className="font-semibold text-sm text-[#101828] dark:text-white">
                  {frame.title}
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {frame.caption}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Correct vs Incorrect Posture Comparison */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div>
          <p className="text-xs font-semibold text-[#1769FF]">Form Comparison Check</p>
          <h2 className="font-display text-xl font-bold text-[#101828] dark:text-white">
            Correct Posture vs Incorrect Posture
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Correct Posture Card */}
          <div className="rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-[#16A34A]/40 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#16A34A]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>CORRECT FORM · {spec.correctTitle}</span>
            </div>

            <div className="rounded-xl bg-white border border-[#16A34A]/35 overflow-hidden px-2 py-1">
              <StickFigureStageSvg
                spec={spec}
                pose={spec.peakPose}
                majorGroup={exercise.majorGroup}
                subGroup={exercise.subGroup}
                muscleIds={exercise.muscleIds}
                breathing={spec.concentricBreath}
                effortLevel={0.9}
                arrows={spec.midArrows}
                showBreathing={false}
                showAnchors
                showAlignmentLine
                studioLight
              />
            </div>

            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {spec.correctReason}
            </p>
          </div>

          {/* Incorrect Posture Card */}
          <div className="rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-400/50 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-400">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>AVOID THIS MISTAKE · {spec.incorrectTitle}</span>
            </div>

            <div className="rounded-xl bg-white border border-amber-400/50 overflow-hidden px-2 py-1">
              <StickFigureStageSvg
                spec={spec}
                pose={spec.incorrectPose}
                majorGroup={exercise.majorGroup}
                subGroup={exercise.subGroup}
                muscleIds={exercise.muscleIds}
                effortLevel={0.3}
                isIncorrect
                showBreathing={false}
                showAnchors={false}
                showAlignmentLine
                studioLight
              />
            </div>

            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {spec.incorrectReason}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
