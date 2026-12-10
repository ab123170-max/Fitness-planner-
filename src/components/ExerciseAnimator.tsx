import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Download,
  Dumbbell,
  Image as ImageIcon,
  Loader2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  SkipBack,
  SkipForward,
  Video as VideoIcon,
  Volume2,
  VolumeX,
  Wind,
  X,
} from 'lucide-react';
import { getExerciseAnimation } from '../data/exerciseAnimations';
import { getExerciseMedia } from '../data/exerciseMedia';
import { Exercise } from '../types/fitness';
import { cacheExerciseMedia, isCacheStorageSupported, isExerciseMediaCached } from '../utils/mediaCache';

const SLOW_MO_SPEEDS: readonly { value: number; label: string }[] = [
  { value: 0.25, label: '0.25x' },
  { value: 0.5, label: '0.5x Slow' },
  { value: 1, label: '1x Normal' },
];

const ALL_SPEEDS: readonly { value: number; label: string }[] = [
  { value: 0.25, label: '0.25x' },
  { value: 0.5, label: '0.5x Slow' },
  { value: 1, label: '1x Normal' },
  { value: 1.5, label: '1.5x' },
];

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const mins = Math.floor(total / 60);
  const rem = total % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

interface ExerciseAnimatorProps {
  exercise: Exercise;
  /** Lightweight real-photo thumbnail for library & machine grid cards */
  cardPreview?: boolean;
  /** Compact player mode for Active Workout / Daily Workout / Live Split screen */
  workoutCompact?: boolean;
  /** Override machine-specific setup callout banner */
  machineSetupBanner?: string;
  /** Previous & Next exercise navigation */
  onPrevExercise?: () => void;
  onNextExercise?: () => void;
  prevDisabled?: boolean;
  nextDisabled?: boolean;
  /** Fires each time a video cycle completes during continuous play */
  onRepComplete?: (repNumber: number) => void;
  /** Optional prescribed sets/reps label shown cleanly inside player & fullscreen HUD */
  prescribedMeta?: string;
}

