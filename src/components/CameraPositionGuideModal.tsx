import React from 'react';
import {
  Camera,
  CheckCircle2,
  ShieldCheck,
  Smartphone,
  Sun,
  Volume2,
  VolumeX,
  Vibrate,
} from 'lucide-react';
import { Exercise } from '../types/fitness';
import { CameraFacing } from '../utils/capacitorBridge';
import { BiomechanicsProfile } from '../utils/postureEngine';

interface CameraPositionGuideModalProps {
  exercise: Exercise;
  biomechanics: BiomechanicsProfile;
  facingMode: CameraFacing;
  voiceEnabled: boolean;
  vibrationEnabled: boolean;
  targetSets: number;
  targetReps: number;
  targetHoldSeconds: number;
  cameraError: string | null;
  permissionDenied: boolean;
  isStarting: boolean;
  onChangeFacing: (facing: CameraFacing) => void;
  onToggleVoice: () => void;
  onToggleVibration: () => void;
  onChangeTargetSets: (sets: number) => void;
  onChangeTargetReps: (reps: number) => void;
  onChangeTargetHold: (seconds: number) => void;
  onStartCamera: () => void;
  onManualFallback: () => void;
}

export const CameraPositionGuideModal: React.FC<CameraPositionGuideModalProps> = ({
  exercise,
  biomechanics,
  facingMode,
  voiceEnabled,
  vibrationEnabled,
  targetSets,
  targetReps,
  targetHoldSeconds,
  cameraError,
  permissionDenied,
  isStarting,
  onChangeFacing,
  onToggleVoice,
  onToggleVibration,
  onChangeTargetSets,
  onChangeTargetReps,
  onChangeTargetHold,
  onStartCamera,
  onManualFallback,
}) => {
  const { cameraGuidance, isIsometric } = biomechanics;
  const isSide = cameraGuidance.recommendedAngle === 'Side View';

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <p className="text-xs font-semibold text-[#1769FF]">
            Camera Setup & Posture Calibration
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#101828] dark:text-white">
            Position Your Phone for {exercise.name}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Recommended Angle: <span className="font-semibold text-[#101828] dark:text-white">{cameraGuidance.recommendedAngle}</span> · {cameraGuidance.distanceMeters}
          </p>
        </div>

        {/* Camera Angle Placement Diagram SVG */}
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-3 flex items-center gap-3 shrink-0">
          <svg
            viewBox="0 0 140 76"
            className="w-32 h-16 shrink-0"
            aria-label={`${cameraGuidance.recommendedAngle} phone setup diagram`}
          >
            {/* Floor */}
            <line x1="8" y1="66" x2="132" y2="66" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="3 3" />
            {/* Phone Stand */}
            <rect x="16" y="34" width="12" height="22" rx="2.5" fill="#1769FF" />
            <rect x="19" y="38" width="6" height="12" rx="1" fill="#E0F2FE" />
            <line x1="22" y1="56" x2="22" y2="66" stroke="#64748B" strokeWidth="2" />
            {/* Camera Cone */}
            <polygon points="28,42 104,16 104,64" fill="#1769FF" fillOpacity="0.12" />
            {/* Athlete Stick Figure */}
            {isSide ? (
              <g stroke="#101828" className="dark:stroke-slate-100" strokeWidth="2.4" strokeLinecap="round">
                <circle cx="102" cy="22" r="5" fill="#1769FF" stroke="none" />
                <line x1="102" y1="27" x2="99" y2="44" />
                <line x1="99" y1="44" x2="96" y2="65" />
                <line x1="101" y1="32" x2="90" y2="41" />
              </g>
            ) : (
              <g stroke="#101828" className="dark:stroke-slate-100" strokeWidth="2.4" strokeLinecap="round">
                <circle cx="102" cy="20" r="5" fill="#1769FF" stroke="none" />
                <line x1="93" y1="29" x2="111" y2="29" />
                <line x1="102" y1="25" x2="102" y2="45" />
                <line x1="102" y1="45" x2="96" y2="65" />
                <line x1="102" y1="45" x2="108" y2="65" />
              </g>
            )}
          </svg>
          <div className="text-[11px] leading-snug text-slate-600 dark:text-slate-300 max-w-[160px]">
            <span className="font-semibold text-[#1769FF] block">{cameraGuidance.recommendedAngle}</span>
            {cameraGuidance.phoneHeight}
          </div>
        </div>
      </div>

      {/* Checklist Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3.5 space-y-1">
          <div className="font-semibold text-[#101828] dark:text-white flex items-center gap-1.5">
            <Smartphone className="w-4 h-4 text-[#1769FF]" />
            <span>Phone Height & Angle</span>
          </div>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Place upright at {cameraGuidance.phoneHeight.toLowerCase()} ({cameraGuidance.recommendedAngle}).
          </p>
        </div>

        <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3.5 space-y-1">
          <div className="font-semibold text-[#101828] dark:text-white flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
            <span>Distance & Full Body</span>
          </div>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Stand {cameraGuidance.distanceMeters}. {cameraGuidance.framingTip}
          </p>
        </div>

        <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3.5 space-y-1">
          <div className="font-semibold text-[#101828] dark:text-white flex items-center gap-1.5">
            <Sun className="w-4 h-4 text-amber-500" />
            <span>Lighting & Clear Lens</span>
          </div>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Train in bright even lighting without strong backlight and keep the camera unobstructed.
          </p>
        </div>

        <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3.5 space-y-1">
          <div className="font-semibold text-[#101828] dark:text-white flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#1769FF]" />
            <span>Private On-Device AI</span>
          </div>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            MediaPipe runs locally in memory. Zero footage is uploaded or saved.
          </p>
        </div>
      </div>

      {/* Session Controls & Preferences */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 block">
            Camera & Coach Feedback
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onChangeFacing(facingMode === 'user' ? 'environment' : 'user')}
              className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
            >
              <Camera className="w-4 h-4 text-[#1769FF]" />
              <span>{facingMode === 'user' ? 'Front Camera' : 'Rear Camera'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleVoice}
              className={`min-h-[44px] px-3.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition ${
                voiceEnabled
                  ? 'border-[#1769FF] bg-[#1769FF]/10 text-[#1769FF]'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span>{voiceEnabled ? 'Voice Coach On' : 'Voice Off'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleVibration}
              className={`min-h-[44px] px-3.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition ${
                vibrationEnabled
                  ? 'border-[#16A34A] bg-[#16A34A]/10 text-[#16A34A]'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Vibrate className="w-4 h-4" />
              <span>{vibrationEnabled ? 'Vibration On' : 'Vibration Off'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Target Sets
            </span>
            <input
              type="number"
              min={1}
              max={10}
              value={targetSets}
              onChange={(e) => onChangeTargetSets(Math.max(1, Number(e.target.value) || 1))}
              className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm font-mono-num"
            />
          </label>

          {isIsometric ? (
            <label className="block">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Hold Target (sec)
              </span>
              <input
                type="number"
                min={10}
                max={300}
                step={5}
                value={targetHoldSeconds}
                onChange={(e) => onChangeTargetHold(Math.max(10, Number(e.target.value) || 30))}
                className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm font-mono-num"
              />
            </label>
          ) : (
            <label className="block">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Target Reps / Set
              </span>
              <input
                type="number"
                min={3}
                max={50}
                value={targetReps}
                onChange={(e) => onChangeTargetReps(Math.max(1, Number(e.target.value) || 10))}
                className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm font-mono-num"
              />
            </label>
          )}
        </div>
      </div>

      {/* Camera Permission Explanation / Error State */}
      {cameraError && (
        <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 p-4 space-y-2 text-xs text-rose-900 dark:text-rose-200">
          <p className="font-semibold">Camera Access Notice</p>
          <p className="leading-relaxed">{cameraError}</p>
          {permissionDenied && (
            <p className="text-[11px] opacity-90">
              Android tip: Tap Settings &gt; Apps &gt; FitPlanner AI (or Chrome site settings) &gt; Permissions &gt; Camera &gt; Allow.
            </p>
          )}
        </div>
      )}

      {/* Primary Action Row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
        <button
          type="button"
          onClick={onStartCamera}
          disabled={isStarting}
          className="flex-1 min-h-[48px] px-5 rounded-xl bg-[#1769FF] hover:bg-[#1255D6] text-white text-sm font-semibold flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-60 transition"
        >
          <Camera className="w-4 h-4" />
          <span>{isStarting ? 'Requesting Camera...' : 'Allow Camera & Start Live Training'}</span>
        </button>

        <button
          type="button"
          onClick={onManualFallback}
          className="min-h-[48px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap hover:border-[#1769FF]"
        >
          Use Manual Tracking Fallback
        </button>
      </div>
    </div>
  );
};
