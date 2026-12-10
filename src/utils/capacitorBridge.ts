import { Camera } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { isAndroidWebViewBridge, nativeVibrate } from './androidNativeBridge';

export type CameraFacing = 'user' | 'environment';

export interface CameraAcquisitionResult {
  stream: MediaStream | null;
  errorType:
    | 'none'
    | 'permission_denied'
    | 'not_found'
    | 'in_use'
    | 'unsupported'
    | 'unknown';
  message: string;
}

export function isNativeCapacitor(): boolean {
  return Capacitor.isNativePlatform() || isAndroidWebViewBridge();
}

export function getRuntimePlatformLabel(): string {
  const platform = Capacitor.getPlatform();
  if (isAndroidWebViewBridge()) return 'Android App (Hybrid Live WebView)';
  if (platform === 'android') return 'Android App (Capacitor)';
  if (platform === 'ios') return 'iOS App (Capacitor)';
  return 'Web / Android Browser';
}

/**
 * Ensures runtime camera permission on Capacitor Android/iOS and opens a real-time
 * MediaStream suitable for on-device pose estimation without storing or uploading video.
 */
export async function acquireLiveCameraStream(
  facingMode: CameraFacing
): Promise<CameraAcquisitionResult> {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    return {
      stream: null,
      errorType: 'unsupported',
      message:
        'Live camera capture is unavailable in this browser or context (requires HTTPS or localhost). You can continue with manual tracking.',
    };
  }

  // On Capacitor native Android/iOS, verify and request OS camera permission first so
  // BridgeWebChromeClient.onPermissionRequest grants getUserMedia seamlessly.
  if (Capacitor.isNativePlatform()) {
    try {
      const current = await Camera.checkPermissions();
      if (current.camera !== 'granted') {
        const requested = await Camera.requestPermissions({ permissions: ['camera'] });
        if (requested.camera === 'denied') {
          return {
            stream: null,
            errorType: 'permission_denied',
            message:
              'Camera permission was denied on your device. Open Android App Info > Permissions > Camera and select "Allow only while using the app", or switch to manual tracking.',
          };
        }
      }
    } catch {
      // Fall through to getUserMedia directly if native permission check throws
    }
  }

  const preferredConstraints: MediaStreamConstraints = {
    audio: false,
    video: {
      facingMode: { ideal: facingMode },
      width: { ideal: 640, max: 1280 },
      height: { ideal: 480, max: 720 },
      frameRate: { ideal: 30, max: 30 },
    },
  };

  try {
    const stream = await navigator.mediaDevices.getUserMedia(preferredConstraints);
    return { stream, errorType: 'none', message: '' };
  } catch (err) {
    // Fallback to relaxed constraints if ideal dimensions/facingMode aren't supported
    const domErr = err as DOMException | undefined;
    const name = domErr?.name || '';

    if (name === 'OverconstrainedError' || name === 'ConstraintNotSatisfiedError') {
      try {
        const fallbackStream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: true,
        });
        return { stream: fallbackStream, errorType: 'none', message: '' };
      } catch (innerErr) {
        const innerName = (innerErr as DOMException)?.name || '';
        return mapMediaError(innerName, (innerErr as Error)?.message);
      }
    }

    return mapMediaError(name, (err as Error)?.message);
  }
}

function mapMediaError(name: string, rawMessage?: string): CameraAcquisitionResult {
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
    return {
      stream: null,
      errorType: 'permission_denied',
      message:
        'Camera access was blocked. Tap the lock/camera icon in your browser address bar or Android App Permissions to allow Camera access, then retry.',
    };
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return {
      stream: null,
      errorType: 'not_found',
      message:
        'No usable camera was detected on this device. Connect a camera or continue with manual workout tracking.',
    };
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return {
      stream: null,
      errorType: 'in_use',
      message:
        'Your camera is currently busy in another app. Close other camera apps and tap Retry.',
    };
  }
  return {
    stream: null,
    errorType: 'unknown',
    message:
      rawMessage ||
      'Unable to start the live camera feed. You can retry or continue with manual workout tracking.',
  };
}

export function stopMediaStream(stream: MediaStream | null): void {
  if (!stream) return;
  for (const track of stream.getTracks()) {
    try {
      track.stop();
    } catch {
      // Ignore track shutdown errors
    }
  }
}

export async function triggerTactileFeedback(
  kind: 'rep' | 'warning' | 'set_done',
  enabled: boolean
): Promise<void> {
  if (!enabled) return;

  if (Capacitor.isNativePlatform()) {
    try {
      if (kind === 'rep') {
        await Haptics.impact({ style: ImpactStyle.Medium });
      } else if (kind === 'set_done') {
        await Haptics.notification({ type: NotificationType.Success });
      } else {
        await Haptics.notification({ type: NotificationType.Warning });
      }
      return;
    } catch {
      // Fallback to web Vibration API below
    }
  }

  if (nativeVibrate(kind === 'set_done' ? 180 : 55)) {
    return;
  }

  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      if (kind === 'rep') navigator.vibrate(45);
      else if (kind === 'set_done') navigator.vibrate([70, 50, 90]);
      else navigator.vibrate([35, 40, 35]);
    } catch {
      // Ignore vibration errors on unsupported browsers
    }
  }
}

let lastSpokenAt = 0;
let lastSpokenText = '';

export function speakCoachingCue(
  text: string,
  enabled: boolean,
  options: { priority?: boolean; cooldownMs?: number } = {}
): void {
  if (!enabled || !text) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  const now = Date.now();
  const cooldownMs = options.cooldownMs ?? 2800;

  if (!options.priority) {
    if (now - lastSpokenAt < cooldownMs) return;
    if (text === lastSpokenText && now - lastSpokenAt < 5500) return;
  }

  try {
    if (options.priority) {
      window.speechSynthesis.cancel();
    } else if (window.speechSynthesis.speaking) {
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.04;
    utterance.pitch = 1.0;
    utterance.volume = 0.95;
    lastSpokenAt = now;
    lastSpokenText = text;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis errors
  }
}

export function stopCoachingSpeech(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}

interface WakeLockSentinelLike {
  release: () => Promise<void>;
}

export async function acquireScreenWakeLock(): Promise<WakeLockSentinelLike | null> {
  if (typeof navigator === 'undefined') return null;
  const nav = navigator as Navigator & {
    wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
  };
  if (!nav.wakeLock?.request) return null;
  try {
    return await nav.wakeLock.request('screen');
  } catch {
    return null;
  }
}

export async function releaseScreenWakeLock(lock: WakeLockSentinelLike | null): Promise<void> {
  if (!lock) return;
  try {
    await lock.release();
  } catch {
    // Ignore
  }
}