export const ExerciseAnimator: React.FC<ExerciseAnimatorProps> = ({
  exercise,
  cardPreview = false,
  workoutCompact = false,
  machineSetupBanner,
  onPrevExercise,
  onNextExercise,
  prevDisabled = false,
  nextDisabled = false,
  onRepComplete,
  prescribedMeta,
}) => {
  const media = useMemo(() => getExerciseMedia(exercise.id), [exercise.id]);
  const metaSpec = useMemo(() => getExerciseAnimation(exercise.id), [exercise.id]);

  const [activeVideoIdx, setActiveVideoIdx] = useState<number>(0);
  const [viewMode, setViewMode] = useState<'primary' | 'photos'>('primary');
  const [photoStage, setPhotoStage] = useState<'start' | 'peak' | 'split'>('split');

  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [loopEnabled, setLoopEnabled] = useState<boolean>(true);
  const [speed, setSpeed] = useState<number>(1);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);

  const [isBuffering, setIsBuffering] = useState<boolean>(false);
  const [videoFailed, setVideoFailed] = useState<boolean>(false);
  const [gifFailed, setGifFailed] = useState<boolean>(false);
  const [cardImgFailed, setCardImgFailed] = useState<boolean>(false);
  const [photoLoadErrors, setPhotoLoadErrors] = useState<Record<string, boolean>>({});

  const [isFullScreen, setIsFullScreen] = useState<boolean>(false);
  const [isCached, setIsCached] = useState<boolean>(false);
  const [isCaching, setIsCaching] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fullScreenRef = useRef<HTMLDivElement | null>(null);
  const prevTimeRef = useRef<number>(0);
  const repCountRef = useRef<number>(0);
  const onRepCompleteRef = useRef(onRepComplete);

  useEffect(() => {
    onRepCompleteRef.current = onRepComplete;
  }, [onRepComplete]);

  // Reset media state cleanly when switching exercises
  useEffect(() => {
    setActiveVideoIdx(0);
    setViewMode('primary');
    setPhotoStage(media?.photos.peakUrl ? 'split' : 'start');
    setIsPlaying(true);
    setSpeed(1);
    setCurrentTime(0);
    setDuration(0);
    setVideoFailed(false);
    setGifFailed(false);
    setCardImgFailed(false);
    setPhotoLoadErrors({});
    setIsBuffering(Boolean(media?.kind === 'video'));
    prevTimeRef.current = 0;
    repCountRef.current = 0;
  }, [exercise.id, media]);

  // Check offline cache status
  useEffect(() => {
    let active = true;
    if (!media || cardPreview || !isCacheStorageSupported()) {
      setIsCached(false);
      return;
    }
    void isExerciseMediaCached(media).then((cached) => {
      if (active) setIsCached(cached);
    });
    return () => {
      active = false;
    };
  }, [media, cardPreview]);

  // Sync playbackRate onto active <video>
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.playbackRate = speed;
  }, [speed, activeVideoIdx, isFullScreen, viewMode]);

  // Escape key handling for fullscreen overlay
  useEffect(() => {
    if (!isFullScreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullScreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullScreen]);

  const enterFullScreen = () => {
    setIsFullScreen(true);
    try {
      if (fullScreenRef.current?.requestFullscreen) {
        void fullScreenRef.current.requestFullscreen().catch(() => {});
      }
    } catch {
      // Responsive fixed overlay already covers full screen
    }
  };

  const exitFullScreen = () => {
    setIsFullScreen(false);
    try {
      if (typeof document !== 'undefined' && document.fullscreenElement) {
        void document.exitFullscreen().catch(() => {});
      }
    } catch {
      // Ignore fullscreen exit errors
    }
  };

  const handleSaveOffline = async () => {
    if (!media || isCaching) return;
    setIsCaching(true);
    const ok = await cacheExerciseMedia(media, false);
    setIsCached(ok);
    setIsCaching(false);
  };

  if (!media) {
    if (cardPreview) {
      return (
        <div className="w-16 h-14 sm:w-20 sm:h-16 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden shrink-0 flex items-center justify-center text-slate-400">
          <Dumbbell className="w-4 h-4 sm:w-5 sm:h-5" />
        </div>
      );
    }

    return (
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 text-center space-y-2">
        <div className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 mx-auto flex items-center justify-center">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <h3 className="font-semibold text-base text-[#101828] dark:text-white">
          Demonstration Media Unavailable
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          No verified photo or video demonstration is cached for {exercise.name}. Follow the step-by-step instructions below.
        </p>
      </div>
    );
  }

  // Library / Machine Grid Card Thumbnail (Real Human Photo)
  if (cardPreview) {
    const thumbUrl = media.photos.startUrl || media.gifUrl;
    const hasVideo = media.kind === 'video' && (media.videos?.length ?? 0) > 0;
    const hasGif = media.kind === 'gif' && Boolean(media.gifUrl);

    return (
      <div className="relative w-16 h-14 sm:w-20 sm:h-16 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 overflow-hidden shrink-0 flex items-center justify-center">
        {!cardImgFailed && thumbUrl ? (
          <img
            src={thumbUrl}
            alt={exercise.name}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setCardImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <Dumbbell className="w-5 h-5 text-slate-400" />
        )}
        {(hasVideo || hasGif) && (
          <span
            aria-hidden="true"
            className="absolute bottom-1 right-1 w-4 h-4 sm:w-5 sm:h-5 rounded-md bg-slate-950/75 text-white flex items-center justify-center"
          >
            <Play className="w-2.5 h-2.5 fill-current" />
          </span>
        )}
      </div>
    );
  }

  const activeVideo =
    media.kind === 'video' && media.videos && media.videos.length > 0
      ? media.videos[Math.min(activeVideoIdx, media.videos.length - 1)]
      : undefined;

  const isVideoActive = Boolean(activeVideo && !videoFailed && viewMode === 'primary');
  const isGifActive = Boolean(media.kind === 'gif' && media.gifUrl && !gifFailed && viewMode === 'primary');
  const isPhotoSequenceView = !isVideoActive && !isGifActive;

  const handleTogglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      void vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  };

  const handleReplay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.currentTime = 0;
    setCurrentTime(0);
    prevTimeRef.current = 0;
    void vid.play().catch(() => {});
  };

  const handleSeek = (val: number) => {
    const vid = videoRef.current;
    if (!vid || !Number.isFinite(vid.duration) || vid.duration <= 0) return;
    const nextSec = (val / 100) * vid.duration;
    vid.currentTime = nextSec;
    setCurrentTime(nextSec);
  };

  const speedChoices = workoutCompact && !isFullScreen ? SLOW_MO_SPEEDS : ALL_SPEEDS;
  const progressPct = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  const renderPhotoStage = (fullView: boolean) => {
    const hasPeak = Boolean(media.photos.peakUrl);
    const activeStage = hasPeak ? photoStage : 'start';
    const startErr = Boolean(photoLoadErrors.start);
    const peakErr = Boolean(photoLoadErrors.peak);

    const splitFrameHeightClass = fullView
      ? 'h-48 sm:h-[46vh] min-h-[160px]'
      : workoutCompact
      ? 'h-28 sm:h-36'
      : 'h-32 sm:h-48 md:h-56';

    const singleFrameHeightClass = fullView
      ? 'h-[44vh] sm:h-[54vh] min-h-[200px]'
      : workoutCompact
      ? 'h-36 sm:h-48'
      : 'h-44 sm:h-64 md:h-72';

    if (activeStage === 'split' && hasPeak) {
      return (
        <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
          {/* Starting Position Photo */}
          <div className="rounded-xl sm:rounded-2xl bg-slate-950 border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
            <div className="px-2 sm:px-3 py-1 bg-slate-900/95 border-b border-slate-800 flex items-center justify-between gap-1 text-[10px] sm:text-[11px] font-semibold text-slate-200">
              <span className="truncate">01 · Start</span>
              <span className="text-[#60A5FA] shrink-0 hidden sm:inline">Setup</span>
            </div>
            <div className={`relative w-full ${splitFrameHeightClass} bg-slate-900 flex items-center justify-center`}>
              {!startErr ? (
                <img
                  src={media.photos.startUrl}
                  alt={`${exercise.name} starting position`}
                  referrerPolicy="no-referrer"
                  onError={() => setPhotoLoadErrors((p) => ({ ...p, start: true }))}
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="flex flex-col items-center gap-1.5 text-slate-400 p-4 text-center">
                  <ImageIcon className="w-6 h-6" />
                  <span className="text-xs">Photo unavailable offline. Tap Save Offline when connected.</span>
                </div>
              )}
            </div>
          </div>

          {/* Peak Movement Photo */}
          <div className="rounded-xl sm:rounded-2xl bg-slate-950 border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
            <div className="px-2 sm:px-3 py-1 bg-slate-900/95 border-b border-slate-800 flex items-center justify-between gap-1 text-[10px] sm:text-[11px] font-semibold text-slate-200">
              <span className="truncate">02 · Peak</span>
              <span className="text-[#34D399] shrink-0 hidden sm:inline">Execution</span>
            </div>
            <div className={`relative w-full ${splitFrameHeightClass} bg-slate-900 flex items-center justify-center`}>
              {!peakErr && media.photos.peakUrl ? (
                <img
                  src={media.photos.peakUrl}
                  alt={`${exercise.name} peak movement`}
                  referrerPolicy="no-referrer"
                  onError={() => setPhotoLoadErrors((p) => ({ ...p, peak: true }))}
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="flex flex-col items-center gap-1.5 text-slate-400 p-4 text-center">
                  <ImageIcon className="w-6 h-6" />
                  <span className="text-xs">Photo unavailable offline.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    const chosenUrl =
      activeStage === 'peak' && media.photos.peakUrl
        ? media.photos.peakUrl
        : media.photos.startUrl;
    const chosenErr = activeStage === 'peak' ? peakErr : startErr;

    return (
      <div className="rounded-2xl bg-slate-950 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className={`relative w-full ${singleFrameHeightClass} flex items-center justify-center bg-slate-900`}>
          {!chosenErr ? (
            <img
              src={chosenUrl}
              alt={`${exercise.name} ${activeStage === 'peak' ? 'peak movement' : 'starting position'}`}
              referrerPolicy="no-referrer"
              onError={() =>
                setPhotoLoadErrors((p) => ({
                  ...p,
                  [activeStage === 'peak' ? 'peak' : 'start']: true,
                }))
              }
              className="w-full h-full object-contain"
            />
          ) : (
            <div className="flex flex-col items-center gap-1.5 text-slate-400 p-4 text-center">
              <ImageIcon className="w-7 h-7" />
              <span className="text-xs">Form photograph could not be loaded right now.</span>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderPlayerContent = (fullView: boolean) => (
    <div
      className={
        fullView
          ? 'w-full h-full max-w-5xl mx-auto flex flex-col justify-between gap-3 p-3 sm:p-5 overflow-y-auto'
          : 'space-y-3'
      }
    >
      {/* Top Status & Quick Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs font-semibold text-[#1769FF] truncate">
            {fullView
              ? `${exercise.name}${prescribedMeta ? ` · ${prescribedMeta}` : ''} · `
              : ''}
            {isVideoActive
              ? 'Real Gym Demonstration Video'
              : isGifActive
              ? 'Real Movement Loop (GIF)'
              : 'Real Form Photography Sequence'}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 truncate">
            Target: <strong className="text-[#101828] dark:text-white">{exercise.primaryMuscle}</strong> ·{' '}
            {exercise.equipment}
            {metaSpec?.breathSummary ? ` · ${metaSpec.breathSummary}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {(media.kind === 'video' || media.kind === 'gif') && (
            <button
              type="button"
              onClick={() => setViewMode((m) => (m === 'primary' ? 'photos' : 'primary'))}
              className="min-h-[40px] px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 hover:border-[#1769FF] transition"
            >
              {viewMode === 'primary' ? (
                <>
                  <ImageIcon className="w-3.5 h-3.5 text-[#1769FF]" />
                  <span>Form Photos</span>
                </>
              ) : (
                <>
                  <VideoIcon className="w-3.5 h-3.5 text-[#1769FF]" />
                  <span>{media.kind === 'gif' ? 'Back to GIF' : 'Back to Video'}</span>
                </>
              )}
            </button>
          )}

          {isCacheStorageSupported() && (
            <button
              type="button"
              onClick={handleSaveOffline}
              disabled={isCaching}
              className={`min-h-[40px] px-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition ${
                isCached
                  ? 'border-[#16A34A]/40 bg-emerald-50 dark:bg-emerald-950/30 text-[#16A34A]'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#1769FF]'
              }`}
            >
              {isCaching ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : isCached ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">{isCached ? 'Saved Offline' : 'Save Offline'}</span>
            </button>
          )}

          {fullView ? (
            <button
              type="button"
              onClick={exitFullScreen}
              aria-label="Exit full-screen player"
              className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Minimize2 className="w-4 h-4" />
              <span>Close</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={enterFullScreen}
              aria-label="Full-screen demonstration"
              className="min-h-[40px] px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1 hover:border-[#1769FF] transition"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Full Screen</span>
            </button>
          )}
        </div>
      </div>

      {/* Multi-Demonstrator Switcher (Male / Female / Alt Gym Angle Videos) */}
      {isVideoActive && media.videos && media.videos.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1">
            Demonstrator:
          </span>
          {media.videos.map((v, idx) => (
            <button
              key={v.url}
              type="button"
              onClick={() => {
                setActiveVideoIdx(idx);
                setVideoFailed(false);
                setIsBuffering(true);
                setCurrentTime(0);
                setIsPlaying(true);
              }}
              className={`min-h-[34px] px-2.5 rounded-lg border text-xs font-semibold transition ${
                activeVideoIdx === idx
                  ? 'bg-[#1769FF] text-white border-[#1769FF]'
                  : 'bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-[#1769FF]/50'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      )}

      {/* Primary Real Media Stage */}
      {isVideoActive && activeVideo && (
        <div className="space-y-2.5">
          <div
            className={`relative w-full rounded-2xl bg-slate-950 border border-slate-200 dark:border-slate-800 overflow-hidden flex items-center justify-center ${
              fullView
                ? 'flex-1 min-h-[220px] max-h-[58vh]'
                : workoutCompact
                ? 'aspect-video max-h-[185px] sm:max-h-[230px]'
                : 'aspect-video max-h-[220px] sm:max-h-[320px] lg:max-h-[380px]'
            }`}
          >
            <video
              key={activeVideo.url}
              ref={videoRef}
              src={activeVideo.url}
              poster={media.photos.startUrl}
              playsInline
              autoPlay
              muted={isMuted}
              loop={loopEnabled}
              preload="metadata"
              onLoadStart={() => setIsBuffering(true)}
              onWaiting={() => setIsBuffering(true)}
              onCanPlay={() => {
                setIsBuffering(false);
                if (videoRef.current) {
                  videoRef.current.playbackRate = speed;
                }
              }}
              onLoadedMetadata={(e) => {
                const vid = e.currentTarget;
                setDuration(vid.duration || 0);
                vid.playbackRate = speed;
                setIsBuffering(false);
              }}
              onTimeUpdate={(e) => {
                const vid = e.currentTarget;
                const now = vid.currentTime || 0;
                if (loopEnabled && prevTimeRef.current > 1 && now < 0.45 && prevTimeRef.current - now > 0.8) {
                  repCountRef.current += 1;
                  onRepCompleteRef.current?.(repCountRef.current);
                }
                prevTimeRef.current = now;
                setCurrentTime(now);
              }}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => {
                repCountRef.current += 1;
                onRepCompleteRef.current?.(repCountRef.current);
                if (!loopEnabled) setIsPlaying(false);
              }}
              onError={() => {
                setIsBuffering(false);
                setVideoFailed(true);
              }}
              className="w-full h-full object-contain"
            />

            {isBuffering && (
              <div className="absolute inset-0 bg-slate-950/55 flex flex-col items-center justify-center gap-2 text-white pointer-events-none">
                <Loader2 className="w-7 h-7 animate-spin text-[#60A5FA]" />
                <span className="text-xs font-medium">Loading real exercise video…</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => setIsMuted((m) => !m)}
              aria-label={isMuted ? 'Unmute video' : 'Mute video'}
              className="absolute bottom-2.5 right-2.5 min-h-[36px] min-w-[36px] rounded-lg bg-slate-950/75 text-white border border-white/15 flex items-center justify-center hover:bg-slate-900 transition"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>

          {/* Real Video Scrub Timeline */}
          <div className="flex items-center gap-2.5">
            <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400 shrink-0 w-9">
              {formatSeconds(currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(progressPct)}
              onChange={(e) => handleSeek(Number(e.target.value))}
              aria-label="Scrub video timeline"
              className="w-full accent-[#1769FF] cursor-pointer"
            />
            <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400 shrink-0 w-9 text-right">
              {formatSeconds(duration)}
            </span>
          </div>

          {/* Genuine Video Transport + Slow-Motion Speed Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleTogglePlay}
                className="min-h-[44px] px-4 rounded-xl bg-[#1769FF] text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap hover:bg-[#1255D6] transition"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-4 h-4" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    <span>Play</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleReplay}
                className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 whitespace-nowrap hover:border-[#1769FF]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Replay</span>
              </button>

              <button
                type="button"
                onClick={() => setLoopEnabled((prev) => !prev)}
                className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition ${
                  loopEnabled
                    ? 'border-[#16A34A]/50 text-[#16A34A] bg-emerald-50/60 dark:bg-emerald-950/20'
                    : 'border-slate-200 dark:border-slate-700 text-slate-500'
                }`}
              >
                <Repeat className="w-3.5 h-3.5" />
                <span>{loopEnabled ? 'Loop On' : 'Loop Off'}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl shrink-0">
              {speedChoices.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => setSpeed(s.value)}
                  aria-label={`Set video playback speed to ${s.label}`}
                  className={`min-h-[38px] px-2.5 rounded-lg font-mono-num text-xs font-semibold whitespace-nowrap transition ${
                    speed === s.value
                      ? 'bg-white dark:bg-slate-900 text-[#1769FF] shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Real Looping GIF Stage */}
      {isGifActive && media.gifUrl && (
        <div className="space-y-2">
          <div
            className={`relative w-full rounded-2xl bg-slate-950 border border-slate-200 dark:border-slate-800 overflow-hidden flex items-center justify-center ${
              fullView
                ? 'flex-1 min-h-[220px] max-h-[58vh]'
                : workoutCompact
                ? 'h-36 sm:h-48'
                : 'h-44 sm:h-64 lg:h-72'
            }`}
          >
            <img
              src={media.gifUrl}
              alt={`${exercise.name} live movement loop`}
              referrerPolicy="no-referrer"
              onLoad={() => setIsBuffering(false)}
              onError={() => {
                setIsBuffering(false);
                setGifFailed(true);
              }}
              className="w-full h-full object-contain"
            />
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Continuous real human demonstration GIF loop · Switch to Form Photos above to inspect Starting &amp; Peak positions.
          </p>
        </div>
      )}

      {/* Honest Real Form Photo Viewer (Default for Photo Exercises or Fallback when Video Fails) */}
      {isPhotoSequenceView && (
        <div className="space-y-2.5">
          {videoFailed && media.kind === 'video' && (
            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900 dark:text-amber-200">
              <span>
                Video stream unavailable offline — showing verified human form photography instead.
              </span>
              <button
                type="button"
                onClick={() => {
                  setVideoFailed(false);
                  setViewMode('primary');
                  setIsBuffering(true);
                }}
                className="font-semibold text-[#1769FF] hover:underline"
              >
                Retry Video
              </button>
            </div>
          )}

          {media.photos.peakUrl && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                {(
                  [
                    { id: 'split', label: 'Start & Peak' },
                    { id: 'start', label: 'Starting Position' },
                    { id: 'peak', label: 'Peak Movement' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPhotoStage(tab.id)}
                    className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition ${
                      photoStage === tab.id
                        ? 'bg-white dark:bg-slate-900 text-[#1769FF] shadow-sm'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Real form progression photography
              </span>
            </div>
          )}

          {renderPhotoStage(fullView)}
        </div>
      )}

      {/* Machine Setup Cue Banner */}
      {(machineSetupBanner || metaSpec?.machineSetupCue) && (
        <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/60 px-3 py-2 text-xs text-amber-900 dark:text-amber-200">
          <span className="font-semibold">Machine Alignment Setup: </span>
          {machineSetupBanner || metaSpec?.machineSetupCue}
        </div>
      )}

      {/* Footer: Breathing Summary, Attribution & Previous/Next Exercise Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-100 dark:border-slate-800">
        <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1">
          {!workoutCompact && metaSpec?.alignmentCue && (
            <span className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
              <span>{metaSpec.alignmentCue}</span>
            </span>
          )}
          {workoutCompact && metaSpec?.breathSummary && (
            <span className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
              <Wind className="w-3.5 h-3.5 text-[#1769FF] shrink-0" />
              <span>{metaSpec.breathSummary}</span>
            </span>
          )}
          <span className="opacity-75">· Source: {media.sourceAttribution}</span>
        </div>

        {(onPrevExercise || onNextExercise) && (
          <div className="flex items-center gap-1.5 ml-auto">
            <button
              type="button"
              disabled={!onPrevExercise || prevDisabled}
              onClick={onPrevExercise}
              className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 disabled:opacity-40 hover:border-[#1769FF] transition whitespace-nowrap"
            >
              <SkipBack className="w-3.5 h-3.5" />
              <span>Previous Exercise</span>
            </button>
            <button
              type="button"
              disabled={!onNextExercise || nextDisabled}
              onClick={onNextExercise}
              className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 disabled:opacity-40 hover:border-[#1769FF] transition whitespace-nowrap"
            >
              <span>Next Exercise</span>
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-3.5 sm:p-4">
        {renderPlayerContent(false)}
      </div>

      {/* Responsive Full-Screen Real Media Modal */}
      {isFullScreen && (
        <div
          ref={fullScreenRef}
          role="dialog"
          aria-modal="true"
          aria-label={`${exercise.name} full-screen demonstration`}
          className="fixed inset-0 z-50 bg-slate-50 dark:bg-slate-950 flex flex-col"
        >
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <span className="font-display font-bold text-base text-[#101828] dark:text-white truncate">
              {exercise.name} · {exercise.primaryMuscle}
            </span>
            <button
              type="button"
              onClick={exitFullScreen}
              aria-label="Close full-screen mode"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">{renderPlayerContent(true)}</div>
        </div>
      )}
    </>
  );
};
