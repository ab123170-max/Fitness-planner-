import React, { useEffect, useRef } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Loader2,
  ShieldAlert,
} from 'lucide-react';
import { CameraFacing } from '../utils/capacitorBridge';
import {
  detectPoseOnVideoFrame,
  initializePoseLandmarker,
  KEY_LANDMARK_INDICES,
  POSE_CONNECTIONS,
  resetPoseTimestamp,
  smoothLandmarks,
} from '../utils/poseLandmarkerService';
import { ExercisePostureEngine, LM } from '../utils/postureEngine';
import { NormalizedLandmark, PostureEvaluationState } from '../types/liveTraining';

interface LiveCameraStageProps {
  stream: MediaStream | null;
  facingMode: CameraFacing;
  engine: ExercisePostureEngine;
  paused: boolean;
  fullScreen: boolean;
  onModelStatusChange: (status: 'loading' | 'ready' | 'error', errorMessage?: string) => void;
  onEvaluation: (state: PostureEvaluationState) => void;
}

export const LiveCameraStage: React.FC<LiveCameraStageProps> = ({
  stream,
  facingMode,
  engine,
  paused,
  fullScreen,
  onModelStatusChange,
  onEvaluation,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const smoothedRef = useRef<NormalizedLandmark[] | null>(null);

  const [latestEval, setLatestEval] = React.useState<PostureEvaluationState | null>(null);
  const [modelReady, setModelReady] = React.useState(false);

  // Attach MediaStream to <video> safely
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (stream) {
      video.srcObject = stream;
      video.play().catch(() => {
        // Autoplay handles muted inline streams automatically on Android/Chrome
      });
    } else {
      video.srcObject = null;
    }
    return () => {
      if (video) {
        video.srcObject = null;
      }
    };
  }, [stream]);

  // Load MediaPipe PoseLandmarker and run real-time video frame detection
  useEffect(() => {
    if (!stream) return;
    let cancelled = false;
    let rafId = 0;
    let lastInferMs = 0;
    smoothedRef.current = null;
    resetPoseTimestamp();

    onModelStatusChange('loading');
    setModelReady(false);

    initializePoseLandmarker()
      .then(({ landmarker }) => {
        if (cancelled) return;
        setModelReady(true);
        onModelStatusChange('ready');

        const loop = (now: number) => {
          if (cancelled) return;
          rafId = window.requestAnimationFrame(loop);

          const video = videoRef.current;
          const canvas = canvasRef.current;
          const container = containerRef.current;
          if (!video || !canvas || !container) return;

          // Match canvas backing size to container CSS box cleanly
          const rect = container.getBoundingClientRect();
          const targetW = Math.max(240, Math.round(rect.width));
          const targetH = Math.max(200, Math.round(rect.height));
          if (canvas.width !== targetW || canvas.height !== targetH) {
            canvas.width = targetW;
            canvas.height = targetH;
          }

          if (paused) return;

          // Cap inference cadence to ~30fps to preserve battery & thermal headroom on Android
          if (now - lastInferMs < 32) return;
          lastInferMs = now;

          const rawLandmarks = detectPoseOnVideoFrame(landmarker, video, now);
          const smoothed = smoothLandmarks(smoothedRef.current, rawLandmarks);
          smoothedRef.current = smoothed;

          const evalState = engine.evaluate(smoothed, now);
          setLatestEval(evalState);
          onEvaluation(evalState);

          drawSkeletonOverlay(
            canvas,
            video,
            smoothed,
            evalState,
            facingMode === 'user'
          );
        };

        rafId = window.requestAnimationFrame(loop);
      })
      .catch((err) => {
        if (cancelled) return;
        const msg =
          err instanceof Error
            ? err.message
            : 'Unable to initialize on-device pose detection.';
        onModelStatusChange('error', msg);
      });

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [stream, engine, paused, facingMode, onModelStatusChange, onEvaluation]);

  const feedback = latestEval?.feedback;
  const framing = latestEval?.framingStatus;

  const feedbackToneClass =
    framing === 'low_confidence'
      ? 'text-slate-200'
      : framing === 'partial_body' || feedback?.severity === 'caution'
      ? 'text-amber-300'
      : feedback?.severity === 'warning'
      ? 'text-rose-300'
      : 'text-emerald-300';

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden rounded-3xl bg-slate-950 border border-slate-200 dark:border-slate-800 ${
        fullScreen
          ? 'h-[56vh] min-h-[320px] lg:h-[64vh]'
          : 'h-[260px] sm:h-[300px] lg:h-[340px]'
      }`}
    >
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        className={`absolute inset-0 w-full h-full object-cover ${
          facingMode === 'user' ? '-scale-x-100' : ''
        }`}
      />

      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Top Left Camera Context */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
        <div className="rounded-xl bg-black/65 backdrop-blur-sm px-3 py-1.5 text-[11px] font-medium text-white flex items-center gap-1.5">
          <Eye className="w-3.5 h-3.5 text-[#60A5FA]" />
          <span>
            {facingMode === 'user' ? 'Front Camera (Mirrored)' : 'Rear Camera'}
          </span>
        </div>

        {latestEval?.postureScore !== null && latestEval?.postureScore !== undefined && (
          <div className="rounded-xl bg-black/70 backdrop-blur-sm px-3 py-1.5 text-xs font-mono-num font-bold text-white">
            Form {latestEval.postureScore}%
          </div>
        )}
      </div>

      {/* Model Initializing Scrim */}
      {!modelReady && (
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center gap-2.5 text-white p-4 text-center">
          <Loader2 className="w-7 h-7 animate-spin text-[#60A5FA]" />
          <p className="text-sm font-semibold">Initializing On-Device Pose Tracker</p>
          <p className="text-xs text-slate-300 max-w-xs">
            Loading MediaPipe Pose Landmarker locally. Video never leaves your device.
          </p>
        </div>
      )}

      {/* Bottom High-Contrast Scrim with Posture Feedback & Joint Angles */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent pt-10 pb-3.5 px-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-2 min-w-0">
          {framing === 'low_confidence' || framing === 'partial_body' ? (
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
          ) : feedback?.severity === 'warning' ? (
            <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
          ) : feedback?.severity === 'caution' ? (
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          )}
          <div className="min-w-0">
            <p className={`text-sm sm:text-base font-bold leading-tight ${feedbackToneClass}`}>
              {feedback?.text || 'Step into frame to begin posture tracking.'}
            </p>
            <p className="text-[11px] text-slate-300">
              {engine.getProfile().cameraGuidance.recommendedAngle} · On-device analysis
            </p>
          </div>
        </div>

        {latestEval && latestEval.measuredAngles.length > 0 && (
          <div className="flex items-center gap-3 text-xs font-mono-num text-white shrink-0">
            {latestEval.measuredAngles.map((a) => (
              <div key={a.id} className="text-right">
                <span className="text-[10px] text-slate-300 block">{a.label}</span>
                <span
                  className={
                    a.status === 'warning'
                      ? 'font-bold text-rose-300'
                      : a.status === 'caution'
                      ? 'font-bold text-amber-300'
                      : 'font-bold text-emerald-300'
                  }
                >
                  {a.degrees}°
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

function drawSkeletonOverlay(
  canvas: HTMLCanvasElement,
  video: HTMLVideoElement,
  landmarks: NormalizedLandmark[] | null,
  evalState: PostureEvaluationState,
  mirrored: boolean
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!landmarks || landmarks.length < 33 || video.videoWidth === 0 || video.videoHeight === 0) {
    return;
  }

  // Compute exact CSS object-cover video transformation so skeleton maps 1:1 to rendered pixels
  const videoAspect = video.videoWidth / video.videoHeight;
  const canvasAspect = canvas.width / canvas.height;
  let drawW = canvas.width;
  let drawH = canvas.height;
  let offsetX = 0;
  let offsetY = 0;

  if (videoAspect > canvasAspect) {
    drawH = canvas.height;
    drawW = canvas.height * videoAspect;
    offsetX = (canvas.width - drawW) / 2;
  } else {
    drawW = canvas.width;
    drawH = canvas.width / videoAspect;
    offsetY = (canvas.height - drawH) / 2;
  }

  const project = (lm: NormalizedLandmark) => ({
    x: offsetX + (mirrored ? 1 - lm.x : lm.x) * drawW,
    y: offsetY + lm.y * drawH,
    vis: lm.visibility ?? 0.85,
  });

  const flaggedSet = new Set(evalState.flaggedJoints);
  const framingIssue = evalState.framingStatus !== 'ok';
  const baseBoneColor = framingIssue
    ? 'rgba(251, 191, 36, 0.85)'
    : evalState.feedback.severity === 'good'
    ? '#22C55E'
    : '#38BDF8';

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Draw standard MediaPipe skeletal bones
  for (const [aIdx, bIdx] of POSE_CONNECTIONS) {
    const a = project(landmarks[aIdx]);
    const b = project(landmarks[bIdx]);
    if (a.vis < 0.35 || b.vis < 0.35) continue;

    const isFlaggedBone = flaggedSet.has(aIdx) || flaggedSet.has(bIdx);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.lineWidth = isFlaggedBone ? 4.5 : 3.2;
    ctx.strokeStyle = isFlaggedBone ? '#F59E0B' : baseBoneColor;
    ctx.stroke();
  }

  // Draw derived Chest & Spine centerline so torso alignment is immediately clear
  const shL = landmarks[LM.SHOULDER_L];
  const shR = landmarks[LM.SHOULDER_R];
  const hipL = landmarks[LM.HIP_L];
  const hipR = landmarks[LM.HIP_R];
  if (
    (shL.visibility ?? 0) > 0.35 &&
    (shR.visibility ?? 0) > 0.35 &&
    (hipL.visibility ?? 0) > 0.35 &&
    (hipR.visibility ?? 0) > 0.35
  ) {
    const chestPt = project({
      x: (shL.x + shR.x) * 0.5,
      y: (shL.y + shR.y) * 0.5 + ((hipL.y + hipR.y) * 0.5 - (shL.y + shR.y) * 0.5) * 0.16,
      z: 0,
      visibility: 0.9,
    });
    const midHipPt = project({
      x: (hipL.x + hipR.x) * 0.5,
      y: (hipL.y + hipR.y) * 0.5,
      z: 0,
      visibility: 0.9,
    });

    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(chestPt.x, chestPt.y);
    ctx.lineTo(midHipPt.x, midHipPt.y);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle =
      flaggedSet.has(LM.HIP_L) || flaggedSet.has(LM.HIP_R)
        ? '#EF4444'
        : 'rgba(255, 255, 255, 0.82)';
    ctx.stroke();
    ctx.restore();

    // Chest landmark ring
    ctx.beginPath();
    ctx.arc(chestPt.x, chestPt.y, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#38BDF8';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#0F172A';
    ctx.stroke();
  }

  // Draw key joint markers (head, shoulders, elbows, wrists, hips, knees, ankles, heels, feet)
  for (const idx of KEY_LANDMARK_INDICES) {
    const pt = project(landmarks[idx]);
    if (pt.vis < 0.35) continue;

    const isFlagged = flaggedSet.has(idx);
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, isFlagged ? 6.5 : 4.6, 0, Math.PI * 2);
    ctx.fillStyle = isFlagged
      ? '#EF4444'
      : framingIssue
      ? '#FBBF24'
      : evalState.feedback.severity === 'good'
      ? '#4ADE80'
      : '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = '#0F172A';
    ctx.stroke();
  }

  // Draw real-time measured joint degree callouts right beside key joints
  ctx.font = '600 11px "JetBrains Mono", monospace';
  for (const angle of evalState.measuredAngles) {
    const lm = landmarks[angle.landmarkIndex];
    if (!lm || (lm.visibility ?? 0) < 0.4) continue;
    const pt = project(lm);
    const labelText = `${angle.degrees}°`;
    const boxX = clampNum(pt.x + 10, 6, canvas.width - 46);
    const boxY = clampNum(pt.y - 12, 18, canvas.height - 46);

    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.beginPath();
    ctx.roundRect(boxX, boxY - 12, 36, 17, 5);
    ctx.fill();

    ctx.fillStyle =
      angle.status === 'warning'
        ? '#FCA5A5'
        : angle.status === 'caution'
        ? '#FCD34D'
        : '#86EFAC';
    ctx.fillText(labelText, boxX + 5, boxY);
  }
}

function clampNum(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}
