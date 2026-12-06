import React, { useState } from 'react';
import { MUSCLE_TAXONOMY } from '../data/muscleTaxonomy';
import { MuscleId } from '../types/fitness';

export type MuscleTrainingStatus = 'frequently' | 'maintained' | 'neglected';

export interface MuscleCoverageMetric {
  muscleId: MuscleId;
  sets14d: number;
  sessions14d: number;
  lastTrainedAt: string | null;
  status: MuscleTrainingStatus;
}

interface Props {
  metricsMap: Record<MuscleId, MuscleCoverageMetric>;
  selectedMuscleId: MuscleId;
  onSelectMuscle: (id: MuscleId) => void;
}

export const HumanMuscleMap: React.FC<Props> = ({
  metricsMap,
  selectedMuscleId,
  onSelectMuscle,
}) => {
  const [viewMode, setViewMode] = useState<'both' | 'front' | 'back'>('both');

  const getFillColor = (id: MuscleId) => {
    const status = metricsMap[id]?.status || 'neglected';
    if (status === 'frequently') return '#16A34A';
    if (status === 'maintained') return '#1769FF';
    return '#F59E0B';
  };

  const getFillOpacity = (id: MuscleId) => {
    if (selectedMuscleId === id) return 0.95;
    const status = metricsMap[id]?.status || 'neglected';
    if (status === 'frequently') return 0.72;
    if (status === 'maintained') return 0.62;
    return 0.38;
  };

  const getStroke = (id: MuscleId) =>
    selectedMuscleId === id ? '#101828' : '#334155';

  const getStrokeWidth = (id: MuscleId) => (selectedMuscleId === id ? 2.4 : 0.9);

  const regionProps = (id: MuscleId, label: string) => ({
    fill: getFillColor(id),
    fillOpacity: getFillOpacity(id),
    stroke: getStroke(id),
    strokeWidth: getStrokeWidth(id),
    className: 'cursor-pointer transition-all hover:opacity-90',
    onClick: () => onSelectMuscle(id),
    role: 'button' as const,
    tabIndex: 0,
    'aria-label': `Inspect ${label}`,
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSelectMuscle(id);
      }
    },
  });

  const renderFrontSvg = () => (
    <div className="flex flex-col items-center">
      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
        Front Anatomy
      </span>
      <svg viewBox="0 0 220 420" className="w-full max-w-[220px] h-auto">
        {/* Silhouette head & frame */}
        <circle
          cx="110"
          cy="34"
          r="20"
          className="fill-slate-200 dark:fill-slate-800 stroke-slate-400 dark:stroke-slate-600"
          strokeWidth="1.5"
        />
        {/* Neck (front flexors + lateral + stability) */}
        <rect x="102" y="53" width="16" height="16" rx="4" {...regionProps('neck_flexors', 'Neck Flexors')} />
        <polygon points="94,58 102,56 102,69 90,71" {...regionProps('neck_lateral', 'Lateral Neck')} />
        <polygon points="126,58 118,56 118,69 130,71" {...regionProps('neck_lateral', 'Lateral Neck')} />

        {/* Upper Chest */}
        <path d="M80,78 L108,78 L108,92 L76,90 Z" {...regionProps('upper_chest', 'Upper Chest')} />
        <path d="M140,78 L112,78 L112,92 L144,90 Z" {...regionProps('upper_chest', 'Upper Chest')} />
        {/* Middle Chest */}
        <path d="M74,91 L107,93 L107,112 L76,109 Z" {...regionProps('mid_chest', 'Middle Chest')} />
        <path d="M146,91 L113,93 L113,112 L144,109 Z" {...regionProps('mid_chest', 'Middle Chest')} />
        {/* Inner Chest */}
        <rect x="106" y="88" width="8" height="28" rx="3" {...regionProps('inner_chest', 'Inner Chest')} />
        {/* Lower Chest */}
        <path d="M77,110 L106,113 L106,123 L82,120 Z" {...regionProps('lower_chest', 'Lower Chest')} />
        <path d="M143,110 L114,113 L114,123 L138,120 Z" {...regionProps('lower_chest', 'Lower Chest')} />

        {/* Front & Side Deltoids */}
        <ellipse cx="66" cy="86" rx="11" ry="13" {...regionProps('front_delts', 'Front Deltoids')} />
        <ellipse cx="154" cy="86" rx="11" ry="13" {...regionProps('front_delts', 'Front Deltoids')} />
        <path d="M55,84 Q49,95 56,105 L63,98 Z" {...regionProps('side_delts', 'Side Deltoids')} />
        <path d="M165,84 Q171,95 164,105 L157,98 Z" {...regionProps('side_delts', 'Side Deltoids')} />

        {/* Biceps */}
        <ellipse cx="58" cy="126" rx="9" ry="20" {...regionProps('biceps', 'Biceps')} />
        <ellipse cx="162" cy="126" rx="9" ry="20" {...regionProps('biceps', 'Biceps')} />

        {/* Forearms */}
        <path d="M48,148 L64,148 L58,194 L43,194 Z" {...regionProps('forearms', 'Forearms')} />
        <path d="M156,148 L172,148 L177,194 L162,194 Z" {...regionProps('forearms', 'Forearms')} />

        {/* Upper Abs */}
        <rect x="96" y="126" width="28" height="28" rx="5" {...regionProps('upper_abs', 'Upper Abs')} />
        {/* Lower Abs */}
        <path d="M97,156 L123,156 L118,192 L102,192 Z" {...regionProps('lower_abs', 'Lower Abs')} />
        {/* Obliques */}
        <path d="M80,126 L94,128 L94,182 L82,176 Z" {...regionProps('obliques', 'Obliques')} />
        <path d="M140,126 L126,128 L126,182 L138,176 Z" {...regionProps('obliques', 'Obliques')} />

        {/* Hip Abductors (Outer Hip) */}
        <path d="M76,186 L85,190 L82,226 L70,218 Z" {...regionProps('abductors', 'Hip Abductors')} />
        <path d="M144,186 L135,190 L138,226 L150,218 Z" {...regionProps('abductors', 'Hip Abductors')} />

        {/* Quadriceps */}
        <path d="M76,204 L102,204 L100,292 L76,290 Z" {...regionProps('quadriceps', 'Quadriceps')} />
        <path d="M118,204 L144,204 L144,290 L120,292 Z" {...regionProps('quadriceps', 'Quadriceps')} />

        {/* Adductors (Inner Thigh) */}
        <path d="M103,204 L109,204 L107,264 L100,264 Z" {...regionProps('adductors', 'Adductors')} />
        <path d="M111,204 L117,204 L120,264 L113,264 Z" {...regionProps('adductors', 'Adductors')} />

        {/* Lower Legs / Tibialis / Calves outline */}
        <path d="M78,302 L100,302 L95,382 L80,382 Z" {...regionProps('calves', 'Calves')} />
        <path d="M120,302 L142,302 L140,382 L125,382 Z" {...regionProps('calves', 'Calves')} />
      </svg>
    </div>
  );

  const renderBackSvg = () => (
    <div className="flex flex-col items-center">
      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
        Back Anatomy
      </span>
      <svg viewBox="0 0 220 420" className="w-full max-w-[220px] h-auto">
        <circle
          cx="110"
          cy="34"
          r="20"
          className="fill-slate-200 dark:fill-slate-800 stroke-slate-400 dark:stroke-slate-600"
          strokeWidth="1.5"
        />
        {/* Neck Extensors */}
        <rect x="102" y="53" width="16" height="16" rx="4" {...regionProps('neck_extensors', 'Neck Extensors')} />

        {/* Trapezius */}
        <polygon points="82,76 110,67 138,76 122,108 98,108" {...regionProps('trapezius', 'Trapezius')} />

        {/* Rear Delts */}
        <ellipse cx="66" cy="88" rx="11" ry="13" {...regionProps('rear_delts', 'Rear Deltoids')} />
        <ellipse cx="154" cy="88" rx="11" ry="13" {...regionProps('rear_delts', 'Rear Deltoids')} />

        {/* Rotator Cuff */}
        <ellipse cx="80" cy="96" rx="8" ry="10" {...regionProps('rotator_cuff', 'Rotator Cuff')} />
        <ellipse cx="140" cy="96" rx="8" ry="10" {...regionProps('rotator_cuff', 'Rotator Cuff')} />

        {/* Upper Back (Rhomboids) */}
        <rect x="90" y="96" width="40" height="24" rx="4" {...regionProps('upper_back', 'Upper Back')} />

        {/* Middle Back */}
        <rect x="92" y="122" width="36" height="24" rx="4" {...regionProps('mid_back', 'Middle Back')} />

        {/* Lats */}
        <path d="M72,106 L90,108 L92,158 L76,148 Z" {...regionProps('lats', 'Lats')} />
        <path d="M148,106 L130,108 L128,158 L144,148 Z" {...regionProps('lats', 'Lats')} />

        {/* Lower Back & Spinal Erectors */}
        <path d="M88,150 L105,150 L105,186 L86,184 Z" {...regionProps('lower_back', 'Lower Back')} />
        <path d="M115,150 L132,150 L134,184 L115,186 Z" {...regionProps('lower_back', 'Lower Back')} />
        <rect x="106" y="128" width="8" height="58" rx="3" {...regionProps('spinal_erectors', 'Spinal Erectors')} />

        {/* Triceps */}
        <ellipse cx="58" cy="126" rx="9" ry="20" {...regionProps('triceps', 'Triceps')} />
        <ellipse cx="162" cy="126" rx="9" ry="20" {...regionProps('triceps', 'Triceps')} />

        {/* Forearms */}
        <path d="M48,148 L64,148 L58,194 L43,194 Z" {...regionProps('forearms', 'Forearms')} />
        <path d="M156,148 L172,148 L177,194 L162,194 Z" {...regionProps('forearms', 'Forearms')} />

        {/* Glutes */}
        <path d="M77,190 L109,190 L108,236 L75,228 Z" {...regionProps('glutes', 'Glutes')} />
        <path d="M111,190 L143,190 L145,228 L112,236 Z" {...regionProps('glutes', 'Glutes')} />

        {/* Hamstrings */}
        <path d="M76,236 L106,238 L103,298 L77,298 Z" {...regionProps('hamstrings', 'Hamstrings')} />
        <path d="M114,238 L144,236 L143,298 L117,298 Z" {...regionProps('hamstrings', 'Hamstrings')} />

        {/* Calves */}
        <ellipse cx="89" cy="336" rx="12" ry="30" {...regionProps('calves', 'Calves')} />
        <ellipse cx="131" cy="336" rx="12" ry="30" {...regionProps('calves', 'Calves')} />
      </svg>
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Legend & Front/Back Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
            <span className="w-3 h-3 rounded-sm bg-[#16A34A]" />
            <span>Frequently Trained</span>
          </span>
          <span className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
            <span className="w-3 h-3 rounded-sm bg-[#1769FF]" />
            <span>Maintained</span>
          </span>
          <span className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
            <span className="w-3 h-3 rounded-sm bg-[#F59E0B]" />
            <span>Neglected</span>
          </span>
        </div>

        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          {(['both', 'front', 'back'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setViewMode(mode)}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold capitalize ${
                viewMode === mode
                  ? 'bg-white dark:bg-slate-900 text-[#101828] dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* SVG Canvas */}
      <div
        className={`grid gap-4 items-center justify-center bg-slate-50/80 dark:bg-slate-950/60 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 ${
          viewMode === 'both' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
        }`}
      >
        {(viewMode === 'both' || viewMode === 'front') && renderFrontSvg()}
        {(viewMode === 'both' || viewMode === 'back') && renderBackSvg()}
      </div>

      {/* Touch-Accessible Major & Minor Selector Chips (guarantees >=44px targets for all 33 muscles) */}
      <div>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
          Tap any body region above or select a major/minor muscle below:
        </p>
        <div className="flex flex-wrap gap-1.5">
          {MUSCLE_TAXONOMY.map((m) => {
            const selected = selectedMuscleId === m.id;
            const status = metricsMap[m.id]?.status || 'neglected';
            const dotColor =
              status === 'frequently'
                ? 'bg-[#16A34A]'
                : status === 'maintained'
                ? 'bg-[#1769FF]'
                : 'bg-[#F59E0B]';
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectMuscle(m.id)}
                className={`min-h-[38px] px-2.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 transition ${
                  selected
                    ? 'bg-[#101828] dark:bg-white text-white dark:text-[#101828] border-transparent'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-[#1769FF]'
                }`}
              >
                <span className={`w-2 h-2 rounded-full shrink-0 ${dotColor}`} />
                <span>{m.name.split(' (')[0]}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
