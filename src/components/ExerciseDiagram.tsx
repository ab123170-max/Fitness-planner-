import React from 'react';
import { Exercise } from '../types/fitness';

interface Props {
  diagramType: Exercise['diagramType'];
  compact?: boolean;
}

export const ExerciseDiagram: React.FC<Props> = ({ diagramType, compact = false }) => {
  const renderPose = () => {
    switch (diagramType) {
      case 'pushup':
      case 'chest_press':
        return (
          <g>
            <line x1="28" y1="122" x2="212" y2="122" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="2" />
            <g className="animate-[pulse_2.6s_ease-in-out_infinite]">
              <circle cx="176" cy="76" r="10" fill="currentColor" />
              <line x1="168" y1="84" x2="72" y2="108" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
              <line x1="72" y1="108" x2="40" y2="120" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
              <line x1="154" y1="88" x2="154" y2="120" stroke="#1769FF" strokeWidth="6" strokeLinecap="round" />
              <ellipse cx="145" cy="90" rx="14" ry="7" fill="#1769FF" opacity="0.35" />
            </g>
            <path d="M150 56v14m0 0l-5-5m5 5l5-5" stroke="#1769FF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
        );
      case 'pullup':
      case 'chinup':
        return (
          <g>
            <line x1="40" y1="26" x2="200" y2="26" stroke="#101828" className="dark:stroke-slate-400" strokeWidth="5" strokeLinecap="round" />
            <circle cx="120" cy="54" r="10" fill="currentColor" />
            <line x1="94" y1="26" x2="104" y2="68" stroke="#1769FF" strokeWidth="5" strokeLinecap="round" />
            <line x1="146" y1="26" x2="136" y2="68" stroke="#1769FF" strokeWidth="5" strokeLinecap="round" />
            <rect x="106" y="65" width="28" height="36" rx="8" fill="#1769FF" opacity="0.28" />
            <line x1="120" y1="64" x2="120" y2="104" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
            <line x1="112" y1="104" x2="112" y2="136" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
            <line x1="128" y1="104" x2="128" y2="136" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
            <path d="M174 72V50m0 0l-5 6m5-6l5 6" stroke="#1769FF" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </g>
        );
      case 'dip':
        return (
          <g>
            <line x1="56" y1="84" x2="96" y2="84" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            <line x1="144" y1="84" x2="184" y2="84" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            <circle cx="120" cy="40" r="10" fill="currentColor" />
            <line x1="120" y1="50" x2="120" y2="94" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
            <polyline points="106,58 84,72 84,84" fill="none" stroke="#1769FF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points="134,58 156,72 156,84" fill="none" stroke="#1769FF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="120" y1="94" x2="116" y2="132" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
          </g>
        );
      case 'squat':
      case 'lunge':
      case 'deadlift':
        return (
          <g>
            <line x1="36" y1="128" x2="204" y2="128" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="2" />
            <circle cx="126" cy="44" r="10" fill="currentColor" />
            <line x1="124" y1="54" x2="104" y2="88" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
            <polyline points="104,88 142,92 132,126" fill="none" stroke="#1769FF" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points="104,88 86,108 76,126" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="122" y1="62" x2="146" y2="74" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
            <path d="M170 62v22m0 0l-5-6m5 6l5-6" stroke="#1769FF" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </g>
        );
      case 'plank':
      case 'mountain_climber':
        return (
          <g>
            <line x1="28" y1="118" x2="212" y2="118" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="2" />
            <circle cx="182" cy="82" r="9" fill="currentColor" />
            <line x1="174" y1="90" x2="64" y2="102" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
            <rect x="102" y="88" width="46" height="12" rx="6" fill="#1769FF" opacity="0.4" />
            <polyline points="164,92 164,116 180,116" fill="none" stroke="#1769FF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="64" y1="102" x2="48" y2="116" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
          </g>
        );
      case 'leg_raise':
      case 'core_twist':
        return (
          <g>
            <line x1="28" y1="120" x2="212" y2="120" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="2" />
            <circle cx="62" cy="108" r="9" fill="currentColor" />
            <line x1="72" y1="112" x2="132" y2="112" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
            <line x1="132" y1="112" x2="156" y2="54" stroke="#1769FF" strokeWidth="7" strokeLinecap="round" />
            <path d="M174 88c6-12 6-24-4-34" stroke="#1769FF" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </g>
        );
      case 'walking':
      case 'running':
      case 'burpee':
      case 'jump_rope':
        return (
          <g>
            <line x1="32" y1="126" x2="208" y2="126" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="2" />
            <circle cx="132" cy="36" r="10" fill="currentColor" />
            <line x1="130" y1="46" x2="116" y2="86" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
            <polyline points="116,86 146,98 160,124" fill="none" stroke="#1769FF" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points="116,86 92,102 74,124" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points="126,56 150,68 164,54" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      case 'cycling':
        return (
          <g>
            <circle cx="72" cy="108" r="22" fill="none" stroke="currentColor" strokeWidth="4" />
            <circle cx="168" cy="108" r="22" fill="none" stroke="currentColor" strokeWidth="4" />
            <polyline points="72,108 112,78 152,78 168,108" fill="none" stroke="#1769FF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="122" cy="40" r="9" fill="currentColor" />
            <line x1="120" y1="48" x2="108" y2="78" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
            <line x1="120" y1="56" x2="148" y2="74" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
          </g>
        );
      case 'shoulder_press':
      case 'curl':
      case 'tricep_ext':
      case 'row':
        return (
          <g>
            <line x1="48" y1="130" x2="192" y2="130" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="2" />
            <circle cx="120" cy="44" r="10" fill="currentColor" />
            <line x1="120" y1="54" x2="120" y2="94" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
            <line x1="112" y1="94" x2="108" y2="128" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
            <line x1="128" y1="94" x2="132" y2="128" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
            <polyline points="104,60 88,42 88,24" fill="none" stroke="#1769FF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points="136,60 152,42 152,24" fill="none" stroke="#1769FF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="78" y="18" width="20" height="8" rx="3" fill="#1769FF" />
            <rect x="142" y="18" width="20" height="8" rx="3" fill="#1769FF" />
          </g>
        );
      default:
        // Flexibility / Mobility flow
        return (
          <g>
            <line x1="28" y1="120" x2="212" y2="120" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="2" />
            <circle cx="96" cy="58" r="9" fill="currentColor" />
            <path d="M100 66 Q114 90 132 114" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
            <polyline points="132,114 176,114 184,114" fill="none" stroke="#1769FF" strokeWidth="6" strokeLinecap="round" />
            <polyline points="132,114 106,96 86,114" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="132" cy="96" r="14" fill="#1769FF" opacity="0.2" />
          </g>
        );
    }
  };

  return (
    <div
      className={`relative flex items-center justify-center rounded-2xl bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/70 text-slate-900 dark:text-slate-100 overflow-hidden ${
        compact ? 'h-24 w-28 shrink-0' : 'h-48 w-full'
      }`}
    >
      <svg
        viewBox="0 0 240 150"
        className="w-full h-full max-h-44"
        role="img"
        aria-label={`Movement demonstration diagram for ${diagramType}`}
      >
        {renderPose()}
      </svg>
    </div>
  );
};
