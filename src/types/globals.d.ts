/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

declare const __APP_VERSION__: string;
declare const __BUILD_ID__: string;
declare const __BUILD_TIME__: string;

export interface FitPlannerAndroidNativeBridge {
  isNativeHybrid?: () => boolean;
  getAppVersionInfo?: () => string;
  requestPermissions?: (permissionsCsv: string) => void;
  vibrate?: (durationMs: number) => boolean;
  getHardwareStepsToday?: () => number;
  startStepCounterService?: () => boolean;
  stopStepCounterService?: () => boolean;
  startWorkoutNotification?: (title: string, subtitle: string) => void;
  stopWorkoutNotification?: () => void;
  scheduleReminders?: (remindersJson: string) => boolean;
  exportJsonBackup?: (filename: string, jsonContent: string) => boolean;
  clearOutdatedWebCache?: () => void;
  openExternalUrl?: (url: string) => void;
  setLiveWebUrl?: (url: string) => boolean;
  reloadLiveWebApp?: () => void;
}

declare global {
  interface Window {
    FitPlannerAndroid?: FitPlannerAndroidNativeBridge;
    __fitPlannerHandleAndroidBack?: () => boolean;
  }
}

export {};
