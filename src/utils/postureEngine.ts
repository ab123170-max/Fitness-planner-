import { Exercise, PlankVariationId } from '../types/fitness';
import {
  CameraGuidanceSpec,
  FramingStatus,
  LiveFeedbackMessage,
  MeasuredJointAngle,
  NormalizedLandmark,
  PostureEvaluationState,
  RepPhase,
  TrackingArchetype,
} from '../types/liveTraining';

// MediaPipe Pose Landmark indices
export const LM = {
  NOSE: 0,
  EAR_L: 7,
  EAR_R: 8,
  SHOULDER_L: 11,
  SHOULDER_R: 12,
  ELBOW_L: 13,
  ELBOW_R: 14,
  WRIST_L: 15,
  WRIST_R: 16,
  HIP_L: 23,
  HIP_R: 24,
  KNEE_L: 25,
  KNEE_R: 26,
  ANKLE_L: 27,
  ANKLE_R: 28,
  HEEL_L: 29,
  HEEL_R: 30,
  FOOT_L: 31,
  FOOT_R: 32,
} as const;

export function resolvePlankVariation(
  exercise: Exercise,
  override?: PlankVariationId | null
): PlankVariationId | null {
  if (override) return override;
  const id = exercise.id.toLowerCase();
  if (id === 'cal-planks') return 'forearm_plank';
  if (id === 'core-high-plank') return 'high_plank';
  if (id === 'core-side-planks') return 'side_plank_left';
  if (id === 'core-reverse-plank') return 'reverse_plank';
  if (id === 'core-shoulder-tap-plank') return 'shoulder_tap_plank';
  if (id === 'core-plank-up-down') return 'plank_up_down';
  if (id === 'core-knee-plank') return 'knee_plank';
  return null;
}

export interface BiomechanicsProfile {
  archetype: TrackingArchetype;
  isIsometric: boolean;
  plankSubType?: PlankVariationId;
  skipAnkleFramingCheck?: boolean;
  cameraGuidance: CameraGuidanceSpec;
  targetCycleMs: number;
  repLabel: string;
}

export function getExerciseBiomechanicsProfile(
  exercise: Exercise,
  plankOverride?: PlankVariationId | null
): BiomechanicsProfile {
  const id = exercise.id.toLowerCase();
  const name = exercise.name.toLowerCase();
  const diagram = exercise.diagramType;
  const plankSubType = resolvePlankVariation(exercise, plankOverride);

  // 0. Dynamic Plank Variations (Repetition Counter via Camera)
  if (plankSubType === 'shoulder_tap_plank' || plankSubType === 'plank_up_down') {
    const isShoulderTap = plankSubType === 'shoulder_tap_plank';
    return {
      archetype: 'plank_dynamic',
      isIsometric: false,
      plankSubType,
      repLabel: isShoulderTap ? 'Completed Taps' : 'Completed Reps',
      targetCycleMs: isShoulderTap ? 2100 : 2400,
      cameraGuidance: {
        recommendedAngle: isShoulderTap ? '45° Front-Side Angle' : 'Side View',
        phoneHeight: 'Low floor height (30–50 cm off the ground)',
        distanceMeters: '1.8–2.5 m (6–8 ft) back',
        framingTip: isShoulderTap
          ? 'Angle slightly toward your front so both hands, shoulders, and hips stay visible.'
          : 'Position sideways so elbows, shoulders, hips, and ankles stay framed.',
        requiredRegions: ['upper', 'torso', 'lower'],
      },
    };
  }

  // 1. Isometric / Hold exercises (Static Planks + General Holds)
  if (
    plankSubType !== null ||
    diagram === 'plank' ||
    id.includes('plank') ||
    id.includes('dead-hang') ||
    id.includes('superman') ||
    id.includes('wall-sit') ||
    id.includes('chin-tuck') ||
    (exercise.category === 'Flexibility' && !name.includes('circle') && !name.includes('cat-cow'))
  ) {
    const isSidePlank =
      plankSubType === 'side_plank_left' ||
      plankSubType === 'side_plank_right' ||
      id.includes('side-plank');
    const isKneePlank = plankSubType === 'knee_plank';
    const isSeatedUpper =
      exercise.majorGroup === 'Neck' || id.includes('shoulder-stretch') || id.includes('chest-stretch');
    return {
      archetype: 'plank',
      isIsometric: true,
      plankSubType: plankSubType ?? undefined,
      skipAnkleFramingCheck: isKneePlank,
      repLabel: 'Hold Time (s)',
      targetCycleMs: 2800,
      cameraGuidance: {
        recommendedAngle: isSidePlank || isSeatedUpper ? 'Front View' : 'Side View',
        phoneHeight: isSeatedUpper
          ? 'Chest / shoulder height on a stable surface'
          : 'Low floor height (30–50 cm off the ground)',
        distanceMeters: '1.8–2.5 m (6–8 ft) back',
        framingTip: isSeatedUpper
          ? 'Keep head, shoulders, arms, and hips centered in frame.'
          : isKneePlank
          ? 'Keep head, shoulders, hips, and grounded knees clearly visible.'
          : 'Show your full horizontal body from head to heels.',
        requiredRegions: isSeatedUpper ? ['upper', 'torso'] : ['upper', 'torso', 'lower'],
      },
    };
  }

  // 2. Squats
  if (
    diagram === 'squat' ||
    id.includes('squat') ||
    id.includes('leg-press') ||
    id.includes('hack-squat') ||
    id.includes('pendulum') ||
    id.includes('thruster')
  ) {
    return {
      archetype: 'squat',
      isIsometric: false,
      repLabel: 'Squat Reps',
      targetCycleMs: 2800,
      cameraGuidance: {
        recommendedAngle: '45° Front-Side Angle',
        phoneHeight: 'Hip / waist height (80–110 cm)',
        distanceMeters: '2.0–2.6 m (6.5–8.5 ft) back',
        framingTip:
          'A 45° angle lets the tracker see both hip depth and knee alignment simultaneously.',
        requiredRegions: ['upper', 'torso', 'lower'],
      },
    };
  }

  // 3. Lunges & Step-Ups
  if (diagram === 'lunge' || id.includes('lunge') || id.includes('step-up')) {
    return {
      archetype: 'lunge',
      isIsometric: false,
      repLabel: 'Lunge Reps',
      targetCycleMs: 2800,
      cameraGuidance: {
        recommendedAngle: 'Side View',
        phoneHeight: 'Hip height on a stable shelf or tripod',
        distanceMeters: '2.0–2.6 m (6.5–8.5 ft) back',
        framingTip: 'Turn sideways so both front and rear knee bends stay fully in frame.',
        requiredRegions: ['upper', 'torso', 'lower'],
      },
    };
  }

  // 4. Push-Ups, Dips & Chest Presses
  if (
    diagram === 'pushup' ||
    diagram === 'dip' ||
    diagram === 'chest_press' ||
    id.includes('pushup') ||
    id.includes('dip') ||
    id.includes('bench-press') ||
    id.includes('chest-press') ||
    id.includes('pec-deck') ||
    id.includes('fly') ||
    id.includes('crossover')
  ) {
    const isStandingCable = id.includes('crossover') || id.includes('cable');
    return {
      archetype: 'pushup',
      isIsometric: false,
      repLabel: isStandingCable ? 'Press / Fly Reps' : 'Push-Up Reps',
      targetCycleMs: 2400,
      cameraGuidance: {
        recommendedAngle: isStandingCable ? 'Front View' : 'Side View',
        phoneHeight: isStandingCable ? 'Chest height' : 'Low floor height (30–50 cm)',
        distanceMeters: '1.8–2.4 m (6–8 ft) back',
        framingTip: isStandingCable
          ? 'Keep both arms and torso visible throughout the press or fly.'
          : 'Position your phone sideways so shoulders, hips, elbows, and ankles stay in view.',
        requiredRegions: isStandingCable ? ['upper', 'torso'] : ['upper', 'torso', 'lower'],
      },
    };
  }

  // 5. Biceps Curls & Forearm Curls
  if (diagram === 'curl' || diagram === 'forearm' || id.includes('curl')) {
    return {
      archetype: 'biceps_curl',
      isIsometric: false,
      repLabel: 'Curl Reps',
      targetCycleMs: 2400,
      cameraGuidance: {
        recommendedAngle: '45° Front-Side Angle',
        phoneHeight: 'Chest / shoulder height',
        distanceMeters: '1.5–2.2 m (5–7 ft) back',
        framingTip:
          'Angle slightly sideways so elbow swing and shoulder movement are clearly visible.',
        requiredRegions: ['upper', 'torso'],
      },
    };
  }

  // 6. Triceps Extensions & Pushdowns
  if (diagram === 'tricep_ext' || id.includes('tricep') || id.includes('pushdown') || id.includes('skull')) {
    return {
      archetype: 'triceps_ext',
      isIsometric: false,
      repLabel: 'Extension Reps',
      targetCycleMs: 2300,
      cameraGuidance: {
        recommendedAngle: 'Side View',
        phoneHeight: 'Chest height',
        distanceMeters: '1.5–2.2 m (5–7 ft) back',
        framingTip: 'Stand sideways to clearly track upper-arm stability and full elbow lockout.',
        requiredRegions: ['upper', 'torso'],
      },
    };
  }

  // 7. Shoulders (Presses, Lateral Raises, Front Raises, Face Pulls, Shrugs)
  if (diagram === 'shoulder_press' || diagram === 'shrug' || exercise.majorGroup === 'Shoulders') {
    return {
      archetype: 'shoulder_press',
      isIsometric: false,
      repLabel: 'Shoulder Reps',
      targetCycleMs: 2500,
      cameraGuidance: {
        recommendedAngle: 'Front View',
        phoneHeight: 'Chest height',
        distanceMeters: '1.6–2.3 m (5.5–7.5 ft) back',
        framingTip:
          'Face the camera directly with overhead headroom so left/right arm symmetry stays visible.',
        requiredRegions: ['upper', 'torso'],
      },
    };
  }

  // 8. Core / Sit-Ups / Crunches / Leg Raises / Glute Bridges
  if (
    diagram === 'leg_raise' ||
    diagram === 'core_twist' ||
    diagram === 'hip_thrust' ||
    exercise.majorGroup === 'Core & Abs' ||
    id.includes('hip-thrust') ||
    id.includes('glute-bridge')
  ) {
    return {
      archetype: 'situp_core',
      isIsometric: false,
      repLabel: 'Core Reps',
      targetCycleMs: 2400,
      cameraGuidance: {
        recommendedAngle: 'Side View',
        phoneHeight: 'Low floor height (35–60 cm)',
        distanceMeters: '1.8–2.4 m (6–8 ft) back',
        framingTip: 'Lie sideways relative to the camera so torso, hips, and knees stay visible.',
        requiredRegions: ['upper', 'torso', 'lower'],
      },
    };
  }

  // 9. Calves & Ankle Mobility
  if (diagram === 'calf' || diagram === 'stretch_ankle' || id.includes('calf')) {
    return {
      archetype: 'calf_ankle',
      isIsometric: false,
      repLabel: 'Calf Reps',
      targetCycleMs: 2000,
      cameraGuidance: {
        recommendedAngle: 'Side View',
        phoneHeight: 'Knee / shin height',
        distanceMeters: '1.6–2.2 m (5–7 ft) back',
        framingTip: 'Keep feet, heels, ankles, and knees clearly visible from the side.',
        requiredRegions: ['torso', 'lower'],
      },
    };
  }

  // 10. Cardio & Dynamic Conditioning (Jumping Jacks, Burpees, High Knees, Mountain Climbers, Boxing, etc.)
  if (
    exercise.majorGroup === 'Cardio & Conditioning' ||
    diagram === 'burpee' ||
    diagram === 'jump_rope' ||
    diagram === 'mountain_climber' ||
    diagram === 'running' ||
    diagram === 'walking' ||
    diagram === 'boxing' ||
    diagram === 'stair'
  ) {
    return {
      archetype: 'cardio_dynamic',
      isIsometric: false,
      repLabel: 'Cycles / Reps',
      targetCycleMs: 1400,
      cameraGuidance: {
        recommendedAngle:
          diagram === 'mountain_climber' || diagram === 'burpee' ? 'Side View' : 'Front View',
        phoneHeight:
          diagram === 'mountain_climber' ? 'Low floor height (40 cm)' : 'Waist / chest height',
        distanceMeters: '2.0–2.8 m (6.5–9 ft) back',
        framingTip: 'Ensure wide space overhead and laterally so arms and legs never leave the frame.',
        requiredRegions: ['upper', 'torso', 'lower'],
      },
    };
  }

  // 11. Back / Hinges / Pulls / Rows / Deadlifts / Mobility Dynamic
  return {
    archetype: 'hinge_row',
    isIsometric: false,
    repLabel: 'Completed Reps',
    targetCycleMs: 2600,
    cameraGuidance: {
      recommendedAngle: diagram === 'pullup' || diagram === 'chinup' ? 'Front View' : 'Side View',
      phoneHeight: 'Hip / waist height',
      distanceMeters: '1.8–2.5 m (6–8 ft) back',
      framingTip: 'Keep torso, shoulders, elbows, and hips clearly framed to check spine neutrality.',
      requiredRegions: ['upper', 'torso', 'lower'],
    },
  };
}

