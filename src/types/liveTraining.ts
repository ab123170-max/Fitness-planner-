import { PlankVariationId } from './fitness';

export type TrackingArchetype =
  | 'squat'
  | 'lunge'
  | 'pushup'
  | 'biceps_curl'
  | 'shoulder_press'
  | 'plank'
  | 'plank_dynamic'
  | 'situp_core'
  | 'hinge_row'
  | 'triceps_ext'
  | 'calf_ankle'
  | 'cardio_dynamic';

export type RecommendedCameraAngle = 'Side View' | 'Front View' | '45° Front-Side Angle';

export interface CameraGuidanceSpec {
  recommendedAngle: RecommendedCameraAngle;
  phoneHeight: string;
  distanceMeters: string;
  framingTip: string;
  requiredRegions: Array<'upper' | 'torso' | 'lower'>;
}

export interface NormalizedLandmark {
  x: number;
  y: number;
  z: number;
  visibility?: number;
}

export type FeedbackSeverity = 'good' | 'caution' | 'warning' | 'neutral';

export type FramingStatus = 'ok' | 'low_confidence' | 'partial_body';

export interface MeasuredJointAngle {
  id: string;
  label: string;
  degrees: number;
  landmarkIndex: number;
  status: 'good' | 'caution' | 'warning';
}

export interface LiveFeedbackMessage {
  text: string;
  severity: FeedbackSeverity;
  voiceText?: string;
  flaggedJointIndices: number[];
}

export type RepPhase =
  | 'ready'
  | 'eccentric'
  | 'peak'
  | 'concentric'
  | 'hold_active'
  | 'hold_paused';

export interface PostureEvaluationState {
  archetype: TrackingArchetype;
  isIsometric: boolean;
  repCount: number;
  holdSeconds: number;
  cleanHoldStreakSeconds: number;
  phase: RepPhase;
  /** Normalized 0..1 progress along the rep cycle to optionally sync reference stick figure */
  syncCycleProgress: number;
  postureScore: number | null;
  consistencyScore: number | null;
  rangeScore: number | null;
  lastRepDurationMs: number | null;
  framingStatus: FramingStatus;
  feedback: LiveFeedbackMessage;
  measuredAngles: MeasuredJointAngle[];
  /** Landmark indices currently highlighted green or amber/red */
  flaggedJoints: number[];
  repJustCompleted: boolean;
  inStartPosition?: boolean;
  plankSubType?: PlankVariationId;
}

export interface LiveTrainingResultSummary {
  exerciseId: string;
  exerciseName: string;
  setsCompleted: number;
  totalReps: number;
  totalHoldSeconds: number;
  avgPostureScore: number | null;
  durationSeconds: number;
  caloriesBurned: number;
}
