import React, { useId } from 'react';
import {
  AnimationPropType,
  BreathingPhase,
  ExerciseAnimationSpec,
  MotionArrow,
  SkeletonPose,
} from '../types/animation';
import { MajorMuscleCategory, MuscleId } from '../types/fitness';

interface StickFigureStageSvgProps {
  spec: ExerciseAnimationSpec;
  pose: SkeletonPose;
  majorGroup?: MajorMuscleCategory;
  subGroup?: string;
  muscleIds?: MuscleId[];
  breathing?: BreathingPhase;
  breathScale?: number;
  effortLevel?: number;
  arrows?: MotionArrow[];
  isIncorrect?: boolean;
  showBreathing?: boolean;
  showAnchors?: boolean;
  showAlignmentLine?: boolean;
  showStartEndGhosts?: boolean;
  studioLight?: boolean;
  compact?: boolean;
  className?: string;
}

const renderArrowPath = (a: MotionArrow): string => {
  if (!a.curved) {
    return `M ${a.x1} ${a.y1} L ${a.x2} ${a.y2}`;
  }
  const mx = (a.x1 + a.x2) / 2;
  const my = (a.y1 + a.y2) / 2;
  const dx = a.x2 - a.x1;
  const dy = a.y2 - a.y1;
  const dir = a.sweep === 0 ? -1 : 1;
  const cx = mx - dy * 0.25 * dir;
  const cy = my + dx * 0.25 * dir;
  return `M ${a.x1} ${a.y1} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${a.x2} ${a.y2}`;
};

