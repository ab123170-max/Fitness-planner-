import { Capacitor } from '@capacitor/core';
import { ReminderItem } from '../types/fitness';

export interface NativeAndroidAppInfo {
  packageId: string;
  versionName: string;
  versionCode: number;
  webUrl: string;
  sdkInt: number;
  isHybridShell: boolean;
}

export function isAndroidWebViewBridge(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.FitPlannerAndroid && window.FitPlannerAndroid.isNativeHybrid?.())
  );
}

export function getNativeAndroidAppInfo(): NativeAndroidAppInfo | null {
  if (typeof window === 'undefined' || !window.FitPlannerAndroid?.getAppVersionInfo) {
    return null;
  }
  try {
    const raw = window.FitPlannerAndroid.getAppVersionInfo();
    const parsed = JSON.parse(raw) as Partial<NativeAndroidAppInfo>;
    if (!parsed || typeof parsed.packageId !== 'string') return null;
    return {
      packageId: parsed.packageId,
      versionName: parsed.versionName || '2.5.0',
      versionCode: typeof parsed.versionCode === 'number' ? parsed.versionCode : 1,
      webUrl: parsed.webUrl || '',
      sdkInt: typeof parsed.sdkInt === 'number' ? parsed.sdkInt : 0,
      isHybridShell: Boolean(parsed.isHybridShell ?? true),
    };
  } catch {
    return null;
  }
}

export function clearOutdatedNativeWebCache(): void {
  if (typeof window === 'undefined') return;
  try {
    window.FitPlannerAndroid?.clearOutdatedWebCache?.();
  } catch {
    // Ignore when running outside Android APK
  }
}

export function nativeVibrate(durationMs: number): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (window.FitPlannerAndroid?.vibrate) {
      return Boolean(window.FitPlannerAndroid.vibrate(durationMs));
    }
  } catch {
    // Fallback to Capacitor/Web API
  }
  return false;
}

export function getNativeHardwareStepsToday(): number | null {
  if (typeof window === 'undefined' || !window.FitPlannerAndroid?.getHardwareStepsToday) {
    return null;
  }
  try {
    const steps = Number(window.FitPlannerAndroid.getHardwareStepsToday());
    return Number.isFinite(steps) && steps >= 0 ? Math.floor(steps) : null;
  } catch {
    return null;
  }
}

export function startNativeStepCounterService(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return Boolean(window.FitPlannerAndroid?.startStepCounterService?.());
  } catch {
    return false;
  }
}

export function stopNativeStepCounterService(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return Boolean(window.FitPlannerAndroid?.stopStepCounterService?.());
  } catch {
    return false;
  }
}

export function updateNativeWorkoutNotification(title: string, subtitle: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.FitPlannerAndroid?.startWorkoutNotification?.(title, subtitle);
  } catch {
    // Ignore outside Android APK
  }
}

export function clearNativeWorkoutNotification(): void {
  if (typeof window === 'undefined') return;
  try {
    window.FitPlannerAndroid?.stopWorkoutNotification?.();
  } catch {
    // Ignore outside Android APK
  }
}

export function syncNativeReminders(reminders: ReminderItem[]): boolean {
  if (typeof window === 'undefined' || !window.FitPlannerAndroid?.scheduleReminders) {
    return false;
  }
  try {
    return Boolean(window.FitPlannerAndroid.scheduleReminders(JSON.stringify(reminders)));
  } catch {
    return false;
  }
}

export function exportNativeBackupJson(filename: string, jsonContent: string): boolean {
  if (typeof window === 'undefined' || !window.FitPlannerAndroid?.exportJsonBackup) {
    return false;
  }
  try {
    return Boolean(window.FitPlannerAndroid.exportJsonBackup(filename, jsonContent));
  } catch {
    return false;
  }
}

export function registerAndroidBackHandler(handler: () => boolean): () => void {
  if (typeof window === 'undefined') return () => undefined;
  window.__fitPlannerHandleAndroidBack = handler;
  return () => {
    if (window.__fitPlannerHandleAndroidBack === handler) {
      delete window.__fitPlannerHandleAndroidBack;
    }
  };
}

export function isRunningInsideAndroidApp(): boolean {
  return Capacitor.getPlatform() === 'android' || isAndroidWebViewBridge();
}

export function configureNativeLiveWebUrl(url: string): boolean {
  if (typeof window === 'undefined' || !window.FitPlannerAndroid?.setLiveWebUrl) {
    return false;
  }
  try {
    return Boolean(window.FitPlannerAndroid.setLiveWebUrl(url));
  } catch {
    return false;
  }
}

export function reloadNativeLiveWebApp(): void {
  if (typeof window === 'undefined') return;
  try {
    window.FitPlannerAndroid?.reloadLiveWebApp?.();
  } catch {
    window.location.reload();
  }
}