// ---------- Geometry Helpers ----------

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function avgPoint(a: NormalizedLandmark, b: NormalizedLandmark): NormalizedLandmark {
  return {
    x: (a.x + b.x) * 0.5,
    y: (a.y + b.y) * 0.5,
    z: (a.z + b.z) * 0.5,
    visibility: Math.min(a.visibility ?? 0.9, b.visibility ?? 0.9),
  };
}

function dist2D(a: NormalizedLandmark, b: NormalizedLandmark): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** Inner angle at joint B formed by A-B-C in degrees (0..180) */
export function angleDeg(
  a: NormalizedLandmark,
  b: NormalizedLandmark,
  c: NormalizedLandmark
): number {
  const bax = a.x - b.x;
  const bay = a.y - b.y;
  const bcx = c.x - b.x;
  const bcy = c.y - b.y;
  const mag1 = Math.hypot(bax, bay);
  const mag2 = Math.hypot(bcx, bcy);
  if (mag1 < 1e-5 || mag2 < 1e-5) return 180;
  const cos = clamp((bax * bcx + bay * bcy) / (mag1 * mag2), -1, 1);
  return (Math.acos(cos) * 180) / Math.PI;
}

/** Angle from vertical axis (0 = upright vertical, 90 = horizontal plank) */
function angleFromVerticalDeg(top: NormalizedLandmark, bottom: NormalizedLandmark): number {
  const dx = Math.abs(top.x - bottom.x);
  const dy = Math.abs(bottom.y - top.y);
  return (Math.atan2(dx, Math.max(1e-5, dy)) * 180) / Math.PI;
}

function checkFraming(
  landmarks: NormalizedLandmark[] | null,
  requiredRegions: Array<'upper' | 'torso' | 'lower'>,
  skipAnkleCheck = false
): { status: FramingStatus; primarySide: 'L' | 'R' } {
  if (!landmarks || landmarks.length < 33) {
    return { status: 'low_confidence', primarySide: 'L' };
  }

  const visL =
    ((landmarks[LM.SHOULDER_L].visibility ?? 0) +
      (landmarks[LM.HIP_L].visibility ?? 0) +
      (landmarks[LM.KNEE_L].visibility ?? 0)) /
    3;
  const visR =
    ((landmarks[LM.SHOULDER_R].visibility ?? 0) +
      (landmarks[LM.HIP_R].visibility ?? 0) +
      (landmarks[LM.KNEE_R].visibility ?? 0)) /
    3;
  const primarySide: 'L' | 'R' = visL >= visR ? 'L' : 'R';

  // Verify core visibility first
  const coreIndices: number[] = [LM.NOSE, LM.SHOULDER_L, LM.SHOULDER_R, LM.HIP_L, LM.HIP_R];
  const coreVisAvg =
    coreIndices.reduce((s, idx) => s + (landmarks[idx].visibility ?? 0), 0) / coreIndices.length;

  if (coreVisAvg < 0.42) {
    return { status: 'low_confidence', primarySide };
  }

  const checkIndices: number[] = [];
  if (requiredRegions.includes('upper')) {
    checkIndices.push(LM.NOSE, LM.SHOULDER_L, LM.SHOULDER_R);
  }
  if (requiredRegions.includes('torso')) {
    checkIndices.push(LM.HIP_L, LM.HIP_R);
  }
  if (requiredRegions.includes('lower')) {
    checkIndices.push(primarySide === 'L' ? LM.KNEE_L : LM.KNEE_R);
    if (!skipAnkleCheck) {
      checkIndices.push(primarySide === 'L' ? LM.ANKLE_L : LM.ANKLE_R);
    }
  }

  let lowCount = 0;
  let clippedEdge = false;
  for (const idx of checkIndices) {
    const lm = landmarks[idx];
    const vis = lm.visibility ?? 0;
    if (vis < 0.4) lowCount++;
    if (lm.x < 0.02 || lm.x > 0.98 || lm.y < 0.02 || lm.y > 0.985) {
      clippedEdge = true;
    }
  }

  const missingLowerAnkles =
    !skipAnkleCheck &&
    requiredRegions.includes('lower') &&
    Math.max(landmarks[LM.ANKLE_L].visibility ?? 0, landmarks[LM.ANKLE_R].visibility ?? 0) < 0.35;

  if (lowCount >= 2 || clippedEdge || missingLowerAnkles) {
    return { status: 'partial_body', primarySide };
  }

  return { status: 'ok', primarySide };
}

// ---------- Stateful Rep & Posture Analyzer Class ----------

export class ExercisePostureEngine {
  private readonly profile: BiomechanicsProfile;
  private readonly exercise: Exercise;
  private readonly plankSubType: PlankVariationId | null;

  private repCount = 0;
  private phase: RepPhase = 'ready';
  private phaseEnteredAt = 0;
  private repStartedAt = 0;
  private peakAngleReached = 180;
  private holdSeconds = 0;
  private cleanHoldStreakSeconds = 0;
  private lastTickMs = 0;
  private dynamicPlankActiveSide: 'L' | 'R' | null = null;
  private dynamicPlankSawBadAlignment = false;

  private repDurations: number[] = [];
  private repRanges: number[] = [];
  private scoreWindow: number[] = [];
  private lastCompletedNoticeAt = 0;
  private baselineCalibratedValue: number | null = null;

  constructor(exercise: Exercise, plankSubTypeOverride?: PlankVariationId | null) {
    this.exercise = exercise;
    this.profile = getExerciseBiomechanicsProfile(exercise, plankSubTypeOverride);
    this.plankSubType = this.profile.plankSubType ?? null;
  }

  public getProfile(): BiomechanicsProfile {
    return this.profile;
  }

  public getPlankSubType(): PlankVariationId | null {
    return this.plankSubType;
  }

  public resetForNewSet(): void {
    this.repCount = 0;
    this.phase = 'ready';
    this.phaseEnteredAt = 0;
    this.repStartedAt = 0;
    this.peakAngleReached = 180;
    this.holdSeconds = 0;
    this.cleanHoldStreakSeconds = 0;
    this.lastTickMs = 0;
    this.dynamicPlankActiveSide = null;
    this.dynamicPlankSawBadAlignment = false;
    this.repDurations = [];
    this.repRanges = [];
    this.scoreWindow = [];
    this.lastCompletedNoticeAt = 0;
    this.baselineCalibratedValue = null;
  }