const renderAnimatedProp = (
  propType: AnimationPropType,
  pose: SkeletonPose,
  groundY: number,
  effortLevel: number
) => {
  const stackLift = effortLevel * 18;
  const wMidX = (pose.wristL.x + pose.wristR.x) / 2;
  const wMidY = (pose.wristL.y + pose.wristR.y) / 2;
  const ankleMidX = (pose.ankleL.x + pose.ankleR.x) / 2;
  const ankleMidY = (pose.ankleL.y + pose.ankleR.y) / 2;

  switch (propType) {
    case 'floor_mat':
      return (
        <g>
          <rect x="34" y={groundY - 4} width="212" height="5" rx="2.5" className="fill-blue-500/20 stroke-blue-500/50" strokeWidth="1" />
        </g>
      );

    case 'water_lane':
      return (
        <g>
          <path d="M24,116 Q70,111 116,116 T208,116 T256,116" fill="none" stroke="#0EA5E9" strokeWidth="1.8" strokeOpacity="0.55" />
          <path d="M24,128 Q70,123 116,128 T208,128 T256,128" fill="none" stroke="#0EA5E9" strokeWidth="1.2" strokeOpacity="0.35" />
        </g>
      );

    case 'barbell':
    case 'ez_bar': {
      const angle = propType === 'ez_bar' ? -4 : 0;
      return (
        <g transform={`translate(${wMidX}, ${wMidY}) rotate(${angle})`}>
          <line x1="-26" y1="0" x2="26" y2="0" className="stroke-slate-500 dark:stroke-slate-300" strokeWidth="3" strokeLinecap="round" />
          <rect x="-30" y="-8" width="5" height="16" rx="1.5" fill="#1769FF" />
          <rect x="25" y="-8" width="5" height="16" rx="1.5" fill="#1769FF" />
        </g>
      );
    }

    case 'dumbbells': {
      const rot = pose.propAngleDeg ?? 0;
      return (
        <g>
          <g transform={`translate(${pose.wristL.x}, ${pose.wristL.y}) rotate(${rot})`}>
            <rect x="-8" y="-3.5" width="16" height="7" rx="2" fill="#1769FF" />
            <rect x="-10" y="-5" width="4" height="10" rx="1" fill="#0F172A" className="dark:fill-slate-200" />
            <rect x="6" y="-5" width="4" height="10" rx="1" fill="#0F172A" className="dark:fill-slate-200" />
          </g>
          <g transform={`translate(${pose.wristR.x}, ${pose.wristR.y}) rotate(${rot})`}>
            <rect x="-8" y="-3.5" width="16" height="7" rx="2" fill="#1769FF" opacity="0.65" />
          </g>
        </g>
      );
    }

    case 'bench_flat':
      return (
        <g className="stroke-slate-500 dark:stroke-slate-400">
          <rect x="74" y="120" width="112" height="8" rx="3" className="fill-slate-300 dark:fill-slate-700" strokeWidth="1.2" />
          <line x1="90" y1="128" x2="90" y2={groundY} strokeWidth="3" />
          <line x1="170" y1="128" x2="170" y2={groundY} strokeWidth="3" />
        </g>
      );

    case 'bench_incline':
      return (
        <g className="stroke-slate-500 dark:stroke-slate-400">
          <line x1="112" y1="124" x2="168" y2="82" strokeWidth="7" strokeLinecap="round" className="stroke-slate-400 dark:stroke-slate-600" />
          <line x1="96" y1="126" x2="124" y2="126" strokeWidth="7" strokeLinecap="round" className="stroke-slate-400 dark:stroke-slate-600" />
          <line x1="108" y1="128" x2="108" y2={groundY} strokeWidth="3" />
          <line x1="156" y1="92" x2="156" y2={groundY} strokeWidth="3" />
        </g>
      );

    case 'bench_decline':
      return (
        <g className="stroke-slate-500 dark:stroke-slate-400">
          <line x1="96" y1="106" x2="174" y2="128" strokeWidth="7" strokeLinecap="round" className="stroke-slate-400 dark:stroke-slate-600" />
          <line x1="88" y1="110" x2="88" y2={groundY} strokeWidth="3" />
          <line x1="156" y1="124" x2="156" y2={groundY} strokeWidth="3" />
          <circle cx="66" cy="122" r="4" fill="#1769FF" />
        </g>
      );

    case 'pullup_bar':
      return (
        <g>
          <line x1="56" y1="20" x2="224" y2="20" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="4" strokeLinecap="round" />
          <line x1="56" y1="18" x2="56" y2={groundY} className="stroke-slate-400 dark:stroke-slate-700" strokeWidth="2.5" />
          <line x1="224" y1="18" x2="224" y2={groundY} className="stroke-slate-400 dark:stroke-slate-700" strokeWidth="2.5" />
        </g>
      );

    case 'dip_bars':
      return (
        <g>
          <line x1="116" y1="98" x2="176" y2="98" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="4" strokeLinecap="round" />
          <line x1="124" y1="98" x2="124" y2={groundY} className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="3" />
          <line x1="168" y1="98" x2="168" y2={groundY} className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="3" />
        </g>
      );

    case 'step_box':
      return (
        <g>
          <rect x="116" y="120" width="54" height="36" rx="4" className="fill-slate-200 dark:fill-slate-800 stroke-slate-500 dark:stroke-slate-600" strokeWidth="1.8" />
          <line x1="118" y1="126" x2="168" y2="126" stroke="#1769FF" strokeWidth="2" />
        </g>
      );

    case 'wall_frame':
      return (
        <g>
          <rect x="172" y="20" width="10" height={groundY - 20} rx="2" className="fill-slate-200 dark:fill-slate-800 stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.5" />
        </g>
      );

    case 'resistance_band_low':
      return (
        <path
          d={`M ${pose.ankleL.x} ${pose.ankleL.y - 6} Q ${(pose.ankleL.x + pose.ankleR.x) / 2} ${pose.ankleL.y - 10} ${pose.ankleR.x} ${pose.ankleR.y - 6}`}
          fill="none"
          stroke="#16A34A"
          strokeWidth="3"
        />
      );

    case 'resistance_band_hands':
      return (
        <ellipse
          cx={wMidX}
          cy={wMidY}
          rx={14 + effortLevel * 10}
          ry="5"
          fill="none"
          stroke="#16A34A"
          strokeWidth="2.5"
        />
      );

    case 'jump_rope':
      return (
        <path
          d={`M ${pose.wristL.x} ${pose.wristL.y} Q 140 ${160 - effortLevel * 24} ${pose.wristR.x} ${pose.wristR.y}`}
          fill="none"
          stroke="#1769FF"
          strokeWidth="2"
          strokeDasharray="4 2"
        />
      );

    case 'treadmill':
      return (
        <g>
          <rect x="88" y="148" width="104" height="8" rx="3" className="fill-slate-300 dark:fill-slate-700 stroke-slate-500" strokeWidth="1.4" />
          <line x1="176" y1="148" x2="184" y2="94" className="stroke-slate-500" strokeWidth="3" />
          <rect x="170" y="88" width="20" height="8" rx="2" fill="#1769FF" />
        </g>
      );

    case 'cardio_bike':
      return (
        <g>
          <circle cx="96" cy="140" r="16" fill="none" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="2.5" />
          <circle cx="164" cy="142" r="14" fill="none" stroke="#1769FF" strokeWidth="2.5" />
          <line x1="112" y1="98" x2="114" y2="142" className="stroke-slate-500" strokeWidth="3" />
          <line x1="158" y1="80" x2="152" y2="142" className="stroke-slate-500" strokeWidth="3" />
          <line x1="102" y1="98" x2="122" y2="98" stroke="#101828" className="dark:stroke-white" strokeWidth="4" strokeLinecap="round" />
        </g>
      );

    case 'rowing_erg':
      return (
        <g>
          <line x1="78" y1="138" x2="186" y2="138" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="4" />
          <rect x={pose.hipL.x - 10} y="128" width="20" height="8" rx="2" fill="#1769FF" />
          <circle cx="192" cy="126" r="16" fill="none" className="stroke-slate-500" strokeWidth="2.5" />
          <line x1="184" y1="104" x2={wMidX} y2={wMidY} stroke="#1769FF" strokeWidth="2" />
        </g>
      );

    case 'stair_climber':
      return (
        <g>
          <path d="M104,154 L126,154 L126,138 L150,138 L150,122 L174,122 L174,104" fill="none" className="stroke-slate-500" strokeWidth="3" />
          <line x1="168" y1="68" x2="132" y2="82" stroke="#1769FF" strokeWidth="2.5" />
        </g>
      );

    case 'heavy_bag_target':
      return (
        <g>
          <rect x="188" y="34" width="22" height="68" rx="6" className="fill-slate-300 dark:fill-slate-700 stroke-slate-500" strokeWidth="1.5" />
          <line x1="199" y1="18" x2="199" y2="34" className="stroke-slate-500" strokeWidth="2" />
        </g>
      );

    // =================
    // GYM MACHINES (Animated Weight Stack, Cables, Pivots & Safety Locks)
    // =================
    case 'chest_press_machine':
    case 'incline_press_machine':
    case 'decline_press_machine': {
      const lean = propType === 'incline_press_machine' ? -14 : propType === 'decline_press_machine' ? 4 : 0;
      return (
        <g>
          {/* Weight Stack Tower */}
          <rect x="50" y="42" width="28" height="114" rx="3" fill="none" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.8" />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x="53" y={120 + i * 6 - stackLift} width="22" height="4" rx="1" fill="#1769FF" opacity={0.45 + i * 0.12} />
          ))}
          {/* Seat & Backrest */}
          <rect x="102" y="120" width="28" height="6" rx="2" className="fill-slate-400 dark:fill-slate-600" />
          <rect x={100 + lean * 0.4} y="68" width="8" height="54" rx="3" transform={`rotate(${lean} 104 120)`} className="fill-slate-400 dark:fill-slate-600" />
          {/* Moving Handle Lever */}
          <line x1="94" y1="54" x2={wMidX} y2={wMidY} stroke="#1769FF" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="94" cy="54" r="3.5" fill="#F59E0B" />
        </g>
      );
    }

    case 'pec_deck_machine':
      return (
        <g>
          {/* Rear Upright Tower + Moving Stack */}
          <rect x="128" y="28" width="24" height="128" rx="3" fill="none" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.5" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x="131" y={124 + i * 6 - stackLift} width="18" height="4" rx="1" fill="#1769FF" opacity="0.6" />
          ))}
          <rect x="126" y="114" width="28" height="7" rx="2" className="fill-slate-400 dark:fill-slate-600" />
          {/* Swinging Machine Arms */}
          <line x1="126" y1="42" x2={pose.wristL.x} y2={pose.wristL.y} stroke="#1769FF" strokeWidth="3" />
          <line x1="154" y1="42" x2={pose.wristR.x} y2={pose.wristR.y} stroke="#1769FF" strokeWidth="3" />
          <circle cx="126" cy="42" r="3" fill="#F59E0B" />
          <circle cx="154" cy="42" r="3" fill="#F59E0B" />
        </g>
      );

    case 'cable_crossover':
      return (
        <g>
          <rect x="44" y="24" width="20" height="132" rx="2" fill="none" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.5" />
          <rect x="216" y="24" width="20" height="132" rx="2" fill="none" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.5" />
          <line x1="64" y1="26" x2="216" y2="26" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="2.5" />
          {[0, 1, 2].map((i) => (
            <React.Fragment key={i}>
              <rect x="46" y={124 + i * 6 - stackLift} width="16" height="4" fill="#1769FF" opacity="0.7" />
              <rect x="218" y={124 + i * 6 - stackLift} width="16" height="4" fill="#1769FF" opacity="0.7" />
            </React.Fragment>
          ))}
          <line x1="62" y1="46" x2={pose.wristL.x} y2={pose.wristL.y} stroke="#1769FF" strokeWidth="1.8" strokeDasharray="3 2" />
          <line x1="218" y1="46" x2={pose.wristR.x} y2={pose.wristR.y} stroke="#1769FF" strokeWidth="1.8" strokeDasharray="3 2" />
          <circle cx="62" cy="46" r="3" fill="#F59E0B" />
          <circle cx="218" cy="46" r="3" fill="#F59E0B" />
        </g>
      );

    case 'cable_high':
    case 'cable_mid':
    case 'cable_low': {
      const pulleyY = propType === 'cable_high' ? 32 : propType === 'cable_mid' ? 78 : 144;
      const target = Math.abs(pose.ankleL.x - 196) < Math.abs(wMidX - 196) && propType === 'cable_low' && Math.hypot(pose.wristL.x - pose.hipL.x, pose.wristL.y - pose.hipL.y) < 34
        ? pose.ankleL
        : { x: wMidX, y: wMidY };
      return (
        <g>
          <rect x="196" y="24" width="24" height="132" rx="2" fill="none" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.6" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x="199" y={124 + i * 6 - stackLift} width="18" height="4" rx="1" fill="#1769FF" opacity="0.75" />
          ))}
          <circle cx="196" cy={pulleyY} r="4" fill="#F59E0B" />
          <line x1="196" y1={pulleyY} x2={target.x} y2={target.y} stroke="#1769FF" strokeWidth="2" />
        </g>
      );
    }

    case 'smith_bench':
    case 'smith_squat':
      return (
        <g>
          {/* Twin Vertical Guide Rails */}
          <line x1={wMidX - 4} y1="22" x2={wMidX - 4} y2={groundY} className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="2.5" />
          <line x1={wMidX + 4} y1="22" x2={wMidX + 4} y2={groundY} className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="2.5" />
          {/* Guided Bar */}
          <line x1={wMidX - 24} y1={wMidY} x2={wMidX + 24} y2={wMidY} stroke="#1769FF" strokeWidth="3.5" strokeLinecap="round" />
          {/* Amber Safety Stop Collar */}
          <rect x={wMidX - 8} y={propType === 'smith_bench' ? 112 : 126} width="16" height="5" rx="1.5" fill="#F59E0B" />
          {propType === 'smith_bench' && (
            <rect x="86" y="120" width="96" height="7" rx="3" className="fill-slate-300 dark:fill-slate-700 stroke-slate-500" strokeWidth="1" />
          )}
        </g>
      );

    case 'lat_pulldown_machine':
      return (
        <g>
          <rect x="194" y="24" width="22" height="132" rx="2" fill="none" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.6" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x="197" y={124 + i * 6 - stackLift} width="16" height="4" fill="#1769FF" opacity="0.7" />
          ))}
          <line x1="140" y1="22" x2="205" y2="22" className="stroke-slate-500" strokeWidth="3" />
          <line x1="140" y1="22" x2="140" y2={wMidY} stroke="#1769FF" strokeWidth="2" />
          <line x1={pose.wristL.x - 10} y1={pose.wristL.y} x2={pose.wristR.x + 10} y2={pose.wristR.y} stroke="#1769FF" strokeWidth="3.5" strokeLinecap="round" />
          {/* Thigh Pad */}
          <rect x="122" y="108" width="36" height="7" rx="3" fill="#F59E0B" opacity="0.85" />
          <rect x="126" y="120" width="28" height="7" rx="2" className="fill-slate-400 dark:fill-slate-600" />
        </g>
      );

    case 'seated_row_machine':
    case 'chest_supported_row':
    case 'tbar_row_machine':
      return (
        <g>
          <rect x="196" y="34" width="22" height="122" rx="2" fill="none" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.6" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x="199" y={124 + i * 6 - stackLift} width="16" height="4" fill="#1769FF" opacity="0.7" />
          ))}
          <line x1="186" y1="90" x2={wMidX} y2={wMidY} stroke="#1769FF" strokeWidth="2.5" />
          {propType === 'chest_supported_row' && (
            <rect x="116" y="84" width="8" height="32" rx="3" fill="#F59E0B" opacity="0.85" />
          )}
          <rect x="86" y="124" width="28" height="7" rx="2" className="fill-slate-400 dark:fill-slate-600" />
        </g>
      );

    case 'assisted_pullup_machine':
      return (
        <g>
          <rect x="52" y="24" width="22" height="132" rx="2" fill="none" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.5" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x="55" y={114 + i * 6 + stackLift * 0.6} width="16" height="4" fill="#1769FF" opacity="0.7" />
          ))}
          <line x1="74" y1="20" x2="200" y2="20" className="stroke-slate-500" strokeWidth="3.5" />
          {/* Counterweight Knee Pad tracking knees */}
          <rect x="122" y={pose.kneeL.y + 2} width="36" height="7" rx="3" fill="#F59E0B" opacity="0.9" />
          <line x1="140" y1={pose.kneeL.y + 9} x2="140" y2={groundY} className="stroke-slate-400" strokeWidth="3" />
        </g>
      );

    case 'back_extension_machine':
    case 'ab_crunch_machine':
      return (
        <g>
          <rect x="50" y="34" width="22" height="122" rx="2" fill="none" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.6" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x="53" y={124 + i * 6 - stackLift} width="16" height="4" fill="#1769FF" opacity="0.7" />
          ))}
          <rect x="98" y="120" width="28" height="7" rx="2" className="fill-slate-400 dark:fill-slate-600" />
          <circle cx={pose.hipL.x} cy={pose.hipL.y} r="4" fill="#F59E0B" />
          <line x1={pose.hipL.x} y1={pose.hipL.y} x2={pose.chest.x} y2={pose.chest.y} stroke="#1769FF" strokeWidth="3" opacity="0.6" />
        </g>
      );

    case 'shoulder_press_machine':
    case 'lateral_raise_machine':
      return (
        <g>
          <rect x="128" y="28" width="24" height="128" rx="2" fill="none" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.5" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x="131" y={124 + i * 6 - stackLift} width="18" height="4" fill="#1769FF" opacity="0.6" />
          ))}
          <rect x="126" y="116" width="28" height="7" rx="2" className="fill-slate-400 dark:fill-slate-600" />
          <line x1="126" y1="66" x2={pose.wristL.x} y2={pose.wristL.y} stroke="#1769FF" strokeWidth="3" />
          <line x1="154" y1="66" x2={pose.wristR.x} y2={pose.wristR.y} stroke="#1769FF" strokeWidth="3" />
        </g>
      );

    case 'biceps_curl_machine':
    case 'preacher_bench':
    case 'triceps_machine':
      return (
        <g>
          {propType !== 'preacher_bench' && (
            <>
              <rect x="194" y="34" width="22" height="122" rx="2" fill="none" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.5" />
              {[0, 1, 2].map((i) => (
                <rect key={i} x="197" y={124 + i * 6 - stackLift} width="16" height="4" fill="#1769FF" opacity="0.7" />
              ))}
            </>
          )}
          <rect x="92" y="122" width="26" height="7" rx="2" className="fill-slate-400 dark:fill-slate-600" />
          <line x1="126" y1="86" x2="144" y2="108" className="stroke-slate-500" strokeWidth="7" strokeLinecap="round" />
          <circle cx={pose.elbowL.x} cy={pose.elbowL.y} r="4" fill="#F59E0B" />
          <line x1={pose.elbowL.x} y1={pose.elbowL.y} x2={pose.wristL.x} y2={pose.wristL.y} stroke="#1769FF" strokeWidth="3.5" />
        </g>
      );

    case 'leg_extension_machine':
    case 'leg_curl_seated':
    case 'leg_curl_standing':
      return (
        <g>
          <rect x="46" y="34" width="22" height="122" rx="2" fill="none" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.6" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x="49" y={124 + i * 6 - stackLift} width="16" height="4" fill="#1769FF" opacity="0.7" />
          ))}
          {propType !== 'leg_curl_standing' && (
            <rect x="94" y="120" width="40" height="7" rx="2" className="fill-slate-400 dark:fill-slate-600" />
          )}
          <circle cx={pose.kneeL.x} cy={pose.kneeL.y} r="4" fill="#F59E0B" />
          <line x1={pose.kneeL.x} y1={pose.kneeL.y} x2={pose.ankleL.x} y2={pose.ankleL.y} stroke="#1769FF" strokeWidth="3" />
          <circle cx={pose.ankleL.x} cy={pose.ankleL.y} r="4.5" fill="#1769FF" />
        </g>
      );

    case 'leg_curl_lying':
      return (
        <g>
          <rect x="76" y="118" width="102" height="8" rx="3" className="fill-slate-400 dark:fill-slate-600" />
          <rect x="40" y="42" width="20" height="114" rx="2" fill="none" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.5" />
          {[0, 1, 2].map((i) => (
            <rect key={i} x="43" y={124 + i * 6 - stackLift} width="14" height="4" fill="#1769FF" opacity="0.7" />
          ))}
          <circle cx={pose.kneeL.x} cy={pose.kneeL.y} r="4" fill="#F59E0B" />
          <line x1={pose.kneeL.x} y1={pose.kneeL.y} x2={pose.ankleL.x} y2={pose.ankleL.y} stroke="#1769FF" strokeWidth="3" />
          <circle cx={pose.ankleL.x} cy={pose.ankleL.y} r="4.5" fill="#1769FF" />
        </g>
      );

    case 'leg_press_sled':
      return (
        <g>
          {/* 45 degree rail */}
          <line x1="112" y1="138" x2="210" y2="52" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="4" />
          {/* Moving Footplate Sled anchored to feet */}
          <line
            x1={ankleMidX - 10}
            y1={ankleMidY + 14}
            x2={ankleMidX + 14}
            y2={ankleMidY - 12}
            stroke="#1769FF"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="126" cy="126" r="4" fill="#F59E0B" />
          <line x1="74" y1="106" x2="102" y2="132" className="stroke-slate-500" strokeWidth="6" strokeLinecap="round" />
        </g>
      );

    case 'hack_squat_sled':
      return (
        <g>
          <line x1="72" y1="148" x2="112" y2="48" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="4" />
          <line x1="114" y1="154" x2="152" y2="154" stroke="#1769FF" strokeWidth="4.5" strokeLinecap="round" />
          <rect x={pose.hipL.x - 16} y={pose.hipL.y - 38} width="8" height="44" rx="2" transform={`rotate(-18 ${pose.hipL.x - 12} ${pose.hipL.y - 16})`} fill="#F59E0B" opacity="0.85" />
        </g>
      );

    case 'hip_thrust_machine':
      return (
        <g>
          <rect x="158" y="106" width="12" height="32" rx="3" className="fill-slate-400 dark:fill-slate-600" />
          <line x1="118" y1="154" x2={pose.hipL.x} y2={pose.hipL.y} stroke="#1769FF" strokeWidth="4" opacity="0.65" />
          <rect x={pose.hipL.x - 6} y={pose.hipL.y - 5} width="12" height="10" rx="3" fill="#F59E0B" />
          <line x1="60" y1="154" x2="96" y2="154" stroke="#1769FF" strokeWidth="4" />
        </g>
      );

    case 'glute_kickback_machine':
      return (
        <g>
          <rect x="140" y="72" width="12" height="24" rx="3" className="fill-slate-400 dark:fill-slate-600" />
          <circle cx="118" cy="100" r="4" fill="#F59E0B" />
          <line x1="118" y1="100" x2={pose.footL.x} y2={pose.footL.y} stroke="#1769FF" strokeWidth="2.5" />
          <rect x={pose.footL.x - 5} y={pose.footL.y - 7} width="8" height="14" rx="2" fill="#1769FF" />
        </g>
      );

    case 'abduction_machine':
    case 'rotary_torso_machine':
      return (
        <g>
          <rect x="128" y="28" width="24" height="128" rx="2" fill="none" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.5" />
          {[0, 1, 2].map((i) => (
            <rect key={i} x="131" y={124 + i * 6 - stackLift} width="18" height="4" fill="#1769FF" opacity="0.65" />
          ))}
          <circle cx={pose.kneeL.x} cy={pose.kneeL.y} r="4.5" fill="#F59E0B" />
          <circle cx={pose.kneeR.x} cy={pose.kneeR.y} r="4.5" fill="#F59E0B" />
        </g>
      );

    case 'calf_machine_standing':
    case 'calf_machine_seated':
      return (
        <g>
          <rect x="46" y="34" width="22" height="122" rx="2" fill="none" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.5" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x="49" y={124 + i * 6 - stackLift} width="16" height="4" fill="#1769FF" opacity="0.7" />
          ))}
          <rect x="128" y="150" width="24" height="8" rx="2" fill="#1769FF" />
          {propType === 'calf_machine_standing' ? (
            <rect x={pose.shoulderL.x - 8} y={pose.shoulderL.y - 8} width="16" height="7" rx="2" fill="#F59E0B" />
          ) : (
            <rect x={pose.kneeL.x - 10} y={pose.kneeL.y - 9} width="18" height="7" rx="2" fill="#F59E0B" />
          )}
        </g>
      );

    case 'captains_chair':
      return (
        <g>
          <rect x="124" y="54" width="10" height="46" rx="3" className="fill-slate-400 dark:fill-slate-600" />
          <rect x="128" y="80" width="34" height="6" rx="2" fill="#F59E0B" />
          <line x1="128" y1="54" x2="128" y2={groundY} className="stroke-slate-500" strokeWidth="3" />
          <line x1="160" y1="86" x2="160" y2={groundY} className="stroke-slate-500" strokeWidth="3" />
        </g>
      );

    case 'roman_chair':
      return (
        <g>
          <line x1="80" y1="156" x2="128" y2="94" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="4" />
          <rect x="114" y="92" width="16" height="8" rx="3" fill="#F59E0B" />
          <circle cx="80" cy="134" r="4.5" fill="#1769FF" />
        </g>
      );

    case 'grip_trainer':
      return (
        <g transform={`translate(${pose.wristL.x}, ${pose.wristL.y})`}>
          <line x1="-6" y1="-5" x2="2" y2="5" stroke="#1769FF" strokeWidth="2.5" />
          <line x1="6" y1="-5" x2="-2" y2="5" stroke="#F59E0B" strokeWidth="2.5" />
        </g>
      );

    default:
      return null;
  }
};

