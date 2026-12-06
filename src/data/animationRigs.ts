import {
  AnimationPhaseCue,
  AnimationPropType,
  BreathingPhase,
  ExerciseAnimationSpec,
  FootAnchor,
  JointPoint,
  MotionArrow,
  SkeletonPose,
} from '../types/animation';
import { MuscleId } from '../types/fitness';

export const deg2rad = (deg: number): number => (deg * Math.PI) / 180;

export const pt = (x: number, y: number): JointPoint => ({
  x: Number(x.toFixed(1)),
  y: Number(y.toFixed(1)),
});

/**
 * Forward kinematics helper: angleDeg = 0 points straight RIGHT (+X),
 * 90 points straight DOWN (+Y), -90 points UP (-Y), 180 points LEFT (-X).
 */
export const limbEnd = (origin: JointPoint, length: number, angleDeg: number): JointPoint =>
  pt(origin.x + Math.cos(deg2rad(angleDeg)) * length, origin.y + Math.sin(deg2rad(angleDeg)) * length);

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const lerpPt = (a: JointPoint, b: JointPoint, t: number): JointPoint => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
});

export const easeInOut = (t: number): number =>
  t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

export function interpolatePose(a: SkeletonPose, b: SkeletonPose, rawT: number): SkeletonPose {
  const t = Math.max(0, Math.min(1, rawT));
  return {
    head: lerpPt(a.head, b.head, t),
    neck: lerpPt(a.neck, b.neck, t),
    chest: lerpPt(a.chest, b.chest, t),
    shoulderL: lerpPt(a.shoulderL, b.shoulderL, t),
    shoulderR: lerpPt(a.shoulderR, b.shoulderR, t),
    elbowL: lerpPt(a.elbowL, b.elbowL, t),
    elbowR: lerpPt(a.elbowR, b.elbowR, t),
    wristL: lerpPt(a.wristL, b.wristL, t),
    wristR: lerpPt(a.wristR, b.wristR, t),
    spineMid: lerpPt(a.spineMid, b.spineMid, t),
    hipL: lerpPt(a.hipL, b.hipL, t),
    hipR: lerpPt(a.hipR, b.hipR, t),
    kneeL: lerpPt(a.kneeL, b.kneeL, t),
    kneeR: lerpPt(a.kneeR, b.kneeR, t),
    ankleL: lerpPt(a.ankleL, b.ankleL, t),
    ankleR: lerpPt(a.ankleR, b.ankleR, t),
    footL: lerpPt(a.footL, b.footL, t),
    footR: lerpPt(a.footR, b.footR, t),
    propAngleDeg:
      a.propAngleDeg !== undefined && b.propAngleDeg !== undefined
        ? lerp(a.propAngleDeg, b.propAngleDeg, t)
        : a.propAngleDeg ?? b.propAngleDeg,
  };
}

export interface SampledCycleFrame {
  pose: SkeletonPose;
  activePhaseIndex: number; // 0..5
  activePhase: AnimationPhaseCue;
  breathing: BreathingPhase;
  /** 0..1 ribcage visual expansion for breathing ring */
  breathScale: number;
  /** 0..1 movement intensity along concentric stroke */
  effortLevel: number;
  /** Which directional arrows are active */
  arrowStage: 'start' | 'mid' | 'end';
}

