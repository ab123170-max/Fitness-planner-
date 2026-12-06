import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision';
import { NormalizedLandmark } from '../types/liveTraining';

const LOCAL_WASM_PATH = '/mediapipe/wasm';
const CDN_WASM_PATH = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm';
const LOCAL_MODEL_PATH = '/mediapipe/models/pose_landmarker_lite.task';
const CDN_MODEL_PATH =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

let landmarkerInstance: PoseLandmarker | null = null;
let loadPromise: Promise<PoseLandmarker> | null = null;
let activeDelegate: 'GPU' | 'CPU' = 'GPU';
let lastTimestampMs = -1;

export const POSE_CONNECTIONS: ReadonlyArray<readonly [number, number]> = [
  // Face / Head
  [0, 7],
  [0, 8],
  [7, 8],
  // Torso
  [11, 12],
  [11, 23],
  [12, 24],
  [23, 24],
  // Left Arm
  [11, 13],
  [13, 15],
  [15, 17],
  [15, 19],
  // Right Arm
  [12, 14],
  [14, 16],
  [16, 18],
  [16, 20],
  // Left Leg & Foot
  [23, 25],
  [25, 27],
  [27, 29],
  [27, 31],
  [29, 31],
  // Right Leg & Foot
  [24, 26],
  [26, 28],
  [28, 30],
  [28, 32],
  [30, 32],
];

export const KEY_LANDMARK_INDICES = [
  0, // nose / head
  7, // left ear
  8, // right ear
  11, // left shoulder
  12, // right shoulder
  13, // left elbow
  14, // right elbow
  15, // left wrist
  16, // right wrist
  23, // left hip
  24, // right hip
  25, // left knee
  26, // right knee
  27, // left ankle
  28, // right ankle
  29, // left heel
  30, // right heel
  31, // left foot index
  32, // right foot index
] as const;

async function resolveVisionFileset() {
  try {
    return await FilesetResolver.forVisionTasks(LOCAL_WASM_PATH);
  } catch {
    return await FilesetResolver.forVisionTasks(CDN_WASM_PATH);
  }
}

async function createWithDelegate(
  vision: Awaited<ReturnType<typeof FilesetResolver.forVisionTasks>>,
  modelPath: string,
  delegate: 'GPU' | 'CPU'
): Promise<PoseLandmarker> {
  return PoseLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath: modelPath,
      delegate,
    },
    runningMode: 'VIDEO',
    numPoses: 1,
    minPoseDetectionConfidence: 0.48,
    minPosePresenceConfidence: 0.48,
    minTrackingConfidence: 0.48,
  });
}

export async function initializePoseLandmarker(): Promise<{
  landmarker: PoseLandmarker;
  delegate: 'GPU' | 'CPU';
}> {
  if (landmarkerInstance) {
    return { landmarker: landmarkerInstance, delegate: activeDelegate };
  }

  if (!loadPromise) {
    loadPromise = (async () => {
      const vision = await resolveVisionFileset();
      const modelCandidates = [LOCAL_MODEL_PATH, CDN_MODEL_PATH];

      let lastErr: unknown = null;
      for (const modelPath of modelCandidates) {
        try {
          activeDelegate = 'GPU';
          const gpuModel = await createWithDelegate(vision, modelPath, 'GPU');
          landmarkerInstance = gpuModel;
          return gpuModel;
        } catch (gpuErr) {
          lastErr = gpuErr;
          try {
            activeDelegate = 'CPU';
            const cpuModel = await createWithDelegate(vision, modelPath, 'CPU');
            landmarkerInstance = cpuModel;
            return cpuModel;
          } catch (cpuErr) {
            lastErr = cpuErr;
          }
        }
      }

      throw lastErr || new Error('Failed to load MediaPipe Pose Landmarker on device.');
    })();
  }

  try {
    const landmarker = await loadPromise;
    return { landmarker, delegate: activeDelegate };
  } catch (err) {
    loadPromise = null;
    throw err;
  }
}

export function detectPoseOnVideoFrame(
  landmarker: PoseLandmarker,
  video: HTMLVideoElement,
  nowMs: number
): NormalizedLandmark[] | null {
  if (video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
    return null;
  }

  // MediaPipe detectForVideo strictly requires monotonically increasing integer timestamps
  const monotonicTs = Math.max(Math.round(nowMs), lastTimestampMs + 1);
  lastTimestampMs = monotonicTs;

  const result = landmarker.detectForVideo(video, monotonicTs);
  if (!result.landmarks || result.landmarks.length === 0) {
    return null;
  }

  return result.landmarks[0].map((lm) => ({
    x: lm.x,
    y: lm.y,
    z: lm.z,
    visibility: typeof lm.visibility === 'number' ? lm.visibility : 0.9,
  }));
}

/**
 * Exponential Moving Average smoother to stabilize real-time mobile webcam landmarks
 * while staying responsive during rapid reps.
 */
export function smoothLandmarks(
  prev: NormalizedLandmark[] | null,
  next: NormalizedLandmark[] | null,
  alpha = 0.48
): NormalizedLandmark[] | null {
  if (!next) return null;
  if (!prev || prev.length !== next.length) return next;

  return next.map((curr, idx) => {
    const p = prev[idx];
    const vis = curr.visibility ?? 0.85;
    // Lower alpha slightly when landmark confidence dips
    const adaptiveAlpha = vis > 0.65 ? alpha : alpha * 0.65;
    return {
      x: p.x + adaptiveAlpha * (curr.x - p.x),
      y: p.y + adaptiveAlpha * (curr.y - p.y),
      z: p.z + adaptiveAlpha * (curr.z - p.z),
      visibility: curr.visibility,
    };
  });
}

export function resetPoseTimestamp(): void {
  lastTimestampMs = -1;
}

export function disposePoseLandmarker(): void {
  if (landmarkerInstance) {
    try {
      landmarkerInstance.close();
    } catch {
      // Ignore cleanup errors
    }
    landmarkerInstance = null;
  }
  loadPromise = null;
  lastTimestampMs = -1;
}
