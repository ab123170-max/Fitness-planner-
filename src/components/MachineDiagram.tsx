import React from 'react';
import { MachineDiagramVariant } from '../types/fitness';

interface Props {
  variant: MachineDiagramVariant;
  machineName: string;
  compact?: boolean;
}

export const MachineDiagram: React.FC<Props> = ({
  variant,
  machineName,
  compact = false,
}) => {
  const renderMachineIllustration = () => {
    switch (variant) {
      case 'chest_press_mach':
      case 'shoulder_press_mach':
      case 'pec_deck':
      case 'lateral_raise_mach':
        return (
          <g>
            {/* Floor */}
            <line x1="20" y1="134" x2="220" y2="134" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="2" />
            {/* Main Weight Stack Tower */}
            <rect x="44" y="24" width="32" height="110" rx="4" fill="none" stroke="currentColor" strokeWidth="3" />
            <rect x="49" y="54" width="22" height="44" rx="2" fill="#1769FF" opacity="0.28" stroke="#1769FF" strokeWidth="1.5" />
            <line x1="49" y1="68" x2="71" y2="68" stroke="#1769FF" strokeWidth="2" />
            <line x1="49" y1="80" x2="71" y2="80" stroke="#1769FF" strokeWidth="2" />
            {/* Seat & Backrest */}
            <rect x="116" y="92" width="36" height="9" rx="3" fill="#1769FF" opacity="0.85" />
            <rect x="114" y="48" width="9" height="48" rx="3" fill="#1769FF" opacity="0.85" />
            <line x1="134" y1="101" x2="134" y2="134" stroke="currentColor" strokeWidth="4" />
            {/* Lever Arm & Handles */}
            <polyline
              points="76,40 132,36 164,68 180,68"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="132" cy="36" r="4" fill="#1769FF" />
            {/* Motion Arrow */}
            {variant === 'shoulder_press_mach' ? (
              <path d="M188 76V46m0 0l-5 6m5-6l5 6" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            ) : (
              <path d="M168 54h24m0 0l-6-5m6 5l-6 5" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            )}
          </g>
        );
      case 'cable_crossover':
      case 'cable_pulley':
        return (
          <g>
            <line x1="20" y1="134" x2="220" y2="134" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="2" />
            {/* Dual Cable Towers */}
            <line x1="46" y1="20" x2="46" y2="134" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            <line x1="194" y1="20" x2="194" y2="134" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            <line x1="46" y1="22" x2="194" y2="22" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            {/* Weight Stacks */}
            <rect x="34" y="66" width="12" height="44" rx="2" fill="#1769FF" opacity="0.4" stroke="#1769FF" strokeWidth="1.5" />
            <rect x="194" y="66" width="12" height="44" rx="2" fill="#1769FF" opacity="0.4" stroke="#1769FF" strokeWidth="1.5" />
            {/* Pulleys & Cable Lines */}
            <circle cx="52" cy="48" r="5" fill="#1769FF" />
            <circle cx="188" cy="48" r="5" fill="#1769FF" />
            <line x1="56" y1="48" x2="108" y2="82" stroke="#1769FF" strokeWidth="2" strokeDasharray="4 3" />
            <line x1="184" y1="48" x2="132" y2="82" stroke="#1769FF" strokeWidth="2" strokeDasharray="4 3" />
            <circle cx="108" cy="82" r="4" fill="#16A34A" />
            <circle cx="132" cy="82" r="4" fill="#16A34A" />
          </g>
        );
      case 'smith_bench':
      case 'smith_squat':
        return (
          <g>
            <line x1="20" y1="134" x2="220" y2="134" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="2" />
            {/* Smith Frame Rails */}
            <line x1="68" y1="18" x2="68" y2="134" stroke="currentColor" strokeWidth="4" />
            <line x1="172" y1="18" x2="172" y2="134" stroke="currentColor" strokeWidth="4" />
            <line x1="68" y1="20" x2="172" y2="20" stroke="currentColor" strokeWidth="3" />
            {/* Barbell on Rails */}
            <line x1="48" y1="56" x2="192" y2="56" stroke="#1769FF" strokeWidth="5" strokeLinecap="round" />
            <rect x="42" y="42" width="10" height="28" rx="2" fill="#1769FF" />
            <rect x="188" y="42" width="10" height="28" rx="2" fill="#1769FF" />
            {/* Safety Stop Collars */}
            <rect x="62" y="96" width="12" height="8" rx="2" fill="#F59E0B" />
            <rect x="166" y="96" width="12" height="8" rx="2" fill="#F59E0B" />
            {variant === 'smith_bench' && (
              <rect x="90" y="106" width="60" height="10" rx="3" fill="#1769FF" opacity="0.65" />
            )}
            <path d="M120 66v22m0 0l-5-5m5 5l5-5" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </g>
        );
      case 'lat_pulldown':
      case 'cable_row':
      case 'assisted_pullup':
      case 'triceps_mach':
        return (
          <g>
            <line x1="20" y1="134" x2="220" y2="134" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="2" />
            {/* Stack Tower */}
            <rect x="46" y="20" width="32" height="114" rx="4" fill="none" stroke="currentColor" strokeWidth="3" />
            <rect x="52" y="56" width="20" height="44" rx="2" fill="#1769FF" opacity="0.3" stroke="#1769FF" strokeWidth="1.5" />
            {/* Top Boom / Bar */}
            <line x1="62" y1="22" x2="156" y2="22" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            <circle cx="152" cy="24" r="4" fill="#1769FF" />
            {/* Pulldown Cable & Attachment */}
            <line x1="152" y1="28" x2="152" y2="56" stroke="#1769FF" strokeWidth="2.5" />
            <line x1="128" y1="56" x2="176" y2="56" stroke="#1769FF" strokeWidth="4" strokeLinecap="round" />
            {/* Seat & Thigh Pad */}
            <rect x="132" y="100" width="40" height="9" rx="3" fill="#1769FF" opacity="0.85" />
            <rect x="136" y="82" width="22" height="7" rx="3" fill="#F59E0B" />
            <line x1="152" y1="109" x2="152" y2="134" stroke="currentColor" strokeWidth="4" />
            <path d="M188 54v24m0 0l-5-5m5 5l5-5" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </g>
        );
      case 'leg_press':
      case 'hack_squat':
      case 'calf_mach':
        return (
          <g>
            <line x1="20" y1="134" x2="220" y2="134" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="2" />
            {/* 45-deg Sled Frame */}
            <line x1="56" y1="126" x2="174" y2="34" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
            <line x1="174" y1="34" x2="174" y2="134" stroke="currentColor" strokeWidth="4" />
            {/* Seat Pad */}
            <polyline points="42,90 66,118 96,118" fill="none" stroke="#1769FF" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
            {/* Moving Footplate Carriage */}
            <line x1="146" y1="34" x2="164" y2="62" stroke="#1769FF" strokeWidth="7" strokeLinecap="round" />
            <circle cx="132" cy="54" r="10" fill="none" stroke="#1769FF" strokeWidth="2.5" />
            {/* Safety Stop */}
            <rect x="108" y="86" width="12" height="6" rx="2" fill="#F59E0B" />
            <path d="M114 66l20-16m0 0h-8m8 0v8" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </g>
        );
      case 'leg_ext_mach':
      case 'leg_curl_mach':
      case 'bicep_curl_mach':
      case 'preacher_mach':
      case 'back_ext_mach':
      case 'ab_crunch_mach':
      case 'rotary_torso_mach':
        return (
          <g>
            <line x1="20" y1="134" x2="220" y2="134" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="2" />
            <rect x="40" y="28" width="28" height="106" rx="4" fill="none" stroke="currentColor" strokeWidth="3" />
            <rect x="45" y="60" width="18" height="40" rx="2" fill="#1769FF" opacity="0.3" stroke="#1769FF" strokeWidth="1.5" />
            {/* Seat + Pivot Cam */}
            <rect x="106" y="88" width="44" height="9" rx="3" fill="#1769FF" opacity="0.85" />
            <rect x="102" y="48" width="9" height="44" rx="3" fill="#1769FF" opacity="0.85" />
            <line x1="128" y1="97" x2="128" y2="134" stroke="currentColor" strokeWidth="4" />
            {/* Pivot Dot */}
            <circle cx="150" cy="92" r="6" fill="#F59E0B" />
            <line x1="150" y1="92" x2="180" y2="120" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            <circle cx="180" cy="120" r="6" fill="#1769FF" />
            <path d="M188 108 Q196 86 178 72" fill="none" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );
      case 'hip_thrust_mach':
      case 'glute_kickback_mach':
      case 'abduction_mach':
      case 'roman_chair':
      case 'captains_chair':
        return (
          <g>
            <line x1="20" y1="134" x2="220" y2="134" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="2" />
            {/* Frame Base */}
            <line x1="60" y1="134" x2="60" y2="48" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            <line x1="164" y1="134" x2="164" y2="74" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            <line x1="60" y1="122" x2="164" y2="122" stroke="currentColor" strokeWidth="3" />
            {/* Pads */}
            <rect x="52" y="54" width="22" height="32" rx="4" fill="#1769FF" opacity="0.8" />
            <rect x="108" y="88" width="44" height="10" rx="4" fill="#1769FF" opacity="0.85" />
            <path d="M130 82V62m0 0l-5 5m5-5l5 5" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </g>
        );
      default:
        // grip_trainer
        return (
          <g>
            <line x1="20" y1="134" x2="220" y2="134" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="2" />
            <line x1="76" y1="40" x2="108" y2="120" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
            <line x1="164" y1="40" x2="132" y2="120" stroke="#1769FF" strokeWidth="6" strokeLinecap="round" />
            <circle cx="120" cy="40" r="14" fill="none" stroke="currentColor" strokeWidth="4" />
            <path d="M90 88h18m42 0h-18" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );
    }
  };

  return (
    <div
      className={`relative flex flex-col items-center justify-center rounded-2xl bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/70 text-slate-900 dark:text-slate-100 overflow-hidden ${
        compact ? 'h-24 w-28 shrink-0' : 'h-52 w-full p-3'
      }`}
    >
      <svg
        viewBox="0 0 240 150"
        className="w-full h-full max-h-44"
        role="img"
        aria-label={`Technical gym machine diagram for ${machineName}`}
      >
        {renderMachineIllustration()}
      </svg>
      {!compact && (
        <div className="mt-1 flex items-center gap-4 text-[11px] text-slate-500 dark:text-slate-400">
          <span>Blue: Pads, Stack & Pivot</span>
          <span aria-hidden="true">·</span>
          <span>Amber: Safety Locks</span>
          <span aria-hidden="true">·</span>
          <span>Green: Motion Path</span>
        </div>
      )}
    </div>
  );
};
