import React, { useMemo } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { getExerciseAnimation } from '../data/exerciseAnimations';
import { getMuscleDefinition } from '../data/muscleTaxonomy';
import { Exercise, MuscleId } from '../types/fitness';

interface ExerciseMuscleSpotlightProps {
  exercise: Exercise;
  onInspectMuscle?: (muscleId: MuscleId) => void;
}

type MuscleRole = 'primary' | 'secondary' | 'stabilizer' | 'inactive';

export const ExerciseMuscleSpotlight: React.FC<ExerciseMuscleSpotlightProps> = ({
  exercise,
  onInspectMuscle,
}) => {
  const spec = useMemo(() => getExerciseAnimation(exercise.id), [exercise.id]);

  const primarySet = useMemo(() => new Set<MuscleId>(exercise.muscleIds), [exercise.muscleIds]);
  const secondarySet = useMemo(
    () =>
      new Set<MuscleId>(
        (exercise.secondaryMuscleIds || []).filter((id) => !primarySet.has(id))
      ),
    [exercise.secondaryMuscleIds, primarySet]
  );
  const stabilizerSet = useMemo(
    () =>
      new Set<MuscleId>(
        (spec?.stabilizerMuscleIds || []).filter(
          (id) => !primarySet.has(id) && !secondarySet.has(id)
        )
      ),
    [spec, primarySet, secondarySet]
  );

  const getRole = (id: MuscleId): MuscleRole => {
    if (primarySet.has(id)) return 'primary';
    if (secondarySet.has(id)) return 'secondary';
    if (stabilizerSet.has(id)) return 'stabilizer';
    return 'inactive';
  };

  const regionProps = (id: MuscleId, label: string) => {
    const role = getRole(id);
    const fill =
      role === 'primary'
        ? '#1769FF'
        : role === 'secondary'
        ? '#16A34A'
        : role === 'stabilizer'
        ? '#F59E0B'
        : '#CBD5E1';
    const fillOpacity =
      role === 'primary'
        ? 0.9
        : role === 'secondary'
        ? 0.78
        : role === 'stabilizer'
        ? 0.72
        : 0.28;
    const stroke =
      role === 'inactive' ? '#94A3B8' : role === 'primary' ? '#1E3A8A' : '#1E293B';

    return {
      fill,
      fillOpacity,
      stroke,
      strokeWidth: role === 'primary' ? 1.8 : role === 'inactive' ? 0.6 : 1.3,
      className: onInspectMuscle ? 'cursor-pointer transition-opacity hover:opacity-100' : '',
      onClick: onInspectMuscle ? () => onInspectMuscle(id) : undefined,
      role: onInspectMuscle ? ('button' as const) : undefined,
      'aria-label': `${label} (${role})`,
    };
  };

  const primaryIds = Array.from(primarySet);
  const secondaryIds = Array.from(secondarySet);
  const stabilizerIds = Array.from(stabilizerSet);

  return (
    <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-[#1769FF]">Anatomical Muscle Activation</p>
          <h2 className="font-display text-xl font-bold text-[#101828] dark:text-white">
            Primary, Secondary & Stabilizer Muscles
          </h2>
        </div>

        {/* Explicit Color + Text Legend */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="flex items-center gap-1.5 font-semibold text-[#101828] dark:text-white">
            <span className="w-3 h-3 rounded-sm bg-[#1769FF]" />
            <span>Primary Target</span>
          </span>
          <span className="flex items-center gap-1.5 font-semibold text-[#101828] dark:text-white">
            <span className="w-3 h-3 rounded-sm bg-[#16A34A]" />
            <span>Secondary</span>
          </span>
          <span className="flex items-center gap-1.5 font-semibold text-[#101828] dark:text-white">
            <span className="w-3 h-3 rounded-sm bg-[#F59E0B]" />
            <span>Stabilizers</span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* Front & Back Anatomy SVGs */}
        <div className="lg:col-span-7 grid grid-cols-2 gap-3 bg-slate-50/90 dark:bg-slate-950/70 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-3 sm:p-4">
          <div className="flex flex-col items-center">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Front Anatomy
            </span>
            <svg viewBox="0 0 220 420" className="w-full max-w-[165px] h-auto">
              <circle cx="110" cy="34" r="20" className="fill-slate-200 dark:fill-slate-800 stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.5" />
              <rect x="102" y="53" width="16" height="16" rx="4" {...regionProps('neck_flexors', 'Neck Flexors')} />
              <polygon points="94,58 102,56 102,69 90,71" {...regionProps('neck_lateral', 'Lateral Neck')} />
              <polygon points="126,58 118,56 118,69 130,71" {...regionProps('neck_lateral', 'Lateral Neck')} />
              <path d="M80,78 L108,78 L108,92 L76,90 Z" {...regionProps('upper_chest', 'Upper Chest')} />
              <path d="M140,78 L112,78 L112,92 L144,90 Z" {...regionProps('upper_chest', 'Upper Chest')} />
              <path d="M74,91 L107,93 L107,112 L76,109 Z" {...regionProps('mid_chest', 'Middle Chest')} />
              <path d="M146,91 L113,93 L113,112 L144,109 Z" {...regionProps('mid_chest', 'Middle Chest')} />
              <rect x="106" y="88" width="8" height="28" rx="3" {...regionProps('inner_chest', 'Inner Chest')} />
              <path d="M77,110 L106,113 L106,123 L82,120 Z" {...regionProps('lower_chest', 'Lower Chest')} />
              <path d="M143,110 L114,113 L114,123 L138,120 Z" {...regionProps('lower_chest', 'Lower Chest')} />
              <ellipse cx="66" cy="86" rx="11" ry="13" {...regionProps('front_delts', 'Front Delts')} />
              <ellipse cx="154" cy="86" rx="11" ry="13" {...regionProps('front_delts', 'Front Delts')} />
              <path d="M55,84 Q49,95 56,105 L63,98 Z" {...regionProps('side_delts', 'Side Delts')} />
              <path d="M165,84 Q171,95 164,105 L157,98 Z" {...regionProps('side_delts', 'Side Delts')} />
              <ellipse cx="58" cy="126" rx="9" ry="20" {...regionProps('biceps', 'Biceps')} />
              <ellipse cx="162" cy="126" rx="9" ry="20" {...regionProps('biceps', 'Biceps')} />
              <path d="M48,148 L64,148 L58,194 L43,194 Z" {...regionProps('forearms', 'Forearms')} />
              <path d="M156,148 L172,148 L177,194 L162,194 Z" {...regionProps('forearms', 'Forearms')} />
              <rect x="96" y="126" width="28" height="28" rx="5" {...regionProps('upper_abs', 'Upper Abs')} />
              <path d="M97,156 L123,156 L118,192 L102,192 Z" {...regionProps('lower_abs', 'Lower Abs')} />
              <path d="M80,126 L94,128 L94,182 L82,176 Z" {...regionProps('obliques', 'Obliques')} />
              <path d="M140,126 L126,128 L126,182 L138,176 Z" {...regionProps('obliques', 'Obliques')} />
              <path d="M76,186 L85,190 L82,226 L70,218 Z" {...regionProps('abductors', 'Hip Abductors')} />
              <path d="M144,186 L135,190 L138,226 L150,218 Z" {...regionProps('abductors', 'Hip Abductors')} />
              <path d="M76,204 L102,204 L100,292 L76,290 Z" {...regionProps('quadriceps', 'Quadriceps')} />
              <path d="M118,204 L144,204 L144,290 L120,292 Z" {...regionProps('quadriceps', 'Quadriceps')} />
              <path d="M103,204 L109,204 L107,264 L100,264 Z" {...regionProps('adductors', 'Adductors')} />
              <path d="M111,204 L117,204 L120,264 L113,264 Z" {...regionProps('adductors', 'Adductors')} />
              <path d="M78,302 L100,302 L95,382 L80,382 Z" {...regionProps('calves', 'Calves')} />
              <path d="M120,302 L142,302 L140,382 L125,382 Z" {...regionProps('calves', 'Calves')} />
            </svg>
          </div>

          <div className="flex flex-col items-center">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Back Anatomy
            </span>
            <svg viewBox="0 0 220 420" className="w-full max-w-[165px] h-auto">
              <circle cx="110" cy="34" r="20" className="fill-slate-200 dark:fill-slate-800 stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.5" />
              <rect x="102" y="53" width="16" height="16" rx="4" {...regionProps('neck_extensors', 'Neck Extensors')} />
              <polygon points="82,76 110,67 138,76 122,108 98,108" {...regionProps('trapezius', 'Trapezius')} />
              <ellipse cx="66" cy="88" rx="11" ry="13" {...regionProps('rear_delts', 'Rear Delts')} />
              <ellipse cx="154" cy="88" rx="11" ry="13" {...regionProps('rear_delts', 'Rear Delts')} />
              <ellipse cx="80" cy="96" rx="8" ry="10" {...regionProps('rotator_cuff', 'Rotator Cuff')} />
              <ellipse cx="140" cy="96" rx="8" ry="10" {...regionProps('rotator_cuff', 'Rotator Cuff')} />
              <rect x="90" y="96" width="40" height="24" rx="4" {...regionProps('upper_back', 'Upper Back')} />
              <rect x="92" y="122" width="36" height="24" rx="4" {...regionProps('mid_back', 'Middle Back')} />
              <path d="M72,106 L90,108 L92,158 L76,148 Z" {...regionProps('lats', 'Lats')} />
              <path d="M148,106 L130,108 L128,158 L144,148 Z" {...regionProps('lats', 'Lats')} />
              <path d="M88,150 L105,150 L105,186 L86,184 Z" {...regionProps('lower_back', 'Lower Back')} />
              <path d="M115,150 L132,150 L134,184 L115,186 Z" {...regionProps('lower_back', 'Lower Back')} />
              <rect x="106" y="128" width="8" height="58" rx="3" {...regionProps('spinal_erectors', 'Spinal Erectors')} />
              <ellipse cx="58" cy="126" rx="9" ry="20" {...regionProps('triceps', 'Triceps')} />
              <ellipse cx="162" cy="126" rx="9" ry="20" {...regionProps('triceps', 'Triceps')} />
              <path d="M48,148 L64,148 L58,194 L43,194 Z" {...regionProps('forearms', 'Forearms')} />
              <path d="M156,148 L172,148 L177,194 L162,194 Z" {...regionProps('forearms', 'Forearms')} />
              <path d="M77,190 L109,190 L108,236 L75,228 Z" {...regionProps('glutes', 'Glutes')} />
              <path d="M111,190 L143,190 L145,228 L112,236 Z" {...regionProps('glutes', 'Glutes')} />
              <path d="M76,236 L106,238 L103,298 L77,298 Z" {...regionProps('hamstrings', 'Hamstrings')} />
              <path d="M114,238 L144,236 L143,298 L117,298 Z" {...regionProps('hamstrings', 'Hamstrings')} />
              <ellipse cx="89" cy="336" rx="12" ry="30" {...regionProps('calves', 'Calves')} />
              <ellipse cx="131" cy="336" rx="12" ry="30" {...regionProps('calves', 'Calves')} />
            </svg>
          </div>
        </div>

        {/* Muscle Roles Breakdown List */}
        <div className="lg:col-span-5 space-y-4">
          <div className="space-y-1.5">
            <h3 className="text-xs font-bold text-[#1769FF]">Primary Target Muscles</h3>
            <div className="flex flex-wrap gap-1.5">
              {primaryIds.map((mId) => {
                const def = getMuscleDefinition(mId);
                return (
                  <button
                    key={mId}
                    type="button"
                    onClick={() => onInspectMuscle?.(mId)}
                    className="min-h-[36px] px-3 rounded-xl bg-[#1769FF]/10 border border-[#1769FF]/30 text-xs font-semibold text-[#1769FF] flex items-center gap-1 hover:bg-[#1769FF]/20 transition"
                  >
                    <span>{def?.name.split(' (')[0] || mId}</span>
                    {onInspectMuscle && <ArrowUpRight className="w-3.5 h-3.5" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <h3 className="text-xs font-bold text-[#16A34A]">Secondary Synergist Muscles</h3>
            {secondaryIds.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Single-joint isolation focus with minimal synergist assistance.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {secondaryIds.map((mId) => {
                  const def = getMuscleDefinition(mId);
                  return (
                    <button
                      key={mId}
                      type="button"
                      onClick={() => onInspectMuscle?.(mId)}
                      className="min-h-[36px] px-3 rounded-xl bg-emerald-500/10 border border-[#16A34A]/30 text-xs font-semibold text-[#16A34A] flex items-center gap-1 hover:bg-emerald-500/20 transition"
                    >
                      <span>{def?.name.split(' (')[0] || mId}</span>
                      {onInspectMuscle && <ArrowUpRight className="w-3.5 h-3.5" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <h3 className="text-xs font-bold text-amber-600 dark:text-amber-400">
              Stabilizing Muscles
            </h3>
            {stabilizerIds.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Machine path provides external torso stabilization.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {stabilizerIds.map((mId) => {
                  const def = getMuscleDefinition(mId);
                  return (
                    <button
                      key={mId}
                      type="button"
                      onClick={() => onInspectMuscle?.(mId)}
                      className="min-h-[36px] px-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs font-semibold text-amber-700 dark:text-amber-300 flex items-center gap-1 hover:bg-amber-500/20 transition"
                    >
                      <span>{def?.name.split(' (')[0] || mId}</span>
                      {onInspectMuscle && <ArrowUpRight className="w-3.5 h-3.5" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
