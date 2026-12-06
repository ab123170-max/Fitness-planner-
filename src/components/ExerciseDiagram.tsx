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
            <line
              x1="28"
              y1="122"
              x2="212"
              y2="122"
              className="stroke-slate-300 dark:stroke-slate-700"
              strokeWidth="2"
            />
            <g className="animate-[pulse_2.6s_ease-in-out_infinite]">
              <circle cx="176" cy="76" r="10" fill="currentColor" />
              <line
                x1="168"
                y1="84"
                x2="72"
                y2="108"
                stroke="currentColor"
                strokeWidth="8"
                strokeLinecap="round"
              />
              <line
                x1="72"
                y1="108"
                x2="40"
                y2="120"
                stroke="currentColor"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <line
                x1="154"
                y1="88"
                x2="154"
                y2="120"
                stroke="#1769FF"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <ellipse cx="145" cy="90" rx="14" ry="7" fill="#1769FF" opacity="0.35" />
            </g>
            <path
              d="M150 56v14m0 0l-5-5m5 5l5-5"
              stroke="#1769FF"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </g>
        );
      case 'fly':
        return (
          <g>
            <line
              x1="36"
              y1="126"
              x2="204"
              y2="126"
              className="stroke-slate-300 dark:stroke-slate-700"
              strokeWidth="2"
            />
            <rect
              x="76"
              y="104"
              width="88"
              height="10"
              rx="4"
              className="fill-slate-400 dark:fill-slate-600"
            />
            <circle cx="120" cy="48" r="10" fill="currentColor" />
            <line
              x1="120"
              y1="58"
              x2="120"
              y2="104"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <ellipse cx="120" cy="70" rx="16" ry="9" fill="#1769FF" opacity="0.32" />
            <path
              d="M108 66 C82 64, 62 76, 56 88"
              fill="none"
              stroke="#1769FF"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M132 66 C158 64, 178 76, 184 88"
              fill="none"
              stroke="#1769FF"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M66 54 Q120 34 174 54"
              fill="none"
              stroke="#1769FF"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
          </g>
        );
      case 'pullup':
      case 'chinup':
        return (
          <g>
            <line
              x1="40"
              y1="26"
              x2="200"
              y2="26"
              stroke="#101828"
              className="dark:stroke-slate-400"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle cx="120" cy="54" r="10" fill="currentColor" />
            <line
              x1="94"
              y1="26"
              x2="104"
              y2="68"
              stroke="#1769FF"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <line
              x1="146"
              y1="26"
              x2="136"
              y2="68"
              stroke="#1769FF"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <rect x="106" y="65" width="28" height="36" rx="8" fill="#1769FF" opacity="0.28" />
            <line
              x1="120"
              y1="64"
              x2="120"
              y2="104"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <line
              x1="112"
              y1="104"
              x2="112"
              y2="136"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <line
              x1="128"
              y1="104"
              x2="128"
              y2="136"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <path
              d="M174 72V50m0 0l-5 6m5-6l5 6"
              stroke="#1769FF"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        );
      case 'dip':
        return (
          <g>
            <line
              x1="56"
              y1="84"
              x2="96"
              y2="84"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <line
              x1="144"
              y1="84"
              x2="184"
              y2="84"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle cx="120" cy="40" r="10" fill="currentColor" />
            <line
              x1="120"
              y1="50"
              x2="120"
              y2="94"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <polyline
              points="106,58 84,72 84,84"
              fill="none"
              stroke="#1769FF"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              points="134,58 156,72 156,84"
              fill="none"
              stroke="#1769FF"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <line
              x1="120"
              y1="94"
              x2="116"
              y2="132"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </g>
        );
      case 'row':
        return (
          <g>
            <line
              x1="36"
              y1="128"
              x2="204"
              y2="128"
              className="stroke-slate-300 dark:stroke-slate-700"
              strokeWidth="2"
            />
            <circle cx="152" cy="54" r="9" fill="currentColor" />
            <line
              x1="144"
              y1="62"
              x2="94"
              y2="86"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <ellipse cx="118" cy="70" rx="16" ry="8" fill="#1769FF" opacity="0.32" />
            <line
              x1="94"
              y1="86"
              x2="86"
              y2="126"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <line
              x1="102"
              y1="86"
              x2="114"
              y2="126"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <polyline
              points="136,68 122,92 140,104"
              fill="none"
              stroke="#1769FF"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="130" y="102" width="22" height="8" rx="3" fill="#1769FF" />
            <path
              d="M168 102V82m0 0l-4 5m4-5l4 5"
              stroke="#1769FF"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        );
      case 'squat':
      case 'lunge':
      case 'deadlift':
        return (
          <g>
            <line
              x1="36"
              y1="128"
              x2="204"
              y2="128"
              className="stroke-slate-300 dark:stroke-slate-700"
              strokeWidth="2"
            />
            <circle cx="126" cy="44" r="10" fill="currentColor" />
            <line
              x1="124"
              y1="54"
              x2="104"
              y2="88"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <polyline
              points="104,88 142,92 132,126"
              fill="none"
              stroke="#1769FF"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              points="104,88 86,108 76,126"
              fill="none"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <line
              x1="122"
              y1="62"
              x2="146"
              y2="74"
              stroke="currentColor"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M170 62v22m0 0l-5-6m5 6l5-6"
              stroke="#1769FF"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        );
      case 'hip_thrust':
        return (
          <g>
            <line
              x1="28"
              y1="124"
              x2="212"
              y2="124"
              className="stroke-slate-300 dark:stroke-slate-700"
              strokeWidth="2"
            />
            <rect
              x="44"
              y="88"
              width="34"
              height="36"
              rx="6"
              className="fill-slate-300 dark:fill-slate-700"
            />
            <circle cx="62" cy="70" r="9" fill="currentColor" />
            <line
              x1="72"
              y1="82"
              x2="132"
              y2="80"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <ellipse cx="122" cy="82" rx="14" ry="10" fill="#1769FF" opacity="0.35" />
            <polyline
              points="132,80 162,84 166,122"
              fill="none"
              stroke="#1769FF"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M126 66V50m0 0l-5 5m5-5l5 5"
              stroke="#1769FF"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        );
      case 'calf':
        return (
          <g>
            <line
              x1="44"
              y1="130"
              x2="196"
              y2="130"
              className="stroke-slate-300 dark:stroke-slate-700"
              strokeWidth="2"
            />
            <rect
              x="92"
              y="120"
              width="56"
              height="10"
              rx="3"
              className="fill-slate-400 dark:fill-slate-600"
            />
            <circle cx="120" cy="34" r="9" fill="currentColor" />
            <line
              x1="120"
              y1="44"
              x2="120"
              y2="82"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <line
              x1="114"
              y1="82"
              x2="112"
              y2="120"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <line
              x1="126"
              y1="82"
              x2="128"
              y2="120"
              stroke="#1769FF"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <ellipse cx="128" cy="102" rx="7" ry="11" fill="#1769FF" opacity="0.38" />
            <path
              d="M158 106V84m0 0l-4 5m4-5l4 5"
              stroke="#1769FF"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        );
      case 'plank':
      case 'mountain_climber':
        return (
          <g>
            <line
              x1="28"
              y1="118"
              x2="212"
              y2="118"
              className="stroke-slate-300 dark:stroke-slate-700"
              strokeWidth="2"
            />
            <circle cx="182" cy="82" r="9" fill="currentColor" />
            <line
              x1="174"
              y1="90"
              x2="64"
              y2="102"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <rect x="102" y="88" width="46" height="12" rx="6" fill="#1769FF" opacity="0.4" />
            <polyline
              points="164,92 164,116 180,116"
              fill="none"
              stroke="#1769FF"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <line
              x1="64"
              y1="102"
              x2="48"
              y2="116"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </g>
        );
      case 'leg_raise':
      case 'core_twist':
        return (
          <g>
            <line
              x1="28"
              y1="120"
              x2="212"
              y2="120"
              className="stroke-slate-300 dark:stroke-slate-700"
              strokeWidth="2"
            />
            <circle cx="62" cy="108" r="9" fill="currentColor" />
            <line
              x1="72"
              y1="112"
              x2="132"
              y2="112"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <line
              x1="132"
              y1="112"
              x2="156"
              y2="54"
              stroke="#1769FF"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d="M174 88c6-12 6-24-4-34"
              stroke="#1769FF"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        );
      case 'neck':
        return (
          <g>
            <circle cx="120" cy="46" r="14" fill="currentColor" />
            <rect
              x="112"
              y="60"
              width="16"
              height="22"
              rx="6"
              fill="#1769FF"
              opacity="0.45"
            />
            <line
              x1="120"
              y1="62"
              x2="120"
              y2="118"
              stroke="currentColor"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <line
              x1="88"
              y1="88"
              x2="152"
              y2="88"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <polyline
              points="146,88 158,64 136,48"
              fill="none"
              stroke="#1769FF"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M84 46h16m40 0h16"
              stroke="#1769FF"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
        );
      case 'walking':
      case 'running':
      case 'burpee':
      case 'jump_rope':
      case 'stair':
        return (
          <g>
            <line
              x1="32"
              y1="126"
              x2="208"
              y2="126"
              className="stroke-slate-300 dark:stroke-slate-700"
              strokeWidth="2"
            />
            {diagramType === 'stair' && (
              <polyline
                points="142,126 142,110 166,110 166,94 190,94"
                fill="none"
                stroke="#1769FF"
                strokeWidth="3"
                opacity="0.6"
              />
            )}
            <circle cx="132" cy="36" r="10" fill="currentColor" />
            <line
              x1="130"
              y1="46"
              x2="116"
              y2="86"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <polyline
              points="116,86 146,98 160,124"
              fill="none"
              stroke="#1769FF"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              points="116,86 92,102 74,124"
              fill="none"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              points="126,56 150,68 164,54"
              fill="none"
              stroke="currentColor"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        );
      case 'cycling':
        return (
          <g>
            <circle cx="72" cy="108" r="22" fill="none" stroke="currentColor" strokeWidth="4" />
            <circle cx="168" cy="108" r="22" fill="none" stroke="currentColor" strokeWidth="4" />
            <polyline
              points="72,108 112,78 152,78 168,108"
              fill="none"
              stroke="#1769FF"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="122" cy="40" r="9" fill="currentColor" />
            <line
              x1="120"
              y1="48"
              x2="108"
              y2="78"
              stroke="currentColor"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <line
              x1="120"
              y1="56"
              x2="148"
              y2="74"
              stroke="currentColor"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
        );
      case 'rowing':
        return (
          <g>
            <line
              x1="30"
              y1="122"
              x2="210"
              y2="122"
              className="stroke-slate-300 dark:stroke-slate-700"
              strokeWidth="3"
            />
            <circle cx="96" cy="56" r="9" fill="currentColor" />
            <line
              x1="98"
              y1="66"
              x2="112"
              y2="102"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <polyline
              points="112,102 148,96 176,118"
              fill="none"
              stroke="#1769FF"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <line
              x1="104"
              y1="74"
              x2="152"
              y2="78"
              stroke="#1769FF"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M66 78h22"
              stroke="#1769FF"
              strokeWidth="2.5"
              strokeDasharray="3 3"
            />
          </g>
        );
      case 'boxing':
        return (
          <g>
            <line
              x1="36"
              y1="130"
              x2="204"
              y2="130"
              className="stroke-slate-300 dark:stroke-slate-700"
              strokeWidth="2"
            />
            <circle cx="112" cy="38" r="10" fill="currentColor" />
            <line
              x1="112"
              y1="48"
              x2="108"
              y2="88"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <polyline
              points="108,88 134,106 142,128"
              fill="none"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <polyline
              points="108,88 86,108 78,128"
              fill="none"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <line
              x1="116"
              y1="56"
              x2="168"
              y2="52"
              stroke="#1769FF"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <circle cx="172" cy="52" r="7" fill="#1769FF" />
          </g>
        );
      case 'swim':
        return (
          <g>
            <path
              d="M24 102 Q54 94 84 102 T144 102 T204 102"
              fill="none"
              stroke="#1769FF"
              strokeWidth="3"
              opacity="0.65"
            />
            <circle cx="164" cy="74" r="9" fill="currentColor" />
            <line
              x1="154"
              y1="80"
              x2="82"
              y2="86"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <path
              d="M138 78 Q154 46 184 62"
              fill="none"
              stroke="#1769FF"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <line
              x1="82"
              y1="86"
              x2="46"
              y2="78"
              stroke="currentColor"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <line
              x1="82"
              y1="88"
              x2="48"
              y2="96"
              stroke="#1769FF"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
        );
      case 'shoulder_press':
      case 'shrug':
      case 'curl':
      case 'tricep_ext':
      case 'forearm':
        return (
          <g>
            <line
              x1="48"
              y1="130"
              x2="192"
              y2="130"
              className="stroke-slate-300 dark:stroke-slate-700"
              strokeWidth="2"
            />
            <circle cx="120" cy="44" r="10" fill="currentColor" />
            <line
              x1="120"
              y1="54"
              x2="120"
              y2="94"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <line
              x1="112"
              y1="94"
              x2="108"
              y2="128"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <line
              x1="128"
              y1="94"
              x2="132"
              y2="128"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {diagramType === 'shrug' || diagramType === 'forearm' ? (
              <>
                <line
                  x1="104"
                  y1="60"
                  x2="94"
                  y2="96"
                  stroke="#1769FF"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <line
                  x1="136"
                  y1="60"
                  x2="146"
                  y2="96"
                  stroke="#1769FF"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <rect x="84" y="96" width="20" height="8" rx="3" fill="#1769FF" />
                <rect x="136" y="96" width="20" height="8" rx="3" fill="#1769FF" />
              </>
            ) : (
              <>
                <polyline
                  points="104,60 88,42 88,24"
                  fill="none"
                  stroke="#1769FF"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <polyline
                  points="136,60 152,42 152,24"
                  fill="none"
                  stroke="#1769FF"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <rect x="78" y="18" width="20" height="8" rx="3" fill="#1769FF" />
                <rect x="142" y="18" width="20" height="8" rx="3" fill="#1769FF" />
              </>
            )}
          </g>
        );
      default:
        // Flexibility / Mobility flow (stretch_full, stretch_hip, stretch_shoulder, stretch_back, stretch_chest, stretch_hamstring, stretch_quad, stretch_ankle)
        return (
          <g>
            <line
              x1="28"
              y1="120"
              x2="212"
              y2="120"
              className="stroke-slate-300 dark:stroke-slate-700"
              strokeWidth="2"
            />
            <circle cx="96" cy="58" r="9" fill="currentColor" />
            <path
              d="M100 66 Q114 90 132 114"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <polyline
              points="132,114 176,114 184,114"
              fill="none"
              stroke="#1769FF"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <polyline
              points="132,114 106,96 86,114"
              fill="none"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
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
