import { DailyStepRecord } from '../types/fitness';
import { toLocalDateKey } from './fitnessMath';

export interface StepMetrics {
  distanceKm: number;
  activeMinutes: number;
  estimatedCalories: number;
}

export function calculateStepMetrics(
  totalSteps: number,
  weightKg = 70,
  heightCm = 172
): StepMetrics {
  const safeSteps = Math.max(0, Math.round(totalSteps));
  const strideCm = Math.max(55, Math.min(95, (heightCm || 172) * 0.414));
  const distanceKm = Number(((safeSteps * strideCm) / 100000).toFixed(2));
  const activeMinutes = Math.round(safeSteps / 100);
  // Conservative step expenditure calibrated by body weight (~0.04 kcal * weightKg/70 per step)
  const estimatedCalories = Math.round(safeSteps * 0.04 * (Math.max(40, weightKg) / 70));
  return { distanceKm, activeMinutes, estimatedCalories };
}

/**
 * Merges daily step totals cleanly with high-water-mark deduplication:
 * - sensorSteps never double-counts manualSteps.
 * - incomingSensorSteps can either represent cumulative hardware sensor reading (never shrinks same day)
 *   or an incremental step delta when `isDelta = true`.
 */
export function buildMergedStepRecord(params: {
  existing: DailyStepRecord | undefined;
  dateKey?: string;
  goalSteps: number;
  weightKg: number;
  heightCm: number;
  sensorDelta?: number;
  absoluteSensorHighWater?: number;
  manualDelta?: number;
  setManualTotal?: number;
}): DailyStepRecord {
  const dateKey = params.dateKey || toLocalDateKey(new Date());
  const prevSensor = params.existing?.sensorSteps || 0;
  const prevManual = params.existing?.manualSteps || 0;

  let sensorSteps = prevSensor;
  if (typeof params.sensorDelta === 'number' && params.sensorDelta > 0) {
    sensorSteps += Math.round(params.sensorDelta);
  }
  if (typeof params.absoluteSensorHighWater === 'number') {
    sensorSteps = Math.max(sensorSteps, Math.round(params.absoluteSensorHighWater));
  }

  let manualSteps = prevManual;
  if (typeof params.manualDelta === 'number') {
    manualSteps = Math.max(0, manualSteps + Math.round(params.manualDelta));
  }
  if (typeof params.setManualTotal === 'number') {
    manualSteps = Math.max(0, Math.round(params.setManualTotal));
  }

  const totalSteps = sensorSteps + manualSteps;
  const metrics = calculateStepMetrics(totalSteps, params.weightKg, params.heightCm);

  return {
    id: dateKey,
    dateKey,
    sensorSteps,
    manualSteps,
    totalSteps,
    goalSteps: Math.max(1000, params.goalSteps || params.existing?.goalSteps || 8000),
    distanceKm: metrics.distanceKm,
    activeMinutes: metrics.activeMinutes,
    estimatedCalories: metrics.estimatedCalories,
    updatedAt: new Date().toISOString(),
  };
}

export type MotionSensorSupportStatus = 'supported' | 'needs_permission' | 'unavailable';

export function getMotionSensorSupport(): MotionSensorSupportStatus {
  if (typeof window === 'undefined') return 'unavailable';
  const hasDeviceMotion = 'DeviceMotionEvent' in window;
  if (!hasDeviceMotion) return 'unavailable';
  const anyMotion = window.DeviceMotionEvent as unknown as {
    requestPermission?: () => Promise<'granted' | 'denied'>;
  };
  if (typeof anyMotion.requestPermission === 'function') {
    return 'needs_permission';
  }
  return 'supported';
}

export async function requestMotionSensorPermission(): Promise<boolean> {
  if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) return false;
  const anyMotion = window.DeviceMotionEvent as unknown as {
    requestPermission?: () => Promise<'granted' | 'denied'>;
  };
  if (typeof anyMotion.requestPermission === 'function') {
    try {
      const res = await anyMotion.requestPermission();
      return res === 'granted';
    } catch {
      return false;
    }
  }
  return true;
}

/**
 * Attaches an accelerometer peak-detection step listener.
 * Uses gravity low-pass filter + dynamic magnitude threshold + 290ms refractory window
 * so random device jitter does not inflate steps.
 */
export function startLiveStepDetector(
  onStepsDetected: (count: number) => void,
  onSensorSignal?: (hasReading: boolean) => void
): () => void {
  if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) {
    return () => {};
  }

  let avgMag = 9.81;
  let lastStepTs = 0;
  let aboveThreshold = false;
  let signalReported = false;

  const handleMotion = (ev: DeviceMotionEvent) => {
    const acc = ev.accelerationIncludingGravity || ev.acceleration;
    if (!acc) return;
    const x = acc.x ?? 0;
    const y = acc.y ?? 0;
    const z = acc.z ?? 0;
    if (x === 0 && y === 0 && z === 0) return;

    if (!signalReported) {
      signalReported = true;
      onSensorSignal?.(true);
    }

    const mag = Math.sqrt(x * x + y * y + z * z);
    avgMag = avgMag * 0.92 + mag * 0.08;
    const delta = mag - avgMag;
    const now = performance.now();

    const threshold = ev.accelerationIncludingGravity ? 1.85 : 1.45;
    if (delta > threshold && !aboveThreshold && now - lastStepTs > 290) {
      aboveThreshold = true;
      lastStepTs = now;
      onStepsDetected(1);
    } else if (delta < threshold * 0.45) {
      aboveThreshold = false;
    }
  };

  window.addEventListener('devicemotion', handleMotion);
  return () => {
    window.removeEventListener('devicemotion', handleMotion);
  };
}