export const StickFigureStageSvg: React.FC<StickFigureStageSvgProps> = ({
  spec,
  pose,
  majorGroup,
  subGroup,
  muscleIds = [],
  breathing = 'brace',
  breathScale = 1,
  effortLevel = 0.5,
  arrows = [],
  isIncorrect = false,
  showBreathing = true,
  showAnchors = true,
  showAlignmentLine = true,
  showStartEndGhosts = false,
  studioLight = true,
  compact = false,
  className = '',
}) => {
  const rawUid = useId().replace(/:/g, '');
  const arrowId = `arrow-${rawUid}`;
  const arrowWarnId = `arrow-warn-${rawUid}`;

  const hipMidX = (pose.hipL.x + pose.hipR.x) / 2;
  const hipMidY = (pose.hipL.y + pose.hipR.y) / 2;
  const spineColor = isIncorrect ? '#F59E0B' : '#16A34A';
  const accentColor = isIncorrect ? '#EF4444' : '#1769FF';
  const breathColor = breathing === 'inhale' ? '#0EA5E9' : breathing === 'exhale' ? '#16A34A' : '#F59E0B';

  const glowOpacity = compact ? 0.28 : 0.34 + effortLevel * 0.42;

  const hasMuscleToken = (token: string) => {
    const sub = (subGroup || '').toLowerCase();
    return (
      sub.includes(token) ||
      muscleIds.some((m) => String(m).toLowerCase().includes(token))
    );
  };

  const renderGhostPose = (ghostPose: SkeletonPose, strokeHex: string) => {
    const gHipX = (ghostPose.hipL.x + ghostPose.hipR.x) / 2;
    const gHipY = (ghostPose.hipL.y + ghostPose.hipR.y) / 2;
    return (
      <g
        stroke={strokeHex}
        fill="none"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="3 2"
        opacity="0.22"
      >
        <line x1={gHipX} y1={gHipY} x2={ghostPose.neck.x} y2={ghostPose.neck.y} />
        <circle cx={ghostPose.head.x} cy={ghostPose.head.y} r="7.5" />
        <line x1={ghostPose.shoulderL.x} y1={ghostPose.shoulderL.y} x2={ghostPose.elbowL.x} y2={ghostPose.elbowL.y} />
        <line x1={ghostPose.elbowL.x} y1={ghostPose.elbowL.y} x2={ghostPose.wristL.x} y2={ghostPose.wristL.y} />
        <line x1={ghostPose.hipL.x} y1={ghostPose.hipL.y} x2={ghostPose.kneeL.x} y2={ghostPose.kneeL.y} />
        <line x1={ghostPose.kneeL.x} y1={ghostPose.kneeL.y} x2={ghostPose.ankleL.x} y2={ghostPose.ankleL.y} />
      </g>
    );
  };

  const primaryLimbColor = studioLight ? '#0F172A' : undefined;
  const secondaryLimbColor = studioLight ? '#64748B' : undefined;
  const headFillColor = studioLight ? '#FFFFFF' : undefined;
  const gridStrokeColor = studioLight ? '#E2E8F0' : undefined;
  const groundStrokeColor = studioLight ? '#CBD5E1' : undefined;
  const anchorTextColor = studioLight ? '#475569' : undefined;

  return (
    <svg
      viewBox="0 0 280 180"
      className={`w-full h-auto select-none ${className}`}
      role="img"
      aria-label={`${spec.exerciseId} posture diagram`}
    >
      <defs>
        <marker
          id={arrowId}
          viewBox="0 0 10 10"
          refX="7"
          refY="5"
          markerWidth="5.5"
          markerHeight="5.5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#1769FF" />
        </marker>
        <marker
          id={arrowWarnId}
          viewBox="0 0 10 10"
          refX="7"
          refY="5"
          markerWidth="5.5"
          markerHeight="5.5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#F59E0B" />
        </marker>
      </defs>

      {/* Studio Background Grid (subtle precision telemetry lines) */}
      {!compact && (
        <g
          className={studioLight ? '' : 'stroke-slate-200/70 dark:stroke-slate-800/70'}
          stroke={gridStrokeColor}
          strokeWidth="0.8"
        >
          <line x1="20" y1="50" x2="260" y2="50" strokeDasharray="2 4" />
          <line x1="20" y1="100" x2="260" y2="100" strokeDasharray="2 4" />
          <line x1="140" y1="16" x2="140" y2={spec.groundY} strokeDasharray="2 4" />
        </g>
      )}

      {/* Ground Line */}
      <line
        x1="18"
        y1={spec.groundY}
        x2="262"
        y2={spec.groundY}
        className={studioLight ? '' : 'stroke-slate-300 dark:stroke-slate-700'}
        stroke={groundStrokeColor}
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Dynamic Equipment / Machine Prop Layer */}
      {renderAnimatedProp(spec.propType, pose, spec.groundY, effortLevel)}

      {/* Optional Start & Ending Ghost Silhouettes */}
      {showStartEndGhosts && !compact && (
        <g>
          {renderGhostPose(spec.startPose, '#64748B')}
          {renderGhostPose(spec.peakPose, '#1769FF')}
        </g>
      )}

      {/* Spine Alignment Guide Line */}
      {showAlignmentLine && (
        <line
          x1={hipMidX}
          y1={hipMidY}
          x2={pose.head.x}
          y2={pose.head.y}
          stroke={spineColor}
          strokeWidth={isIncorrect ? '2.4' : '1.6'}
          strokeDasharray="3 3"
          opacity={compact ? 0.55 : 0.85}
        />
      )}

      {/* Targeted Active Muscle Highlight Overlays */}
      <g opacity={glowOpacity}>
        {majorGroup === 'Chest' && (
          <>
            <ellipse
              cx={pose.chest.x}
              cy={hasMuscleToken('upper') ? pose.chest.y - 4 : hasMuscleToken('lower') ? pose.chest.y + 4 : pose.chest.y}
              rx="10.5"
              ry="7"
              fill={accentColor}
            />
          </>
        )}

        {majorGroup === 'Core & Abs' && (
          <>
            {hasMuscleToken('oblique') ? (
              <>
                <ellipse cx={pose.spineMid.x - 4} cy={pose.spineMid.y + 3} rx="6" ry="7" fill={accentColor} />
                <ellipse cx={pose.spineMid.x + 4} cy={pose.spineMid.y + 3} rx="6" ry="7" fill={accentColor} />
              </>
            ) : hasMuscleToken('lower') ? (
              <ellipse cx={(pose.spineMid.x + hipMidX) / 2} cy={(pose.spineMid.y + hipMidY) / 2} rx="8" ry="6.5" fill={accentColor} />
            ) : (
              <ellipse cx={pose.spineMid.x} cy={pose.spineMid.y} rx="9" ry="8" fill={accentColor} />
            )}
          </>
        )}

        {majorGroup === 'Back' && (
          <>
            {hasMuscleToken('lower') || hasMuscleToken('erector') ? (
              <ellipse cx={(pose.spineMid.x + hipMidX) / 2} cy={(pose.spineMid.y + hipMidY) / 2} rx="8.5" ry="7.5" fill={accentColor} />
            ) : hasMuscleToken('lat') ? (
              <>
                <ellipse cx={pose.spineMid.x} cy={pose.spineMid.y - 2} rx="11" ry="8" fill={accentColor} />
                <circle cx={pose.shoulderL.x} cy={pose.shoulderL.y + 5} r="5.5" fill={accentColor} />
              </>
            ) : (
              <ellipse cx={(pose.neck.x + pose.spineMid.x) / 2} cy={(pose.neck.y + pose.spineMid.y) / 2} rx="10" ry="8" fill={accentColor} />
            )}
          </>
        )}

        {majorGroup === 'Shoulders' && (
          <>
            <circle cx={pose.shoulderL.x} cy={pose.shoulderL.y} r="7.5" fill={accentColor} />
            <circle cx={pose.shoulderR.x} cy={pose.shoulderR.y} r="6.5" fill={accentColor} />
            {hasMuscleToken('trap') && (
              <ellipse cx={pose.neck.x} cy={pose.neck.y + 4} rx="8" ry="4.5" fill={accentColor} />
            )}
          </>
        )}

        {majorGroup === 'Arms' && (
          <>
            {hasMuscleToken('bicep') || (!hasMuscleToken('tricep') && !hasMuscleToken('forearm') && !hasMuscleToken('wrist')) ? (
              <circle cx={(pose.shoulderL.x + pose.elbowL.x) / 2} cy={(pose.shoulderL.y + pose.elbowL.y) / 2} r="7" fill={accentColor} />
            ) : null}
            {hasMuscleToken('tricep') && (
              <ellipse
                cx={(pose.shoulderL.x + pose.elbowL.x) / 2}
                cy={(pose.shoulderL.y + pose.elbowL.y) / 2}
                rx="7.5"
                ry="5.5"
                fill={accentColor}
              />
            )}
            {(hasMuscleToken('forearm') || hasMuscleToken('wrist') || hasMuscleToken('grip')) && (
              <circle cx={(pose.elbowL.x + pose.wristL.x) / 2} cy={(pose.elbowL.y + pose.wristL.y) / 2} r="6.5" fill={accentColor} />
            )}
          </>
        )}

        {majorGroup === 'Legs' && (
          <>
            {hasMuscleToken('glute') && (
              <circle cx={hipMidX} cy={hipMidY} r="8.5" fill={accentColor} />
            )}
            {hasMuscleToken('calf') || hasMuscleToken('calves') || hasMuscleToken('soleus') ? (
              <circle cx={(pose.kneeL.x + pose.ankleL.x) / 2} cy={(pose.kneeL.y + pose.ankleL.y) / 2} r="7.2" fill={accentColor} />
            ) : hasMuscleToken('hamstring') ? (
              <>
                <circle cx={pose.hipL.x} cy={pose.hipL.y} r="6.5" fill={accentColor} />
                <circle cx={(pose.hipL.x + pose.kneeL.x) / 2} cy={(pose.hipL.y + pose.kneeL.y) / 2} r="7.8" fill={accentColor} />
              </>
            ) : (
              <>
                <circle cx={(pose.hipL.x + pose.kneeL.x) / 2} cy={(pose.hipL.y + pose.kneeL.y) / 2} r="8" fill={accentColor} />
                {!hasMuscleToken('quad') && (
                  <circle cx={hipMidX} cy={hipMidY} r="7" fill={accentColor} />
                )}
              </>
            )}
          </>
        )}

        {majorGroup === 'Neck' && <circle cx={pose.neck.x} cy={pose.neck.y} r="6.8" fill={accentColor} />}

        {(majorGroup === 'Cardio & Conditioning' || majorGroup === 'Mobility & Flexibility') && (
          <>
            <circle cx={pose.chest.x} cy={pose.chest.y} r="9" fill={accentColor} />
            <circle cx={(pose.hipL.x + pose.kneeL.x) / 2} cy={(pose.hipL.y + pose.kneeL.y) / 2} r="6.8" fill={accentColor} />
          </>
        )}
      </g>

      {/* Breathing Ribcage Expansion Ring */}
      {showBreathing && !isIncorrect && !compact && (
        <g opacity="0.88">
          <circle
            cx={pose.chest.x}
            cy={pose.chest.y}
            r={Number((9.5 * breathScale).toFixed(1))}
            fill={breathColor}
            fillOpacity="0.16"
            stroke={breathColor}
            strokeWidth="1.4"
            strokeDasharray="2 2"
          />
        </g>
      )}

      {/* FAR-SIDE LIMBS (Right/Back layer slightly dimmed for crisp 2D depth) */}
      <g
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.54"
        stroke={secondaryLimbColor}
        className={studioLight ? '' : 'stroke-slate-600 dark:stroke-slate-400'}
      >
        <line x1={pose.hipR.x} y1={pose.hipR.y} x2={pose.kneeR.x} y2={pose.kneeR.y} strokeWidth="4.2" />
        <line x1={pose.kneeR.x} y1={pose.kneeR.y} x2={pose.ankleR.x} y2={pose.ankleR.y} strokeWidth="3.8" />
        <line x1={pose.ankleR.x} y1={pose.ankleR.y} x2={pose.footR.x} y2={pose.footR.y} strokeWidth="3.5" />
        <line x1={pose.shoulderR.x} y1={pose.shoulderR.y} x2={pose.elbowR.x} y2={pose.elbowR.y} strokeWidth="3.8" />
        <line x1={pose.elbowR.x} y1={pose.elbowR.y} x2={pose.wristR.x} y2={pose.wristR.y} strokeWidth="3.5" />
      </g>

      {/* TORSO & HEAD (Always crisp dark stickman character in studioLight mode) */}
      <g strokeLinecap="round" strokeLinejoin="round">
        <line
          x1={hipMidX}
          y1={hipMidY}
          x2={pose.spineMid.x}
          y2={pose.spineMid.y}
          stroke={primaryLimbColor}
          className={studioLight ? '' : 'stroke-slate-900 dark:stroke-white'}
          strokeWidth="5.2"
        />
        <line
          x1={pose.spineMid.x}
          y1={pose.spineMid.y}
          x2={pose.neck.x}
          y2={pose.neck.y}
          stroke={primaryLimbColor}
          className={studioLight ? '' : 'stroke-slate-900 dark:stroke-white'}
          strokeWidth="5.4"
        />
        <line
          x1={pose.neck.x}
          y1={pose.neck.y}
          x2={pose.head.x}
          y2={pose.head.y}
          stroke={studioLight ? '#1E293B' : undefined}
          className={studioLight ? '' : 'stroke-slate-800 dark:stroke-slate-100'}
          strokeWidth="3.6"
        />
        <circle
          cx={pose.head.x}
          cy={pose.head.y}
          r="9"
          fill={headFillColor}
          stroke={primaryLimbColor}
          className={studioLight ? '' : 'fill-white dark:fill-slate-900 stroke-slate-900 dark:stroke-white'}
          strokeWidth="2.8"
        />
      </g>

      {/* NEAR-SIDE LIMBS (Left/Front crisp dark foreground layer) */}
      <g
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke={primaryLimbColor}
        className={studioLight ? '' : 'stroke-slate-900 dark:stroke-white'}
      >
        <line x1={pose.hipL.x} y1={pose.hipL.y} x2={pose.kneeL.x} y2={pose.kneeL.y} strokeWidth="4.8" />
        <line x1={pose.kneeL.x} y1={pose.kneeL.y} x2={pose.ankleL.x} y2={pose.ankleL.y} strokeWidth="4.4" />
        <line x1={pose.ankleL.x} y1={pose.ankleL.y} x2={pose.footL.x} y2={pose.footL.y} strokeWidth="3.8" />
        <line x1={pose.shoulderL.x} y1={pose.shoulderL.y} x2={pose.elbowL.x} y2={pose.elbowL.y} strokeWidth="4.4" />
        <line x1={pose.elbowL.x} y1={pose.elbowL.y} x2={pose.wristL.x} y2={pose.wristL.y} strokeWidth="4" />
      </g>

      {/* Articulated Joint Nodes */}
      <g fill={isIncorrect ? '#F59E0B' : '#1769FF'}>
        <circle cx={pose.shoulderL.x} cy={pose.shoulderL.y} r="3" />
        <circle cx={pose.elbowL.x} cy={pose.elbowL.y} r="2.6" />
        <circle cx={pose.wristL.x} cy={pose.wristL.y} r="2.6" />
        <circle cx={pose.hipL.x} cy={pose.hipL.y} r="3.2" />
        <circle cx={pose.kneeL.x} cy={pose.kneeL.y} r="2.8" />
        <circle cx={pose.ankleL.x} cy={pose.ankleL.y} r="2.5" />
      </g>

      {/* Foot / Hand Contact Anchors */}
      {showAnchors && !compact && spec.anchors.length > 0 && (
        <g>
          {spec.anchors.map((anc, i) => (
            <g key={i}>
              <circle cx={anc.x} cy={anc.y} r="3.5" fill="#16A34A" opacity="0.88" />
              {anc.label && (
                <text
                  x={anc.x}
                  y={Math.min(174, anc.y + 13)}
                  textAnchor="middle"
                  fill={anchorTextColor}
                  className={studioLight ? '' : 'fill-slate-500 dark:fill-slate-400'}
                  fontSize="7.5"
                  fontWeight="600"
                >
                  {anc.label}
                </text>
              )}
            </g>
          ))}
        </g>
      )}

      {/* Directional Motion Arrows */}
      {arrows.map((arrow, idx) => (
        <g key={idx}>
          <path
            d={renderArrowPath(arrow)}
            fill="none"
            stroke={isIncorrect ? '#F59E0B' : '#1769FF'}
            strokeWidth="2.2"
            strokeLinecap="round"
            markerEnd={`url(#${isIncorrect ? arrowWarnId : arrowId})`}
          />
          {!compact && arrow.label && (
            <text
              x={Math.max(42, Math.min(238, (arrow.x1 + arrow.x2) / 2))}
              y={Math.max(14, Math.min(168, (arrow.y1 + arrow.y2) / 2 - 7))}
              textAnchor="middle"
              fill={isIncorrect ? '#D97706' : '#1769FF'}
              fontSize="8"
              fontWeight="700"
            >
              {arrow.label}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
};