export function sampleExerciseCycle(spec: ExerciseAnimationSpec, rawProgress: number): SampledCycleFrame {
  const p = ((rawProgress % 1) + 1) % 1;
  let pose: SkeletonPose;
  let activePhaseIndex = 0;
  let effortLevel = 0;
  let arrowStage: 'start' | 'mid' | 'end' = 'start';
  let breathing: BreathingPhase = 'brace';

  if (p < 0.12) {
    // Phase 0: Starting Position
    pose = spec.startPose;
    activePhaseIndex = 0;
    effortLevel = 0.05;
    arrowStage = 'start';
    breathing = spec.eccentricBreath;
  } else if (p < 0.24) {
    // Phase 1: Correct Body Posture & Brace
    pose = interpolatePose(spec.startPose, spec.initPose, easeInOut((p - 0.12) / 0.12) * 0.22);
    activePhaseIndex = 1;
    effortLevel = 0.2;
    arrowStage = 'start';
    breathing = 'brace';
  } else if (p < 0.45) {
    // Phase 2: Movement Initiation
    const k = easeInOut((p - 0.24) / 0.21);
    pose = interpolatePose(
      interpolatePose(spec.startPose, spec.initPose, 0.22),
      spec.initPose,
      k
    );
    activePhaseIndex = 2;
    effortLevel = 0.35 + k * 0.35;
    arrowStage = 'mid';
    breathing = spec.concentricBreath;
  } else if (p < 0.68) {
    // Phase 3: Complete Movement (peak contraction)
    const k = Math.min(1, easeInOut((p - 0.45) / 0.14));
    pose = interpolatePose(spec.initPose, spec.peakPose, k);
    activePhaseIndex = 3;
    effortLevel = 0.75 + k * 0.25;
    arrowStage = 'mid';
    breathing = spec.concentricBreath;
  } else if (p < 0.90) {
    // Phase 4: Return to Start (eccentric control)
    const k = easeInOut((p - 0.68) / 0.22);
    pose = interpolatePose(spec.peakPose, spec.startPose, k);
    activePhaseIndex = 4;
    effortLevel = 0.9 - k * 0.75;
    arrowStage = 'end';
    breathing = spec.eccentricBreath;
  } else {
    // Phase 5: Breath Reset & Posture Check
    pose = spec.startPose;
    activePhaseIndex = 5;
    effortLevel = 0.08;
    arrowStage = 'start';
    breathing = spec.eccentricBreath === 'inhale' ? 'exhale' : 'inhale';
  }

  // Breathing pulse curve: inhale expands chest (1.0 -> 1.26), exhale contracts (1.0 -> 0.86)
  const breathWave = Math.sin(p * Math.PI * 2);
  const breathScale =
    breathing === 'inhale'
      ? 1.12 + 0.14 * Math.abs(breathWave)
      : breathing === 'exhale'
      ? 0.92 - 0.08 * Math.abs(breathWave)
      : 1.05;

  const activePhase = spec.phases[activePhaseIndex] || spec.phases[0];
  return {
    pose,
    activePhaseIndex,
    activePhase,
    breathing,
    breathScale,
    effortLevel,
    arrowStage,
  };
}

/**
 * Side-view bipedal pose builder from hip center upward & downward.
 * torsoDeg: -90 = upright vertical, 0 = horizontal forward hinge.
 */
export interface SidePoseParams {
  hipX?: number;
  hipY?: number;
  torsoDeg?: number;
  torsoLen?: number;
  thighLDeg?: number;
  shinLDeg?: number;
  footLDeg?: number;
  thighRDeg?: number;
  shinRDeg?: number;
  footRDeg?: number;
  upperArmLDeg?: number;
  forearmLDeg?: number;
  upperArmRDeg?: number;
  forearmRDeg?: number;
  headTiltDeg?: number;
  propAngleDeg?: number;
}

export function buildSidePose(p: SidePoseParams = {}): SkeletonPose {
  const hipX = p.hipX ?? 140;
  const hipY = p.hipY ?? 102;
  const torsoDeg = p.torsoDeg ?? -90;
  const torsoLen = p.torsoLen ?? 44;

  const hipCenter = pt(hipX, hipY);
  const hipL = pt(hipX + 2, hipY);
  const hipR = pt(hipX - 2, hipY);

  const spineMid = limbEnd(hipCenter, torsoLen * 0.48, torsoDeg);
  const neck = limbEnd(hipCenter, torsoLen, torsoDeg);
  const chest = limbEnd(hipCenter, torsoLen * 0.72, torsoDeg);

  const headAngle = p.headTiltDeg ?? torsoDeg - 2;
  const head = limbEnd(neck, 13, headAngle);

  const shoulderOffset = 3;
  const shoulderL = pt(neck.x + shoulderOffset, neck.y + 4);
  const shoulderR = pt(neck.x - shoulderOffset, neck.y + 3);

  const elbowL = limbEnd(shoulderL, 23, p.upperArmLDeg ?? 95);
  const wristL = limbEnd(elbowL, 21, p.forearmLDeg ?? 85);

  const elbowR = limbEnd(shoulderR, 23, p.upperArmRDeg ?? p.upperArmLDeg ?? 95);
  const wristR = limbEnd(elbowR, 21, p.forearmRDeg ?? p.forearmLDeg ?? 85);

  const kneeL = limbEnd(hipL, 29, p.thighLDeg ?? 90);
  const ankleL = limbEnd(kneeL, 29, p.shinLDeg ?? 90);
  const footL = limbEnd(ankleL, 10, p.footLDeg ?? 0);

  const kneeR = limbEnd(hipR, 29, p.thighRDeg ?? p.thighLDeg ?? 90);
  const ankleR = limbEnd(kneeR, 29, p.shinRDeg ?? p.shinLDeg ?? 90);
  const footR = limbEnd(ankleR, 10, p.footRDeg ?? p.footLDeg ?? 0);

  return {
    head,
    neck,
    chest,
    shoulderL,
    shoulderR,
    elbowL,
    elbowR,
    wristL,
    wristR,
    spineMid,
    hipL,
    hipR,
    kneeL,
    kneeR,
    ankleL,
    ankleR,
    footL,
    footR,
    propAngleDeg: p.propAngleDeg,
  };
}