  public evaluate(
    landmarks: NormalizedLandmark[] | null,
    nowMs: number
  ): PostureEvaluationState {
    const framing = checkFraming(
      landmarks,
      this.profile.cameraGuidance.requiredRegions,
      this.profile.skipAnkleFramingCheck
    );

    if (framing.status === 'low_confidence' || !landmarks) {
      this.lastTickMs = nowMs;
      return {
        archetype: this.profile.archetype,
        isIsometric: this.profile.isIsometric,
        repCount: this.repCount,
        holdSeconds: Math.round(this.holdSeconds),
        cleanHoldStreakSeconds: Math.round(this.cleanHoldStreakSeconds),
        phase: this.profile.isIsometric ? 'hold_paused' : this.phase,
        syncCycleProgress: 0.05,
        postureScore: null,
        consistencyScore: this.computeConsistencyScore(),
        rangeScore: this.computeRangeScore(),
        lastRepDurationMs: this.getLastRepDurationMs(),
        framingStatus: 'low_confidence',
        feedback: {
          text: 'Move into camera view.',
          severity: 'neutral',
          voiceText: 'Move into camera view',
          flaggedJointIndices: [],
        },
        measuredAngles: [],
        flaggedJoints: [],
        repJustCompleted: false,
      };
    }

    if (framing.status === 'partial_body') {
      this.lastTickMs = nowMs;
      return {
        archetype: this.profile.archetype,
        isIsometric: this.profile.isIsometric,
        repCount: this.repCount,
        holdSeconds: Math.round(this.holdSeconds),
        cleanHoldStreakSeconds: Math.round(this.cleanHoldStreakSeconds),
        phase: this.profile.isIsometric ? 'hold_paused' : this.phase,
        syncCycleProgress: 0.05,
        postureScore: null,
        consistencyScore: this.computeConsistencyScore(),
        rangeScore: this.computeRangeScore(),
        lastRepDurationMs: this.getLastRepDurationMs(),
        framingStatus: 'partial_body',
        feedback: {
          text: 'Keep your full body visible.',
          severity: 'caution',
          voiceText: 'Step back and keep your full body visible',
          flaggedJointIndices: [],
        },
        measuredAngles: [],
        flaggedJoints: [],
        repJustCompleted: false,
      };
    }

    const dtSec = this.lastTickMs > 0 ? clamp((nowMs - this.lastTickMs) / 1000, 0, 0.25) : 0;
    this.lastTickMs = nowMs;

    const side = framing.primarySide;
    const analysis = this.analyzeArchetype(landmarks, side, nowMs, dtSec);

    this.scoreWindow.push(analysis.frameScore);
    if (this.scoreWindow.length > 18) this.scoreWindow.shift();
    const smoothScore = Math.round(
      this.scoreWindow.reduce((a, b) => a + b, 0) / this.scoreWindow.length
    );

    // Show "Repetition completed." briefly right after rep completes when posture was good
    let feedback = analysis.feedback;
    if (analysis.repJustCompleted && feedback.severity === 'good') {
      this.lastCompletedNoticeAt = nowMs;
    }
    if (nowMs - this.lastCompletedNoticeAt < 1100 && feedback.severity === 'good') {
      feedback = {
        text: 'Repetition completed.',
        severity: 'good',
        voiceText: 'Repetition completed',
        flaggedJointIndices: [],
      };
    }

    return {
      archetype: this.profile.archetype,
      isIsometric: this.profile.isIsometric,
      repCount: this.repCount,
      holdSeconds: Math.floor(this.holdSeconds),
      cleanHoldStreakSeconds: Math.floor(this.cleanHoldStreakSeconds),
      phase: this.phase,
      syncCycleProgress: clamp(analysis.syncCycleProgress, 0, 1),
      postureScore: clamp(smoothScore, 0, 100),
      consistencyScore: this.computeConsistencyScore(),
      rangeScore: this.computeRangeScore(),
      lastRepDurationMs: this.getLastRepDurationMs(),
      framingStatus: 'ok',
      feedback,
      measuredAngles: analysis.measuredAngles,
      flaggedJoints: feedback.flaggedJointIndices,
      repJustCompleted: analysis.repJustCompleted,
      inStartPosition: analysis.inStartPosition,
      plankSubType: this.plankSubType ?? undefined,
    };
  }

  private getLastRepDurationMs(): number | null {
    return this.repDurations.length > 0
      ? this.repDurations[this.repDurations.length - 1]
      : null;
  }

  private computeConsistencyScore(): number | null {
    if (this.repDurations.length < 2) return null;
    const avgDur = this.repDurations.reduce((a, b) => a + b, 0) / this.repDurations.length;
    const durVar =
      this.repDurations.reduce((s, d) => s + Math.abs(d - avgDur), 0) /
      this.repDurations.length;
    const tempoConsistency = clamp(100 - (durVar / Math.max(800, avgDur)) * 120, 45, 100);

    const avgRange = this.repRanges.reduce((a, b) => a + b, 0) / this.repRanges.length;
    const rangeVar =
      this.repRanges.reduce((s, r) => s + Math.abs(r - avgRange), 0) / this.repRanges.length;
    const romConsistency = clamp(100 - rangeVar * 1.4, 45, 100);

    return Math.round((tempoConsistency + romConsistency) * 0.5);
  }

  private computeRangeScore(): number | null {
    if (this.repRanges.length === 0) return null;
    const avg = this.repRanges.reduce((a, b) => a + b, 0) / this.repRanges.length;
    return Math.round(clamp(avg, 0, 100));
  }

  private recordRep(nowMs: number, romPercent: number): boolean {
    const dur = this.repStartedAt > 0 ? nowMs - this.repStartedAt : 1600;
    // Reject micro-jitters faster than 450ms
    if (dur < 450) {
      this.phase = 'ready';
      this.phaseEnteredAt = nowMs;
      return false;
    }
    this.repCount += 1;
    this.repDurations.push(dur);
    if (this.repDurations.length > 12) this.repDurations.shift();
    this.repRanges.push(clamp(romPercent, 40, 100));
    if (this.repRanges.length > 12) this.repRanges.shift();
    this.phase = 'ready';
    this.phaseEnteredAt = nowMs;
    this.repStartedAt = 0;
    return true;
  }

  private analyzePlankAlignment(
    lm: NormalizedLandmark[],
    side: 'L' | 'R',
    plankType: PlankVariationId
  ): {
    inPlankPose: boolean;
    alignDeg: number;
    elbowDeg: number;
    neckDeviationDeg: number;
    frameScore: number;
    feedback: LiveFeedbackMessage;
    measuredAngles: MeasuredJointAngle[];
  } {
    const sIdx = side === 'L' ? LM.SHOULDER_L : LM.SHOULDER_R;
    const eIdx = side === 'L' ? LM.ELBOW_L : LM.ELBOW_R;
    const wIdx = side === 'L' ? LM.WRIST_L : LM.WRIST_R;
    const hIdx = side === 'L' ? LM.HIP_L : LM.HIP_R;
    const kIdx = side === 'L' ? LM.KNEE_L : LM.KNEE_R;
    const aIdx = side === 'L' ? LM.ANKLE_L : LM.ANKLE_R;

    const shoulder = lm[sIdx];
    const elbow = lm[eIdx];
    const wrist = lm[wIdx];
    const hip = lm[hIdx];
    const endJoint = plankType === 'knee_plank' ? lm[kIdx] : lm[aIdx];
    const nose = lm[LM.NOSE];

    const torsoLen = Math.max(0.08, dist2D(shoulder, hip));
    const spanX = Math.abs(shoulder.x - endJoint.x);
    const spanY = Math.abs(shoulder.y - endJoint.y);

    // Check horizontal-ish body orientation (standing vertical gives spanY >> spanX)
    const isHorizontalOrientation = spanX > spanY * 0.78 && dist2D(shoulder, endJoint) > 0.16;
    // Also verify upper body is supported (shoulder higher up on screen than wrist/elbow support)
    const supportY = Math.max(elbow.y, wrist.y);
    const bodyLiftedOffMat =
      plankType === 'shoulder_tap_plank' || plankType === 'plank_up_down'
        ? Math.min(lm[LM.ELBOW_L].y, lm[LM.ELBOW_R].y, lm[LM.WRIST_L].y, lm[LM.WRIST_R].y) >
          Math.min(lm[LM.SHOULDER_L].y, lm[LM.SHOULDER_R].y) - 0.04
        : supportY > shoulder.y - 0.025;

    const inPlankPose = isHorizontalOrientation && bodyLiftedOffMat;
    const alignDeg = Math.round(angleDeg(shoulder, hip, endJoint));
    const elbowDeg = Math.round(angleDeg(shoulder, elbow, wrist));

    // Signed vertical offset of hip relative to straight shoulder->ankle/knee beam (+ = hip sagging down on screen)
    const lineMidY = (shoulder.y + endJoint.y) * 0.5;
    const hipOffset = hip.y - lineMidY;

    // Shoulder stacking check relative to supporting elbow (forearm/side/knee) or wrist (high/reverse/shoulder-tap)
    const stackJoint =
      plankType === 'forearm_plank' ||
      plankType === 'knee_plank' ||
      plankType === 'side_plank_left' ||
      plankType === 'side_plank_right'
        ? elbow
        : wrist;
    const shoulderStackRatio = Math.abs(shoulder.x - stackJoint.x) / torsoLen;

    // Head/neck alignment angle relative to hip->shoulder vector (180 deg = perfectly inline)
    const neckLineDeg = Math.round(angleDeg(hip, shoulder, nose));
    const neckDeviationDeg = Math.abs(180 - neckLineDeg);

    let score = clamp(Math.round(100 - Math.max(0, 174 - alignDeg) * 1.9), 42, 100);
    let feedback: LiveFeedbackMessage = {
      text: 'Perfect posture!',
      severity: 'good',
      flaggedJointIndices: [],
    };

    if (!inPlankPose) {
      return {
        inPlankPose: false,
        alignDeg,
        elbowDeg,
        neckDeviationDeg,
        frameScore: 55,
        feedback: {
          text: 'Get into plank position to auto-start.',
          severity: 'neutral',
          flaggedJointIndices: [sIdx, hIdx],
        },
        measuredAngles: [
          {
            id: 'plank_line',
            label: 'Body Line',
            degrees: alignDeg,
            landmarkIndex: hIdx,
            status: 'caution',
          },
        ],
      };
    }

    const isSide = plankType === 'side_plank_left' || plankType === 'side_plank_right';
    if (hipOffset > 0.048) {
      score = Math.min(score, 62);
      feedback = {
        text: 'Keep your hips up.',
        severity: 'warning',
        voiceText: 'Keep your hips up',
        flaggedJointIndices: [hIdx],
      };
    } else if (hipOffset > 0.026) {
      score = Math.min(score, 74);
      feedback = {
        text: "Don't drop your hips.",
        severity: 'warning',
        voiceText: "Don't drop your hips",
        flaggedJointIndices: [hIdx],
      };
    } else if (hipOffset < -0.036 || alignDeg < 160) {
      score = Math.min(score, 70);
      feedback = {
        text: 'Keep your back straight.',
        severity: 'warning',
        voiceText: 'Keep your back straight',
        flaggedJointIndices: [hIdx, sIdx],
      };
    } else if (
      (isSide && Math.abs(lm[LM.SHOULDER_L].x - lm[LM.SHOULDER_R].x) > torsoLen * 0.42) ||
      (!isSide && plankType !== 'shoulder_tap_plank' && shoulderStackRatio > 0.46)
    ) {
      score = Math.min(score, 78);
      feedback = {
        text: 'Align your shoulders.',
        severity: 'caution',
        voiceText: 'Align your shoulders over your support arm',
        flaggedJointIndices: [sIdx, eIdx],
      };
    } else if (neckDeviationDeg > 42) {
      score = Math.min(score, 80);
      feedback = {
        text: 'Keep your neck neutral.',
        severity: 'caution',
        voiceText: 'Keep your neck neutral in line with your spine',
        flaggedJointIndices: [LM.NOSE, sIdx],
      };
    }

    return {
      inPlankPose,
      alignDeg,
      elbowDeg,
      neckDeviationDeg,
      frameScore: score,
      feedback,
      measuredAngles: [
        {
          id: 'plank_line',
          label: 'Body Line',
          degrees: alignDeg,
          landmarkIndex: hIdx,
          status: alignDeg >= 162 && hipOffset <= 0.026 && hipOffset >= -0.036 ? 'good' : 'warning',
        },
        {
          id: 'shoulder_stack',
          label: plankType === 'plank_up_down' ? 'Elbow' : 'Neck Line',
          degrees: plankType === 'plank_up_down' ? elbowDeg : neckLineDeg,
          landmarkIndex: plankType === 'plank_up_down' ? eIdx : sIdx,
          status:
            plankType === 'plank_up_down'
              ? elbowDeg >= 148 || elbowDeg <= 115
                ? 'good'
                : 'caution'
              : neckDeviationDeg <= 42
              ? 'good'
              : 'caution',
        },
      ],
    };
  }

