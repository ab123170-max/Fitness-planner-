import { MuscleId } from './fitness';

export interface JointPoint {
  x: number;
  y: number;
}

/**
 * Normalized 280 x 180 SVG coordinate space.
 * Left/Right distinction uses "far" (R/back-layer) and "near" (L/front-layer)
 * so side-view, angled 3/4, and front-view stick figures remain anatomically unambiguous.
 */
export interface SkeletonPose {
  head: JointPoint;
  neck: JointPoint;
  chest: JointPoint; // ribcage / breathing center
  shoulderL: JointPoint; // near-side shoulder
  shoulderR: JointPoint; // far-side shoulder
  elbowL: JointPoint;
  elbowR: JointPoint;
  wristL: JointPoint;
  wristR: JointPoint;
  spineMid: JointPoint;
  hipL: JointPoint;
  hipR: JointPoint;
  kneeL: JointPoint;
  kneeR: JointPoint;
  ankleL: JointPoint;
  ankleR: JointPoint;
  footL: JointPoint;
  footR: JointPoint;
  /** Optional grip point indicator or barbell/handle tilt angle */
  propAngleDeg?: number;
}

export type BreathingPhase = 'inhale' | 'exhale' | 'brace';

export interface MotionArrow {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  curved?: boolean;
  sweep?: 0 | 1;
  label?: string;
}

export interface FootAnchor {
  x: number;
  y: number;
  label?: string;
}

export type AnimationPropType =
  | 'none'
  | 'floor_mat'
  | 'water_lane'
  | 'barbell'
  | 'ez_bar'
  | 'dumbbells'
  | 'bench_flat'
  | 'bench_incline'
  | 'bench_decline'
  | 'pullup_bar'
  | 'dip_bars'
  | 'resistance_band_low'
  | 'resistance_band_mid'
  | 'resistance_band_high'
  | 'resistance_band_hands'
  | 'step_box'
  | 'jump_rope'
  | 'treadmill'
  | 'cardio_bike'
  | 'rowing_erg'
  | 'stair_climber'
  | 'heavy_bag_target'
  | 'wall_frame'
  | 'chest_press_machine'
  | 'incline_press_machine'
  | 'decline_press_machine'
  | 'pec_deck_machine'
  | 'cable_crossover'
  | 'cable_high'
  | 'cable_mid'
  | 'cable_low'
  | 'smith_bench'
  | 'smith_squat'
  | 'lat_pulldown_machine'
  | 'seated_row_machine'
  | 'chest_supported_row'
  | 'tbar_row_machine'
  | 'assisted_pullup_machine'
  | 'back_extension_machine'
  | 'shoulder_press_machine'
  | 'lateral_raise_machine'
  | 'biceps_curl_machine'
  | 'preacher_bench'
  | 'triceps_machine'
  | 'leg_extension_machine'
  | 'leg_press_sled'
  | 'hack_squat_sled'
  | 'leg_curl_seated'
  | 'leg_curl_lying'
  | 'leg_curl_standing'
  | 'hip_thrust_machine'
  | 'glute_kickback_machine'
  | 'abduction_machine'
  | 'calf_machine_standing'
  | 'calf_machine_seated'
  | 'ab_crunch_machine'
  | 'rotary_torso_machine'
  | 'captains_chair'
  | 'roman_chair'
  | 'grip_trainer';

export interface AnimationPhaseCue {
  id: 'start' | 'posture' | 'init' | 'peak' | 'return' | 'breathe';
  title: string;
  cue: string;
  breathing: BreathingPhase;
  /** Progress value t in [0, 1] along the cycle where this phase peaks */
  targetProgress: number;
}

export interface ExerciseAnimationSpec {
  exerciseId: string;
  viewAngle: 'side' | 'front' | 'three-quarter';
  propType: AnimationPropType;
  /** Primary cycle keyframes: t=0 (start), t=0.35 (init), t=0.65 (peak), t=1 (return) */
  startPose: SkeletonPose;
  initPose: SkeletonPose;
  peakPose: SkeletonPose;
  /** Dedicated incorrect posture demonstrating real mistake */
  incorrectPose: SkeletonPose;
  incorrectTitle: string;
  incorrectReason: string;
  correctTitle: string;
  correctReason: string;
  /** Ground / floor Y coordinate in 280x180 space */
  groundY: number;
  /** Foot / hand contact anchors to render stability dots */
  anchors: FootAnchor[];
  /** Primary motion direction arrows during initiation/execution */
  startArrows: MotionArrow[];
  midArrows: MotionArrow[];
  endArrows: MotionArrow[];
  /** Breathing instructions across concentric vs eccentric phases */
  concentricBreath: BreathingPhase;
  eccentricBreath: BreathingPhase;
  breathSummary: string;
  /** Highlighted stabilizer muscle IDs beyond primary/secondary */
  stabilizerMuscleIds: MuscleId[];
  /** 6 ordered animation cues matching the user's 6 required phases */
  phases: AnimationPhaseCue[];
  /** Optional alignment guide line text */
  alignmentCue: string;
  /** Cycle duration in ms at 1x speed */
  cycleMs: number;
  /** Machine-specific setup overlay note if applicable */
  machineSetupCue?: string;
}