/**
 * Front-view anatomical skeleton builder. Left side of figure = viewer's left (x < cx),
 * Right side of figure = viewer's right (x > cx).
 */
export interface FrontPoseParams {
  cx?: number;
  hipY?: number;
  torsoLen?: number;
  torsoLeanDeg?: number; // -90 is straight up
  shoulderSpread?: number;
  hipSpread?: number;
  upperArmLDeg?: number;
  forearmLDeg?: number;
  upperArmRDeg?: number;
  forearmRDeg?: number;
  thighLDeg?: number;
  shinLDeg?: number;
  thighRDeg?: number;
  shinRDeg?: number;
  headShiftX?: number;
  headShiftY?: number;
  propAngleDeg?: number;
}

export function buildFrontPose(p: FrontPoseParams = {}): SkeletonPose {
  const cx = p.cx ?? 140;
  const hipY = p.hipY ?? 98;
  const torsoLen = p.torsoLen ?? 44;
  const torsoLeanDeg = p.torsoLeanDeg ?? -90;
  const shSpread = p.shoulderSpread ?? 16;
  const hipSpread = p.hipSpread ?? 9;

  const hipCenter = pt(cx, hipY);
  const hipL = pt(cx - hipSpread, hipY);
  const hipR = pt(cx + hipSpread, hipY);

  const spineMid = limbEnd(hipCenter, torsoLen * 0.48, torsoLeanDeg);
  const chest = limbEnd(hipCenter, torsoLen * 0.72, torsoLeanDeg);
  const neck = limbEnd(hipCenter, torsoLen, torsoLeanDeg);
  const headBase = limbEnd(neck, 13, torsoLeanDeg);
  const head = pt(headBase.x + (p.headShiftX ?? 0), headBase.y + (p.headShiftY ?? 0));

  const shoulderL = pt(neck.x - shSpread, neck.y + 4);
  const shoulderR = pt(neck.x + shSpread, neck.y + 4);

  const elbowL = limbEnd(shoulderL, 22, p.upperArmLDeg ?? 108);
  const wristL = limbEnd(elbowL, 21, p.forearmLDeg ?? 96);

  const elbowR = limbEnd(shoulderR, 22, p.upperArmRDeg ?? 72);
  const wristR = limbEnd(elbowR, 21, p.forearmRDeg ?? 84);

  const kneeL = limbEnd(hipL, 29, p.thighLDeg ?? 94);
  const ankleL = limbEnd(kneeL, 29, p.shinLDeg ?? 92);
  const footL = pt(ankleL.x - 8, ankleL.y + 3);

  const kneeR = limbEnd(hipR, 29, p.thighRDeg ?? 86);
  const ankleR = limbEnd(kneeR, 29, p.shinRDeg ?? 88);
  const footR = pt(ankleR.x + 8, ankleR.y + 3);

  return {
    head,
    neck,
    chest,
    shoulderL,
    shoulderR,
    elbowL,
    elbowR,
    wristL,
    wristR,
    spineMid,
    hipL,
    hipR,
    kneeL,
    kneeR,
    ankleL,
    ankleR,
    footL,
    footR,
    propAngleDeg: p.propAngleDeg,
  };
}

/**
 * Push-up / Plank / Supine / Prone pose builder anchored by shoulder & hip positions.
 */
export interface HorizontalPoseParams {
  shoulderX: number;
  shoulderY: number;
  hipX: number;
  hipY: number;
  ankleX: number;
  ankleY: number;
  kneeX?: number;
  kneeY?: number;
  elbowX?: number;
  elbowY?: number;
  wristX: number;
  wristY: number;
  headOffsetX?: number;
  headOffsetY?: number;
  footDirX?: number;
  propAngleDeg?: number;
}