  private analyzeArchetype(
    lm: NormalizedLandmark[],
    side: 'L' | 'R',
    nowMs: number,
    dtSec: number
  ): {
    frameScore: number;
    syncCycleProgress: number;
    measuredAngles: MeasuredJointAngle[];
    feedback: LiveFeedbackMessage;
    repJustCompleted: boolean;
    inStartPosition?: boolean;
  } {
    const sIdx = side === 'L' ? LM.SHOULDER_L : LM.SHOULDER_R;
    const eIdx = side === 'L' ? LM.ELBOW_L : LM.ELBOW_R;
    const wIdx = side === 'L' ? LM.WRIST_L : LM.WRIST_R;
    const hIdx = side === 'L' ? LM.HIP_L : LM.HIP_R;
    const kIdx = side === 'L' ? LM.KNEE_L : LM.KNEE_R;
    const aIdx = side === 'L' ? LM.ANKLE_L : LM.ANKLE_R;

    const shoulder = lm[sIdx];
    const elbow = lm[eIdx];
    const wrist = lm[wIdx];
    const hip = lm[hIdx];
    const knee = lm[kIdx];
    const ankle = lm[aIdx];

    const midShoulder = avgPoint(lm[LM.SHOULDER_L], lm[LM.SHOULDER_R]);
    const midHip = avgPoint(lm[LM.HIP_L], lm[LM.HIP_R]);
    const midAnkle = avgPoint(lm[LM.ANKLE_L], lm[LM.ANKLE_R]);

    switch (this.profile.archetype) {
      case 'squat': {
        const kneeDeg = Math.round(angleDeg(hip, knee, ankle));
        const backLeanDeg = Math.round(angleFromVerticalDeg(shoulder, hip));
        // Frontal knee alignment check (valgus inward collapse relative to ankle/hip)
        const kneeSpread = Math.abs(lm[LM.KNEE_L].x - lm[LM.KNEE_R].x);
        const ankleSpread = Math.abs(lm[LM.ANKLE_L].x - lm[LM.ANKLE_R].x);
        const facingFrontish = ankleSpread > 0.08;
        const kneeCave = facingFrontish && kneeSpread < ankleSpread * 0.72 && kneeDeg < 145;

        let repJustCompleted = false;
        if (this.phase === 'ready' && kneeDeg < 145) {
          this.phase = 'eccentric';
          this.phaseEnteredAt = nowMs;
          this.repStartedAt = nowMs;
          this.peakAngleReached = kneeDeg;
        }
        if (this.phase === 'eccentric') {
          this.peakAngleReached = Math.min(this.peakAngleReached, kneeDeg);
          if (kneeDeg < 110) {
            this.phase = 'peak';
            this.phaseEnteredAt = nowMs;
          } else if (kneeDeg > 162 && nowMs - this.phaseEnteredAt > 300) {
            // Aborted shallow squat — do not count
            this.phase = 'ready';
          }
        } else if (this.phase === 'peak') {
          this.peakAngleReached = Math.min(this.peakAngleReached, kneeDeg);
          if (kneeDeg > 118) {
            this.phase = 'concentric';
            this.phaseEnteredAt = nowMs;
          }
        }
        if (this.phase === 'concentric' && kneeDeg >= 156) {
          const romPct = clamp(((165 - this.peakAngleReached) / 75) * 100, 50, 100);
          repJustCompleted = this.recordRep(nowMs, romPct);
        }

        // Real posture score & specific cue
        let score = 96;
        let feedback: LiveFeedbackMessage = {
          text: 'Correct posture.',
          severity: 'good',
          flaggedJointIndices: [],
        };

        if (backLeanDeg > 46) {
          score -= clamp((backLeanDeg - 44) * 1.4, 12, 35);
          feedback = {
            text: 'Keep your back straight.',
            severity: 'warning',
            voiceText: 'Keep your back straight and chest up',
            flaggedJointIndices: [sIdx, hIdx],
          };
        } else if (kneeCave) {
          score -= 22;
          feedback = {
            text: 'Maintain your balance.',
            severity: 'warning',
            voiceText: 'Maintain your balance and keep your knees aligned over your toes',
            flaggedJointIndices: [LM.KNEE_L, LM.KNEE_R],
          };
        } else if (this.phase === 'eccentric' && kneeDeg > 112 && nowMs - this.phaseEnteredAt > 850) {
          score -= 14;
          feedback = {
            text: 'Lower your body further.',
            severity: 'caution',
            voiceText: 'Lower your body further until your thighs are parallel',
            flaggedJointIndices: [hIdx, kIdx],
          };
        } else if (this.repDurations.length > 0 && this.repDurations[this.repDurations.length - 1] < 900) {
          score -= 10;
          feedback = {
            text: 'Do not rush.',
            severity: 'caution',
            voiceText: 'Control your movement and do not rush',
            flaggedJointIndices: [],
          };
        }

        const syncCycle = clamp((168 - kneeDeg) / 78, 0, 1) * 0.55;
        return {
          frameScore: clamp(Math.round(score), 40, 100),
          syncCycleProgress: this.phase === 'concentric' ? 1 - syncCycle : syncCycle,
          measuredAngles: [
            {
              id: 'knee',
              label: 'Knee',
              degrees: kneeDeg,
              landmarkIndex: kIdx,
              status: kneeCave ? 'warning' : kneeDeg < 110 ? 'good' : 'caution',
            },
            {
              id: 'torso',
              label: 'Back Lean',
              degrees: backLeanDeg,
              landmarkIndex: hIdx,
              status: backLeanDeg > 46 ? 'warning' : 'good',
            },
          ],
          feedback,
          repJustCompleted,
        };
      }

      case 'lunge': {
        const kneeL = Math.round(angleDeg(lm[LM.HIP_L], lm[LM.KNEE_L], lm[LM.ANKLE_L]));
        const kneeR = Math.round(angleDeg(lm[LM.HIP_R], lm[LM.KNEE_R], lm[LM.ANKLE_R]));
        const leadKnee = Math.min(kneeL, kneeR);
        const leadIdx = kneeL <= kneeR ? LM.KNEE_L : LM.KNEE_R;
        const torsoLean = Math.round(angleFromVerticalDeg(midShoulder, midHip));

        let repJustCompleted = false;
        if (this.phase === 'ready' && leadKnee < 146) {
          this.phase = 'eccentric';
          this.phaseEnteredAt = nowMs;
          this.repStartedAt = nowMs;
          this.peakAngleReached = leadKnee;
        }
        if (this.phase === 'eccentric') {
          this.peakAngleReached = Math.min(this.peakAngleReached, leadKnee);
          if (leadKnee < 112) {
            this.phase = 'peak';
            this.phaseEnteredAt = nowMs;
          } else if (leadKnee > 162 && nowMs - this.phaseEnteredAt > 300) {
            this.phase = 'ready';
          }
        } else if (this.phase === 'peak') {
          this.peakAngleReached = Math.min(this.peakAngleReached, leadKnee);
          if (leadKnee > 122) {
            this.phase = 'concentric';
            this.phaseEnteredAt = nowMs;
          }
        }
        if (this.phase === 'concentric' && leadKnee >= 156) {
          const romPct = clamp(((165 - this.peakAngleReached) / 72) * 100, 50, 100);
          repJustCompleted = this.recordRep(nowMs, romPct);
        }

        let score = 95;
        let feedback: LiveFeedbackMessage = {
          text: 'Correct posture.',
          severity: 'good',
          flaggedJointIndices: [],
        };

        const lateralSway = Math.abs(lm[LM.SHOULDER_L].y - lm[LM.SHOULDER_R].y);
        if (torsoLean > 30) {
          score -= 22;
          feedback = {
            text: 'Keep your back straight.',
            severity: 'warning',
            voiceText: 'Keep your torso upright and back straight',
            flaggedJointIndices: [sIdx, hIdx],
          };
        } else if (lateralSway > 0.085) {
          score -= 16;
          feedback = {
            text: 'Maintain your balance.',
            severity: 'caution',
            voiceText: 'Maintain your balance with shoulders level',
            flaggedJointIndices: [LM.SHOULDER_L, LM.SHOULDER_R],
          };
        } else if (this.phase === 'eccentric' && leadKnee > 115 && nowMs - this.phaseEnteredAt > 900) {
          score -= 14;
          feedback = {
            text: 'Lower your body further.',
            severity: 'caution',
            voiceText: 'Lower your body further until your knee reaches ninety degrees',
            flaggedJointIndices: [leadIdx],
          };
        }

        const cycle = clamp((168 - leadKnee) / 75, 0, 1) * 0.55;
        return {
          frameScore: clamp(Math.round(score), 40, 100),
          syncCycleProgress: this.phase === 'concentric' ? 1 - cycle : cycle,
          measuredAngles: [
            {
              id: 'knee',
              label: 'Lead Knee',
              degrees: leadKnee,
              landmarkIndex: leadIdx,
              status: leadKnee < 112 ? 'good' : 'caution',
            },
            {
              id: 'torso',
              label: 'Torso Lean',
              degrees: torsoLean,
              landmarkIndex: hIdx,
              status: torsoLean > 30 ? 'warning' : 'good',
            },
          ],
          feedback,
          repJustCompleted,
        };
      }

      case 'pushup': {
        const elbowDeg = Math.round(angleDeg(shoulder, elbow, wrist));
        const bodyAlignDeg = Math.round(angleDeg(shoulder, hip, ankle));
        // Positive hipSag if hip drops below shoulder-ankle line (higher Y in screen coordinates)
        const lineY = (shoulder.y + ankle.y) * 0.5;
        const hipOffset = hip.y - lineY;

        let repJustCompleted = false;
        if (this.phase === 'ready' && elbowDeg < 148) {
          this.phase = 'eccentric';
          this.phaseEnteredAt = nowMs;
          this.repStartedAt = nowMs;
          this.peakAngleReached = elbowDeg;
        }
        if (this.phase === 'eccentric') {
          this.peakAngleReached = Math.min(this.peakAngleReached, elbowDeg);
          if (elbowDeg < 105) {
            this.phase = 'peak';
            this.phaseEnteredAt = nowMs;
          } else if (elbowDeg > 162 && nowMs - this.phaseEnteredAt > 300) {
            this.phase = 'ready';
          }
        } else if (this.phase === 'peak') {
          this.peakAngleReached = Math.min(this.peakAngleReached, elbowDeg);
          if (elbowDeg > 116) {
            this.phase = 'concentric';
            this.phaseEnteredAt = nowMs;
          }
        }
        if (this.phase === 'concentric' && elbowDeg >= 154) {
          const romPct = clamp(((168 - this.peakAngleReached) / 78) * 100, 50, 100);
          repJustCompleted = this.recordRep(nowMs, romPct);
        }

        let score = 96;
        let feedback: LiveFeedbackMessage = {
          text: 'Correct posture.',
          severity: 'good',
          flaggedJointIndices: [],
        };

        if (bodyAlignDeg < 156 && hipOffset < -0.04) {
          score -= 22;
          feedback = {
            text: 'Lower your body further.',
            severity: 'warning',
            voiceText: 'Lower your hips into a straight line',
            flaggedJointIndices: [hIdx],
          };
        } else if (bodyAlignDeg < 156 && hipOffset > 0.04) {
          score -= 24;
          feedback = {
            text: 'Keep your back straight.',
            severity: 'warning',
            voiceText: 'Brace your core and keep your back straight',
            flaggedJointIndices: [hIdx, sIdx],
          };
        } else if (this.phase === 'eccentric' && elbowDeg > 108 && nowMs - this.phaseEnteredAt > 950) {
          score -= 14;
          feedback = {
            text: 'Lower your body further.',
            severity: 'caution',
            voiceText: 'Lower your chest closer to the floor',
            flaggedJointIndices: [eIdx],
          };
        } else if (this.phase === 'concentric' && elbowDeg < 150 && nowMs - this.phaseEnteredAt > 1100) {
          score -= 10;
          feedback = {
            text: 'Keep your elbows aligned.',
            severity: 'caution',
            voiceText: 'Extend smoothly and keep your elbows aligned',
            flaggedJointIndices: [eIdx],
          };
        } else if (this.repDurations.length > 0 && this.repDurations[this.repDurations.length - 1] < 850) {
          score -= 12;
          feedback = {
            text: 'Do not rush.',
            severity: 'caution',
            voiceText: 'Control your movement and do not rush',
            flaggedJointIndices: [eIdx],
          };
        }

        const cycle = clamp((168 - elbowDeg) / 78, 0, 1) * 0.55;
        return {
          frameScore: clamp(Math.round(score), 40, 100),
          syncCycleProgress: this.phase === 'concentric' ? 1 - cycle : cycle,
          measuredAngles: [
            {
              id: 'elbow',
              label: 'Elbow',
              degrees: elbowDeg,
              landmarkIndex: eIdx,
              status: elbowDeg < 105 || elbowDeg > 154 ? 'good' : 'caution',
            },
            {
              id: 'align',
              label: 'Body Line',
              degrees: bodyAlignDeg,
              landmarkIndex: hIdx,
              status: bodyAlignDeg < 156 ? 'warning' : 'good',
            },
          ],
          feedback,
          repJustCompleted,
        };
      }

      case 'biceps_curl': {
        const elbowDeg = Math.round(angleDeg(shoulder, elbow, wrist));
        // Upper arm drift forward/back relative to vertical shoulder-hip axis
        const upperArmSwingDeg = Math.round(angleDeg(hip, shoulder, elbow));
        const torsoLeanDeg = Math.round(angleFromVerticalDeg(shoulder, hip));

        let repJustCompleted = false;
        if (this.phase === 'ready' && elbowDeg < 132) {
          this.phase = 'concentric';
          this.phaseEnteredAt = nowMs;
          this.repStartedAt = nowMs;
          this.peakAngleReached = elbowDeg;
        }
        if (this.phase === 'concentric') {
          this.peakAngleReached = Math.min(this.peakAngleReached, elbowDeg);
          if (elbowDeg < 60) {
            this.phase = 'peak';
            this.phaseEnteredAt = nowMs;
          } else if (elbowDeg > 152 && nowMs - this.phaseEnteredAt > 300) {
            this.phase = 'ready';
          }
        } else if (this.phase === 'peak') {
          this.peakAngleReached = Math.min(this.peakAngleReached, elbowDeg);
          if (elbowDeg > 78) {
            this.phase = 'eccentric';
            this.phaseEnteredAt = nowMs;
          }
        }
        if (this.phase === 'eccentric' && elbowDeg >= 146) {
          const romPct = clamp(((160 - this.peakAngleReached) / 108) * 100, 50, 100);
          repJustCompleted = this.recordRep(nowMs, romPct);
        }

        let score = 96;
        let feedback: LiveFeedbackMessage = {
          text: 'Correct posture.',
          severity: 'good',
          flaggedJointIndices: [],
        };

        if (upperArmSwingDeg > 34) {
          score -= clamp((upperArmSwingDeg - 32) * 1.4, 14, 30);
          feedback = {
            text: 'Keep your elbows aligned.',
            severity: 'warning',
            voiceText: 'Keep your elbows aligned by your sides and avoid swinging',
            flaggedJointIndices: [eIdx, sIdx],
          };
        } else if (torsoLeanDeg > 20) {
          score -= 18;
          feedback = {
            text: 'Keep your back straight.',
            severity: 'warning',
            voiceText: 'Keep your back straight without leaning back',
            flaggedJointIndices: [sIdx, hIdx],
          };
        } else if (this.phase === 'eccentric' && elbowDeg < 142 && nowMs - this.phaseEnteredAt > 1200) {
          score -= 10;
          feedback = {
            text: 'Extend your arms.',
            severity: 'caution',
            voiceText: 'Lower slowly and extend your arms at the bottom',
            flaggedJointIndices: [eIdx],
          };
        }

        const cycle = clamp((160 - elbowDeg) / 105, 0, 1) * 0.55;
        return {
          frameScore: clamp(Math.round(score), 40, 100),
          syncCycleProgress: this.phase === 'eccentric' ? 1 - cycle : cycle,
          measuredAngles: [
            {
              id: 'elbow',
              label: 'Curl Angle',
              degrees: elbowDeg,
              landmarkIndex: eIdx,
              status: elbowDeg < 60 ? 'good' : 'caution',
            },
            {
              id: 'swing',
              label: 'Elbow Drift',
              degrees: upperArmSwingDeg,
              landmarkIndex: sIdx,
              status: upperArmSwingDeg > 34 ? 'warning' : 'good',
            },
          ],
          feedback,
          repJustCompleted,
        };
      }

      case 'shoulder_press': {
        const elbowL = Math.round(angleDeg(lm[LM.SHOULDER_L], lm[LM.ELBOW_L], lm[LM.WRIST_L]));
        const elbowR = Math.round(angleDeg(lm[LM.SHOULDER_R], lm[LM.ELBOW_R], lm[LM.WRIST_R]));
        const shAbdL = Math.round(angleDeg(lm[LM.HIP_L], lm[LM.SHOULDER_L], lm[LM.ELBOW_L]));
        const shAbdR = Math.round(angleDeg(lm[LM.HIP_R], lm[LM.SHOULDER_R], lm[LM.ELBOW_R]));
        const elev = Math.round((shAbdL + shAbdR) * 0.5);
        const avgElbow = Math.round((elbowL + elbowR) * 0.5);
        const asymmetry = Math.abs(shAbdL - shAbdR);
        const torsoLean = Math.round(angleFromVerticalDeg(midShoulder, midHip));

        const isRaise =
          this.exercise.id.includes('raise') ||
          this.exercise.id.includes('fly') ||
          this.exercise.id.includes('shrug');

        const metric = isRaise ? elev : Math.round((elev + avgElbow) * 0.5);
        const startThresh = isRaise ? 48 : 88;
        const peakThresh = isRaise ? 86 : 148;

        let repJustCompleted = false;
        if (this.phase === 'ready' && metric > startThresh + 14) {
          this.phase = 'concentric';
          this.phaseEnteredAt = nowMs;
          this.repStartedAt = nowMs;
          this.peakAngleReached = metric;
        }
        if (this.phase === 'concentric') {
          this.peakAngleReached = Math.max(this.peakAngleReached, metric);
          if (metric >= peakThresh) {
            this.phase = 'peak';
            this.phaseEnteredAt = nowMs;
          } else if (metric < startThresh && nowMs - this.phaseEnteredAt > 300) {
            this.phase = 'ready';
          }
        } else if (this.phase === 'peak') {
          this.peakAngleReached = Math.max(this.peakAngleReached, metric);
          if (metric < peakThresh - 16) {
            this.phase = 'eccentric';
            this.phaseEnteredAt = nowMs;
          }
        }
        if (this.phase === 'eccentric' && metric <= startThresh + 6) {
          const romPct = clamp(((this.peakAngleReached - startThresh) / (peakThresh - startThresh)) * 100, 50, 100);
          repJustCompleted = this.recordRep(nowMs, romPct);
        }

        let score = 95;
        let feedback: LiveFeedbackMessage = {
          text: 'Correct posture.',
          severity: 'good',
          flaggedJointIndices: [],
        };

        if (torsoLean > 20) {
          score -= 20;
          feedback = {
            text: 'Keep your back straight.',
            severity: 'warning',
            voiceText: 'Keep your back straight and brace your core',
            flaggedJointIndices: [LM.HIP_L, LM.HIP_R],
          };
        } else if (asymmetry > 22 && elev > 45) {
          score -= 16;
          feedback = {
            text: 'Keep your elbows aligned.',
            severity: 'caution',
            voiceText: 'Keep your elbows aligned and raise both arms evenly',
            flaggedJointIndices: [LM.ELBOW_L, LM.ELBOW_R],
          };
        } else if (!isRaise && this.phase === 'concentric' && avgElbow < 145 && nowMs - this.phaseEnteredAt > 900) {
          score -= 10;
          feedback = {
            text: 'Extend your arms.',
            severity: 'caution',
            voiceText: 'Extend your arms overhead without locking out abruptly',
            flaggedJointIndices: [LM.ELBOW_L, LM.ELBOW_R],
          };
        }

        const cycle = clamp((metric - startThresh) / Math.max(30, peakThresh - startThresh), 0, 1) * 0.55;
        return {
          frameScore: clamp(Math.round(score), 40, 100),
          syncCycleProgress: this.phase === 'eccentric' ? 1 - cycle : cycle,
          measuredAngles: [
            {
              id: 'elev',
              label: 'Shoulder',
              degrees: elev,
              landmarkIndex: sIdx,
              status: asymmetry > 22 ? 'caution' : 'good',
            },
            {
              id: 'elbow',
              label: 'Elbow',
              degrees: avgElbow,
              landmarkIndex: eIdx,
              status: 'good',
            },
          ],
          feedback,
          repJustCompleted,
        };
      }

      case 'plank': {
        if (this.plankSubType) {
          const plankCheck = this.analyzePlankAlignment(lm, side, this.plankSubType);
          if (plankCheck.inPlankPose) {
            this.holdSeconds += dtSec;
            if (plankCheck.feedback.severity === 'good') {
              this.cleanHoldStreakSeconds += dtSec;
              this.phase = 'hold_active';
            } else {
              this.cleanHoldStreakSeconds = 0;
              this.phase = 'hold_paused';
            }
          } else {
            this.cleanHoldStreakSeconds = 0;
            this.phase = 'hold_paused';
          }

          const breathCycle = plankCheck.inPlankPose ? (nowMs % 3200) / 3200 : 0.05;
          return {
            frameScore: plankCheck.frameScore,
            syncCycleProgress: breathCycle,
            measuredAngles: plankCheck.measuredAngles,
            feedback: plankCheck.feedback,
            repJustCompleted: false,
            inStartPosition: plankCheck.inPlankPose,
          };
        }

        const alignDeg = Math.round(angleDeg(shoulder, hip, ankle));
        const lineY = (shoulder.y + ankle.y) * 0.5;
        const hipOffset = hip.y - lineY;
        const isGoodHold = alignDeg >= 162;

        this.holdSeconds += dtSec;
        if (isGoodHold) {
          this.cleanHoldStreakSeconds += dtSec;
          this.phase = 'hold_active';
        } else {
          this.cleanHoldStreakSeconds = 0;
          this.phase = 'hold_paused';
        }

        let score = clamp(Math.round(100 - Math.max(0, 174 - alignDeg) * 2.1), 40, 100);
        let feedback: LiveFeedbackMessage = {
          text: 'Perfect posture!',
          severity: 'good',
          flaggedJointIndices: [],
        };

        if (!isGoodHold && hipOffset > 0.035) {
          score = Math.min(score, 68);
          feedback = {
            text: 'Keep your hips up.',
            severity: 'warning',
            voiceText: 'Keep your hips up',
            flaggedJointIndices: [hIdx],
          };
        } else if (!isGoodHold) {
          score = Math.min(score, 68);
          feedback = {
            text: 'Keep your back straight.',
            severity: 'warning',
            voiceText: 'Keep your back straight',
            flaggedJointIndices: [hIdx, sIdx],
          };
        }

        const breathCycle = (nowMs % 4000) / 4000;
        return {
          frameScore: score,
          syncCycleProgress: breathCycle,
          measuredAngles: [
            {
              id: 'plank_line',
              label: 'Body Line',
              degrees: alignDeg,
              landmarkIndex: hIdx,
              status: isGoodHold ? 'good' : 'warning',
            },
          ],
          feedback,
          repJustCompleted: false,
          inStartPosition: true,
        };
      }

      case 'plank_dynamic': {
        const sub = this.plankSubType === 'plank_up_down' ? 'plank_up_down' : 'shoulder_tap_plank';
        const plankCheck = this.analyzePlankAlignment(lm, side, sub);

        if (!plankCheck.inPlankPose) {
          this.phase = 'ready';
          this.dynamicPlankActiveSide = null;
          this.dynamicPlankSawBadAlignment = false;
          return {
            frameScore: plankCheck.frameScore,
            syncCycleProgress: 0.05,
            measuredAngles: plankCheck.measuredAngles,
            feedback: plankCheck.feedback,
            repJustCompleted: false,
            inStartPosition: false,
          };
        }

        // Accumulate active dynamic plank hold duration while holding plank pose
        this.holdSeconds += dtSec;
        if (plankCheck.alignDeg < 146) {
          this.dynamicPlankSawBadAlignment = true;
        }

        let repJustCompleted = false;
        let syncCycleProgress = 0.05;
        const torsoLen = Math.max(0.08, dist2D(shoulder, hip));

        if (sub === 'shoulder_tap_plank') {
          const floorWristY = Math.max(lm[LM.WRIST_L].y, lm[LM.WRIST_R].y);
          const liftL = (floorWristY - lm[LM.WRIST_L].y) / torsoLen;
          const liftR = (floorWristY - lm[LM.WRIST_R].y) / torsoLen;
          const distLToOppSh = dist2D(lm[LM.WRIST_L], lm[LM.SHOULDER_R]) / torsoLen;
          const distRToOppSh = dist2D(lm[LM.WRIST_R], lm[LM.SHOULDER_L]) / torsoLen;
          const maxLift = Math.max(liftL, liftR);

          if (this.phase === 'ready' && maxLift > 0.22 && plankCheck.alignDeg >= 150) {
            this.phase = 'concentric';
            this.phaseEnteredAt = nowMs;
            this.repStartedAt = nowMs;
            this.dynamicPlankActiveSide = liftL >= liftR ? 'L' : 'R';
            this.dynamicPlankSawBadAlignment = false;
            this.peakAngleReached = maxLift;
          }
          if (this.phase === 'concentric') {
            const activeLift = this.dynamicPlankActiveSide === 'L' ? liftL : liftR;
            const oppShoulderDist =
              this.dynamicPlankActiveSide === 'L' ? distLToOppSh : distRToOppSh;
            this.peakAngleReached = Math.max(this.peakAngleReached, activeLift);

            if (plankCheck.alignDeg < 146) {
              // Ignore collapsed/bad-form attempt
              this.phase = 'ready';
              this.dynamicPlankActiveSide = null;
            } else if (oppShoulderDist < 0.56 || activeLift >= 0.42) {
              this.phase = 'peak';
              this.phaseEnteredAt = nowMs;
            } else if (activeLift < 0.14 && nowMs - this.phaseEnteredAt > 240) {
              // Incomplete partial hand lift — ignore rep
              this.phase = 'ready';
              this.dynamicPlankActiveSide = null;
            }
          } else if (this.phase === 'peak') {
            const activeLift = this.dynamicPlankActiveSide === 'L' ? liftL : liftR;
            this.peakAngleReached = Math.max(this.peakAngleReached, activeLift);
            if (activeLift < 0.26) {
              this.phase = 'eccentric';
              this.phaseEnteredAt = nowMs;
            }
          }
          if (this.phase === 'eccentric') {
            const activeLift = this.dynamicPlankActiveSide === 'L' ? liftL : liftR;
            const bothGrounded =
              Math.abs(lm[LM.WRIST_L].y - lm[LM.WRIST_R].y) / torsoLen < 0.18 && activeLift < 0.15;
            if (bothGrounded) {
              if (!this.dynamicPlankSawBadAlignment && plankCheck.alignDeg >= 148) {
                const romPct = clamp(this.peakAngleReached * 185, 60, 100);
                repJustCompleted = this.recordRep(nowMs, romPct);
              } else {
                this.phase = 'ready';
              }
              this.dynamicPlankActiveSide = null;
              this.dynamicPlankSawBadAlignment = false;
            }
          }

          syncCycleProgress =
            this.phase === 'eccentric'
              ? 1 - clamp(maxLift / 0.5, 0, 1) * 0.55
              : clamp(maxLift / 0.5, 0, 1) * 0.55;
        } else {
          // plank_up_down: starts in forearm plank (elbowDeg <= 122), presses to high plank (>= 150), returns to <= 120
          const visArmL =
            (lm[LM.SHOULDER_L].visibility ?? 0) +
            (lm[LM.ELBOW_L].visibility ?? 0) +
            (lm[LM.WRIST_L].visibility ?? 0);
          const visArmR =
            (lm[LM.SHOULDER_R].visibility ?? 0) +
            (lm[LM.ELBOW_R].visibility ?? 0) +
            (lm[LM.WRIST_R].visibility ?? 0);
          const elbowL = Math.round(angleDeg(lm[LM.SHOULDER_L], lm[LM.ELBOW_L], lm[LM.WRIST_L]));
          const elbowR = Math.round(angleDeg(lm[LM.SHOULDER_R], lm[LM.ELBOW_R], lm[LM.WRIST_R]));
          const activeElbow =
            Math.abs(visArmL - visArmR) > 0.65
              ? visArmL >= visArmR
                ? elbowL
                : elbowR
              : Math.round((elbowL + elbowR) * 0.5);

          if (this.phase === 'ready' && activeElbow > 128 && plankCheck.alignDeg >= 148) {
            this.phase = 'concentric';
            this.phaseEnteredAt = nowMs;
            this.repStartedAt = nowMs;
            this.peakAngleReached = activeElbow;
            this.dynamicPlankSawBadAlignment = false;
          }
          if (this.phase === 'concentric') {
            this.peakAngleReached = Math.max(this.peakAngleReached, activeElbow);
            if (plankCheck.alignDeg < 144) {
              this.phase = 'ready';
            } else if (activeElbow >= 150) {
              this.phase = 'peak';
              this.phaseEnteredAt = nowMs;
            } else if (activeElbow < 114 && nowMs - this.phaseEnteredAt > 280) {
              // Incomplete lift without reaching high plank — ignore rep
              this.phase = 'ready';
            }
          } else if (this.phase === 'peak') {
            this.peakAngleReached = Math.max(this.peakAngleReached, activeElbow);
            if (activeElbow < 138) {
              this.phase = 'eccentric';
              this.phaseEnteredAt = nowMs;
            }
          }
          if (this.phase === 'eccentric') {
            if (activeElbow <= 118) {
              if (!this.dynamicPlankSawBadAlignment && plankCheck.alignDeg >= 148) {
                const romPct = clamp(((this.peakAngleReached - 105) / 60) * 100, 60, 100);
                repJustCompleted = this.recordRep(nowMs, romPct);
              } else {
                this.phase = 'ready';
              }
              this.dynamicPlankSawBadAlignment = false;
            }
          }

          syncCycleProgress =
            this.phase === 'eccentric'
              ? 1 - clamp((activeElbow - 95) / 72, 0, 1) * 0.55
              : clamp((activeElbow - 95) / 72, 0, 1) * 0.55;
        }

        return {
          frameScore: plankCheck.frameScore,
          syncCycleProgress,
          measuredAngles: plankCheck.measuredAngles,
          feedback: plankCheck.feedback,
          repJustCompleted,
          inStartPosition: plankCheck.inPlankPose,
        };
      }

      case 'situp_core': {
        const hipDeg = Math.round(angleDeg(shoulder, hip, knee));
        const isBridge =
          this.exercise.id.includes('thrust') || this.exercise.id.includes('bridge');
        const metric = hipDeg;

        let repJustCompleted = false;
        if (isBridge) {
          // Bridge starts bent (~110 deg) and extends to ~172 deg at top
          if (this.phase === 'ready' && metric > 135) {
            this.phase = 'concentric';
            this.phaseEnteredAt = nowMs;
            this.repStartedAt = nowMs;
            this.peakAngleReached = metric;
          }
          if (this.phase === 'concentric') {
            this.peakAngleReached = Math.max(this.peakAngleReached, metric);
            if (metric >= 162) {
              this.phase = 'peak';
              this.phaseEnteredAt = nowMs;
            } else if (metric < 120 && nowMs - this.phaseEnteredAt > 300) {
              this.phase = 'ready';
            }
          } else if (this.phase === 'peak' && metric < 152) {
            this.phase = 'eccentric';
            this.phaseEnteredAt = nowMs;
          }
          if (this.phase === 'eccentric' && metric <= 126) {
            repJustCompleted = this.recordRep(nowMs, 92);
          }
        } else {
          // Crunch / Sit-up starts ~125-145 deg, flexes < 85 deg
          if (this.phase === 'ready' && metric < 112) {
            this.phase = 'concentric';
            this.phaseEnteredAt = nowMs;
            this.repStartedAt = nowMs;
            this.peakAngleReached = metric;
          }
          if (this.phase === 'concentric') {
            this.peakAngleReached = Math.min(this.peakAngleReached, metric);
            if (metric <= 85) {
              this.phase = 'peak';
              this.phaseEnteredAt = nowMs;
            } else if (metric > 125 && nowMs - this.phaseEnteredAt > 300) {
              this.phase = 'ready';
            }
          } else if (this.phase === 'peak' && metric > 95) {
            this.phase = 'eccentric';
            this.phaseEnteredAt = nowMs;
          }
          if (this.phase === 'eccentric' && metric >= 116) {
            const romPct = clamp(((125 - this.peakAngleReached) / 55) * 100, 50, 100);
            repJustCompleted = this.recordRep(nowMs, romPct);
          }
        }

        const feedback: LiveFeedbackMessage =
          this.repDurations.length > 0 && this.repDurations[this.repDurations.length - 1] < 800
            ? {
                text: 'Control your movement.',
                severity: 'caution',
                voiceText: 'Control your movement without jerking your neck',
                flaggedJointIndices: [LM.NOSE],
              }
            : {
                text: 'Correct posture.',
                severity: 'good',
                flaggedJointIndices: [],
              };

        return {
          frameScore: feedback.severity === 'good' ? 93 : 80,
          syncCycleProgress: clamp(Math.abs(130 - metric) / 60, 0, 1) * 0.55,
          measuredAngles: [
            {
              id: 'hip_flex',
              label: 'Hip Flexion',
              degrees: hipDeg,
              landmarkIndex: hIdx,
              status: 'good',
            },
          ],
          feedback,
          repJustCompleted,
        };
      }

      case 'triceps_ext': {
        const elbowDeg = Math.round(angleDeg(shoulder, elbow, wrist));
        const upperArmSwing = Math.round(angleDeg(hip, shoulder, elbow));

        let repJustCompleted = false;
        if (this.phase === 'ready' && elbowDeg > 112) {
          this.phase = 'concentric';
          this.phaseEnteredAt = nowMs;
          this.repStartedAt = nowMs;
          this.peakAngleReached = elbowDeg;
        }
        if (this.phase === 'concentric') {
          this.peakAngleReached = Math.max(this.peakAngleReached, elbowDeg);
          if (elbowDeg >= 152) {
            this.phase = 'peak';
            this.phaseEnteredAt = nowMs;
          } else if (elbowDeg < 92 && nowMs - this.phaseEnteredAt > 300) {
            this.phase = 'ready';
          }
        } else if (this.phase === 'peak' && elbowDeg < 138) {
          this.phase = 'eccentric';
          this.phaseEnteredAt = nowMs;
        }
        if (this.phase === 'eccentric' && elbowDeg <= 98) {
          const romPct = clamp(((this.peakAngleReached - 90) / 75) * 100, 50, 100);
          repJustCompleted = this.recordRep(nowMs, romPct);
        }

        let score = 95;
        let feedback: LiveFeedbackMessage = {
          text: 'Correct posture.',
          severity: 'good',
          flaggedJointIndices: [],
        };

        if (upperArmSwing > 36 && !this.exercise.id.includes('overhead')) {
          score -= 18;
          feedback = {
            text: 'Keep your elbows aligned.',
            severity: 'warning',
            voiceText: 'Keep your elbows aligned and upper arms fixed in place',
            flaggedJointIndices: [eIdx, sIdx],
          };
        } else if (this.phase === 'concentric' && elbowDeg < 145 && nowMs - this.phaseEnteredAt > 900) {
          score -= 10;
          feedback = {
            text: 'Extend your arms.',
            severity: 'caution',
            voiceText: 'Extend your arms fully at the end of the rep',
            flaggedJointIndices: [eIdx],
          };
        }

        return {
          frameScore: score,
          syncCycleProgress: clamp((elbowDeg - 85) / 80, 0, 1) * 0.55,
          measuredAngles: [
            {
              id: 'elbow',
              label: 'Elbow',
              degrees: elbowDeg,
              landmarkIndex: eIdx,
              status: elbowDeg >= 152 ? 'good' : 'caution',
            },
          ],
          feedback,
          repJustCompleted,
        };
      }

      case 'calf_ankle': {
        const shinLen = Math.max(0.06, dist2D(knee, ankle));
        const heelLift = (knee.y - lm[side === 'L' ? LM.HEEL_L : LM.HEEL_R].y) / shinLen;
        if (this.baselineCalibratedValue === null) {
          this.baselineCalibratedValue = heelLift;
        }
        const delta = (this.baselineCalibratedValue - heelLift) * 100;
        const kneeDeg = Math.round(angleDeg(hip, knee, ankle));

        let repJustCompleted = false;
        if (this.phase === 'ready' && delta > 5) {
          this.phase = 'concentric';
          this.phaseEnteredAt = nowMs;
          this.repStartedAt = nowMs;
          this.peakAngleReached = delta;
        }
        if (this.phase === 'concentric') {
          this.peakAngleReached = Math.max(this.peakAngleReached, delta);
          if (delta > 11) {
            this.phase = 'peak';
            this.phaseEnteredAt = nowMs;
          } else if (delta < 2 && nowMs - this.phaseEnteredAt > 300) {
            this.phase = 'ready';
          }
        } else if (this.phase === 'peak' && delta < 8) {
          this.phase = 'eccentric';
          this.phaseEnteredAt = nowMs;
        }
        if (this.phase === 'eccentric' && delta <= 3) {
          repJustCompleted = this.recordRep(nowMs, 90);
        }

        return {
          frameScore: kneeDeg > 155 ? 95 : 82,
          syncCycleProgress: clamp(delta / 14, 0, 1) * 0.55,
          measuredAngles: [
            {
              id: 'knee',
              label: 'Knee Lock',
              degrees: kneeDeg,
              landmarkIndex: kIdx,
              status: kneeDeg > 155 ? 'good' : 'caution',
            },
          ],
          feedback:
            kneeDeg < 155
              ? {
                  text: 'Maintain your balance.',
                  severity: 'caution',
                  voiceText: 'Maintain your balance and keep your knees steady',
                  flaggedJointIndices: [kIdx],
                }
              : {
                  text: 'Correct posture.',
                  severity: 'good',
                  flaggedJointIndices: [],
                },
          repJustCompleted,
        };
      }

      case 'cardio_dynamic': {
        // Track combined vertical wrist overhead + knee lift rhythm across dynamic conditioning moves
        const wristLift =
          (midShoulder.y - (lm[LM.WRIST_L].y + lm[LM.WRIST_R].y) * 0.5) /
          Math.max(0.1, dist2D(midShoulder, midHip));
        const kneeLift =
          (midHip.y - Math.min(lm[LM.KNEE_L].y, lm[LM.KNEE_R].y)) /
          Math.max(0.1, dist2D(midHip, midAnkle));
        const energySignal = Math.max(wristLift, kneeLift);

        let repJustCompleted = false;
        if (this.phase === 'ready' && energySignal > 0.28) {
          this.phase = 'concentric';
          this.phaseEnteredAt = nowMs;
          this.repStartedAt = nowMs;
          this.peakAngleReached = energySignal;
        }
        if (this.phase === 'concentric') {
          this.peakAngleReached = Math.max(this.peakAngleReached, energySignal);
          if (energySignal > 0.48) {
            this.phase = 'peak';
            this.phaseEnteredAt = nowMs;
          } else if (energySignal < 0.14 && nowMs - this.phaseEnteredAt > 260) {
            this.phase = 'ready';
          }
        } else if (this.phase === 'peak' && energySignal < 0.34) {
          this.phase = 'eccentric';
          this.phaseEnteredAt = nowMs;
        }
        if (this.phase === 'eccentric' && energySignal <= 0.18) {
          repJustCompleted = this.recordRep(nowMs, 92);
        }

        const torsoLean = Math.round(angleFromVerticalDeg(midShoulder, midHip));
        const good = torsoLean < 38;
        return {
          frameScore: good ? 92 : 76,
          syncCycleProgress: clamp(energySignal / 0.65, 0, 1) * 0.55,
          measuredAngles: [
            {
              id: 'torso',
              label: 'Posture',
              degrees: torsoLean,
              landmarkIndex: hIdx,
              status: good ? 'good' : 'warning',
            },
          ],
          feedback: good
            ? { text: 'Correct posture.', severity: 'good', flaggedJointIndices: [] }
            : {
                text: 'Maintain your balance.',
                severity: 'caution',
                voiceText: 'Maintain your balance and control your landing',
                flaggedJointIndices: [sIdx, hIdx],
              },
          repJustCompleted,
        };
      }

      case 'hinge_row':
      default: {
        const elbowDeg = Math.round(angleDeg(shoulder, elbow, wrist));
        const hipDeg = Math.round(angleDeg(shoulder, hip, knee));
        const isPullFocus =
          this.exercise.diagramType === 'row' ||
          this.exercise.diagramType === 'pullup' ||
          this.exercise.diagramType === 'chinup' ||
          this.exercise.id.includes('row') ||
          this.exercise.id.includes('pulldown') ||
          this.exercise.id.includes('pullup') ||
          this.exercise.id.includes('chinup');

        const driver = isPullFocus ? elbowDeg : hipDeg;
        let repJustCompleted = false;

        if (isPullFocus) {
          // Starts extended (~150+ deg) -> pulls flexed (< 98 deg) -> returns
          if (this.phase === 'ready' && driver < 134) {
            this.phase = 'concentric';
            this.phaseEnteredAt = nowMs;
            this.repStartedAt = nowMs;
            this.peakAngleReached = driver;
          }
          if (this.phase === 'concentric') {
            this.peakAngleReached = Math.min(this.peakAngleReached, driver);
            if (driver < 98) {
              this.phase = 'peak';
              this.phaseEnteredAt = nowMs;
            } else if (driver > 154 && nowMs - this.phaseEnteredAt > 300) {
              this.phase = 'ready';
            }
          } else if (this.phase === 'peak' && driver > 110) {
            this.phase = 'eccentric';
            this.phaseEnteredAt = nowMs;
          }
          if (this.phase === 'eccentric' && driver >= 144) {
            const romPct = clamp(((155 - this.peakAngleReached) / 70) * 100, 50, 100);
            repJustCompleted = this.recordRep(nowMs, romPct);
          }
        } else {
          // Hinge / Deadlift: starts tall (~165 deg) -> hinges (< 122 deg) -> locks out (~160 deg)
          if (this.phase === 'ready' && driver < 146) {
            this.phase = 'eccentric';
            this.phaseEnteredAt = nowMs;
            this.repStartedAt = nowMs;
            this.peakAngleReached = driver;
          }
          if (this.phase === 'eccentric') {
            this.peakAngleReached = Math.min(this.peakAngleReached, driver);
            if (driver < 122) {
              this.phase = 'peak';
              this.phaseEnteredAt = nowMs;
            } else if (driver > 164 && nowMs - this.phaseEnteredAt > 300) {
              this.phase = 'ready';
            }
          } else if (this.phase === 'peak' && driver > 132) {
            this.phase = 'concentric';
            this.phaseEnteredAt = nowMs;
          }
          if (this.phase === 'concentric' && driver >= 158) {
            const romPct = clamp(((168 - this.peakAngleReached) / 62) * 100, 50, 100);
            repJustCompleted = this.recordRep(nowMs, romPct);
          }
        }

        const torsoLean = Math.round(angleFromVerticalDeg(shoulder, hip));
        let score = 95;
        let feedback: LiveFeedbackMessage = {
          text: 'Correct posture.',
          severity: 'good',
          flaggedJointIndices: [],
        };

        if (!isPullFocus && torsoLean > 72) {
          score -= 18;
          feedback = {
            text: 'Keep your back straight.',
            severity: 'warning',
            voiceText: 'Keep your back flat and hinge from the hips',
            flaggedJointIndices: [sIdx, hIdx],
          };
        } else if (isPullFocus && this.phase === 'eccentric' && elbowDeg < 140 && nowMs - this.phaseEnteredAt > 1200) {
          score -= 10;
          feedback = {
            text: 'Extend your arms.',
            severity: 'caution',
            voiceText: 'Extend your arms smoothly on the return',
            flaggedJointIndices: [eIdx],
          };
        }

        const cycle = clamp((165 - driver) / 70, 0, 1) * 0.55;
        return {
          frameScore: score,
          syncCycleProgress:
            this.phase === 'concentric' || this.phase === 'eccentric' ? cycle : 0.05,
          measuredAngles: [
            {
              id: isPullFocus ? 'elbow' : 'hip',
              label: isPullFocus ? 'Elbow' : 'Hip Hinge',
              degrees: driver,
              landmarkIndex: isPullFocus ? eIdx : hIdx,
              status: 'good',
            },
          ],
          feedback,
          repJustCompleted,
        };
      }
    }
  }
}
