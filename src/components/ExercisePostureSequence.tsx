import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Image as ImageIcon } from 'lucide-react';
import { getExerciseAnimation } from '../data/exerciseAnimations';
import { getExerciseMedia } from '../data/exerciseMedia';
import { Exercise } from '../types/fitness';

interface ExercisePostureSequenceProps {
  exercise: Exercise;
}

export const ExercisePostureSequence: React.FC<ExercisePostureSequenceProps> = ({ exercise }) => {
  const media = useMemo(() => getExerciseMedia(exercise.id), [exercise.id]);
  const spec = useMemo(() => getExerciseAnimation(exercise.id), [exercise.id]);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  if (!media) {
    return null;
  }

  const startPhoto = media.photos.startUrl;
  const peakPhoto = media.photos.peakUrl;

  return (
    <section className="space-y-4">
      {/* Real Human Keyframe Form Breakdown */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <div>
            <p className="text-xs font-semibold text-[#1769FF]">
              Real Human Form Breakdown
            </p>
            <h2 className="font-display text-xl font-bold text-[#101828] dark:text-white">
              Starting Position &amp; Peak Movement Technique
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Target: {exercise.primaryMuscle}
            {spec?.breathSummary ? ` · ${spec.breathSummary}` : ''}
          </span>
        </div>

        <div className={`grid ${peakPhoto ? 'grid-cols-2' : 'grid-cols-1'} gap-2.5 sm:gap-4`}>
          {/* 01 · Starting Position */}
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-2.5 sm:p-3.5 flex flex-col gap-2 sm:gap-3">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[10px] sm:text-[11px] font-bold font-mono-num text-[#1769FF] truncate">
                01 · {media.photos.labelStart || 'Start'}
              </span>
              {spec?.eccentricBreath && (
                <span className="text-[10px] sm:text-[11px] font-semibold text-slate-500 dark:text-slate-400 capitalize shrink-0 hidden sm:inline">
                  {spec.eccentricBreath}
                </span>
              )}
            </div>

            <div className="rounded-xl bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden h-32 sm:h-48 md:h-56 flex items-center justify-center">
              {!imgErrors.start && startPhoto ? (
                <img
                  src={startPhoto}
                  alt={`${exercise.name} starting position`}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setImgErrors((p) => ({ ...p, start: true }))}
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="flex flex-col items-center gap-1.5 text-slate-400 p-3 text-center">
                  <ImageIcon className="w-5 h-5" />
                  <span className="text-[11px]">Photo unavailable offline</span>
                </div>
              )}
            </div>

            <div>
              <h3 className="font-semibold text-xs sm:text-sm text-[#101828] dark:text-white">
                Setup &amp; Bracing
              </h3>
              <p className="mt-0.5 text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {exercise.startingPosition}
              </p>
            </div>
          </div>

          {/* 02 · Peak Movement Position */}
          {peakPhoto && (
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-2.5 sm:p-3.5 flex flex-col gap-2 sm:gap-3">
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-[10px] sm:text-[11px] font-bold font-mono-num text-[#16A34A] truncate">
                  02 · {media.photos.labelPeak || 'Peak'}
                </span>
                {spec?.concentricBreath && (
                  <span className="text-[10px] sm:text-[11px] font-semibold text-slate-500 dark:text-slate-400 capitalize shrink-0 hidden sm:inline">
                    {spec.concentricBreath}
                  </span>
                )}
              </div>

              <div className="rounded-xl bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden h-32 sm:h-48 md:h-56 flex items-center justify-center">
                {!imgErrors.peak ? (
                  <img
                    src={peakPhoto}
                    alt={`${exercise.name} peak movement position`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => setImgErrors((p) => ({ ...p, peak: true }))}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-1.5 text-slate-400 p-3 text-center">
                    <ImageIcon className="w-5 h-5" />
                    <span className="text-[11px]">Photo unavailable offline</span>
                  </div>
                )}
              </div>

              <div>
                <h3 className="font-semibold text-xs sm:text-sm text-[#101828] dark:text-white">
                  Peak Range &amp; Return
                </h3>
                <p className="mt-0.5 text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {spec?.phases[3]?.cue ||
                    exercise.instructions[1] ||
                    exercise.instructions[exercise.instructions.length - 1]}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Correct Technique vs Common Mistakes Check */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div>
          <p className="text-xs font-semibold text-[#1769FF]">Technique &amp; Safety Check</p>
          <h2 className="font-display text-xl font-bold text-[#101828] dark:text-white">
            Proper Posture vs Common Mistakes
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Correct Technique Card */}
          <div className="rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-[#16A34A]/40 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#16A34A]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>PROPER FORM · {spec?.correctTitle || 'Controlled Alignment'}</span>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {spec?.correctReason || exercise.startingPosition}
            </p>
            {spec?.alignmentCue && (
              <p className="text-xs text-emerald-800 dark:text-emerald-300 font-medium">
                Alignment Cue: {spec.alignmentCue}
              </p>
            )}
          </div>

          {/* Common Mistake Card */}
          <div className="rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-400/50 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-400">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>AVOID THIS MISTAKE · {spec?.incorrectTitle || 'Rushing Range of Motion'}</span>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {spec?.incorrectReason || exercise.commonMistakes[0]}
            </p>
            {exercise.commonMistakes.length > 1 && (
              <p className="text-xs text-amber-800 dark:text-amber-300">
                Also watch out for: {exercise.commonMistakes[1]}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