export function buildHorizontalPose(p: HorizontalPoseParams): SkeletonPose {
  const shoulderL = pt(p.shoulderX, p.shoulderY);
  const shoulderR = pt(p.shoulderX - 3, p.shoulderY - 2);
  const hipL = pt(p.hipX, p.hipY);
  const hipR = pt(p.hipX - 2, p.hipY - 1);
  const spineMid = pt((p.shoulderX + p.hipX) / 2, (p.shoulderY + p.hipY) / 2);
  const chest = pt(lerp(p.hipX, p.shoulderX, 0.72), lerp(p.hipY, p.shoulderY, 0.72));
  const neck = pt(p.shoulderX + (p.shoulderX >= p.hipX ? 6 : -6), p.shoulderY - 3);
  const head = pt(neck.x + (p.headOffsetX ?? (p.shoulderX >= p.hipX ? 11 : -11)), neck.y + (p.headOffsetY ?? -2));

  const kneeX = p.kneeX ?? (p.hipX + p.ankleX) / 2;
  const kneeY = p.kneeY ?? (p.hipY + p.ankleY) / 2;
  const elbowX = p.elbowX ?? (p.shoulderX + p.wristX) / 2;
  const elbowY = p.elbowY ?? (p.shoulderY + p.wristY) / 2;

  const wristL = pt(p.wristX, p.wristY);
  const wristR = pt(p.wristX - 4, p.wristY - 2);
  const elbowL = pt(elbowX, elbowY);
  const elbowR = pt(elbowX - 3, elbowY - 2);

  const kneeL = pt(kneeX, kneeY);
  const kneeR = pt(kneeX - 3, kneeY - 1);
  const ankleL = pt(p.ankleX, p.ankleY);
  const ankleR = pt(p.ankleX - 3, p.ankleY - 1);
  const footDir = p.footDirX ?? (p.ankleX >= p.hipX ? 7 : -7);

  return {
    head,
    neck,
    chest,
    shoulderL,
    shoulderR,
    elbowL,
    elbowR,
    wristL,
    wristR,
    spineMid,
    hipL,
    hipR,
    kneeL,
    kneeR,
    ankleL,
    ankleR,
    footL: pt(ankleL.x + footDir, ankleL.y + 4),
    footR: pt(ankleR.x + footDir, ankleR.y + 3),
    propAngleDeg: p.propAngleDeg,
  };
}

export interface SpecBuilderInput {
  exerciseId: string;
  viewAngle?: 'side' | 'front' | 'three-quarter';
  propType: AnimationPropType;
  startPose: SkeletonPose;
  initPose: SkeletonPose;
  peakPose: SkeletonPose;
  incorrectPose: SkeletonPose;
  incorrectTitle: string;
  incorrectReason: string;
  correctTitle: string;
  correctReason: string;
  groundY?: number;
  anchors?: FootAnchor[];
  startArrows?: MotionArrow[];
  midArrows?: MotionArrow[];
  endArrows?: MotionArrow[];
  concentricBreath?: BreathingPhase;
  eccentricBreath?: BreathingPhase;
  breathSummary: string;
  stabilizerMuscleIds: MuscleId[];
  alignmentCue: string;
  cycleMs?: number;
  machineSetupCue?: string;
  customPhaseCues?: Partial<Record<AnimationPhaseCue['id'], string>>;
}

export function createExerciseSpec(input: SpecBuilderInput): ExerciseAnimationSpec {
  const concentric = input.concentricBreath ?? 'exhale';
  const eccentric = input.eccentricBreath ?? 'inhale';
  const custom = input.customPhaseCues || {};

  const phases: AnimationPhaseCue[] = [
    {
      id: 'start',
      title: 'Starting Position',
      cue: custom.start || input.correctReason,
      breathing: eccentric,
      targetProgress: 0.06,
    },
    {
      id: 'posture',
      title: 'Body Posture & Brace',
      cue: custom.posture || input.alignmentCue,
      breathing: 'brace',
      targetProgress: 0.18,
    },
    {
      id: 'init',
      title: 'Movement Initiation',
      cue: custom.init || 'Initiate smoothly with target muscle tension—avoid jerking momentum.',
      breathing: concentric,
      targetProgress: 0.36,
    },
    {
      id: 'peak',
      title: 'Complete Movement',
      cue: custom.peak || 'Reach full controlled range of motion and briefly squeeze target muscles.',
      breathing: concentric,
      targetProgress: 0.58,
    },
    {
      id: 'return',
      title: 'Return to Start',
      cue: custom.return || 'Lower or return along the exact path under full eccentric control.',
      breathing: eccentric,
      targetProgress: 0.8,
    },
    {
      id: 'breathe',
      title: 'Breathing & Reset',
      cue: custom.breathe || input.breathSummary,
      breathing: eccentric === 'inhale' ? 'exhale' : 'inhale',
      targetProgress: 0.94,
    },
  ];

  return {
    exerciseId: input.exerciseId,
    viewAngle: input.viewAngle ?? 'side',
    propType: input.propType,
    startPose: input.startPose,
    initPose: input.initPose,
    peakPose: input.peakPose,
    incorrectPose: input.incorrectPose,
    incorrectTitle: input.incorrectTitle,
    incorrectReason: input.incorrectReason,
    correctTitle: input.correctTitle,
    correctReason: input.correctReason,
    groundY: input.groundY ?? 158,
    anchors: input.anchors ?? [],
    startArrows: input.startArrows ?? [],
    midArrows: input.midArrows ?? [],
    endArrows: input.endArrows ?? [],
    concentricBreath: concentric,
    eccentricBreath: eccentric,
    breathSummary: input.breathSummary,
    stabilizerMuscleIds: input.stabilizerMuscleIds,
    phases,
    alignmentCue: input.alignmentCue,
    cycleMs: input.cycleMs ?? 3400,
    machineSetupCue: input.machineSetupCue,
  };
}
