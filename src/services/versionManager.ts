import { clearOutdatedNativeWebCache } from '../utils/androidNativeBridge';

declare const __APP_VERSION__: string;
declare const __BUILD_ID__: string;
declare const __BUILD_TIME__: string;

export interface RemoteVersionManifest {
  appName: string;
  packageId?: string;
  version: string;
  buildId: string;
  builtAt: string;
  minNativeVersionCode?: number;
}

export interface UpdateState {
  currentVersion: string;
  currentBuildId: string;
  builtAt: string;
  latestVersion: string | null;
  latestBuildId: string | null;
  updateAvailable: boolean;
  checking: boolean;
  lastCheckedAt: string | null;
  updateSource: 'version_manifest' | 'service_worker' | null;
}

export const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '2.5.0';
export const APP_BUILD_ID = typeof __BUILD_ID__ !== 'undefined' ? __BUILD_ID__ : '2.5.0-local';
export const APP_BUILD_TIME =
  typeof __BUILD_TIME__ !== 'undefined' ? __BUILD_TIME__ : new Date().toISOString();

const PRESERVED_CACHE_NAMES = new Set(['fitbro-exercise-media-v1', 'mediapipe-assets-cache']);

type Listener = (state: UpdateState) => void;

class VersionManager {
  private state: UpdateState = {
    currentVersion: APP_VERSION,
    currentBuildId: APP_BUILD_ID,
    builtAt: APP_BUILD_TIME,
    latestVersion: null,
    latestBuildId: null,
    updateAvailable: false,
    checking: false,
    lastCheckedAt: null,
    updateSource: null,
  };

  private listeners = new Set<Listener>();
  private initialized = false;
  private pollTimer: number | null = null;
  private swWaitingWorker: ServiceWorker | null = null;

  getState(): UpdateState {
    return this.state;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(patch: Partial<UpdateState>) {
    this.state = { ...this.state, ...patch };
    for (const listener of this.listeners) {
      listener(this.state);
    }
  }

  init() {
    if (this.initialized || typeof window === 'undefined') return;
    this.initialized = true;

    this.watchServiceWorker();

    // Check immediately once app becomes interactive, then on focus & every 5 minutes
    window.setTimeout(() => {
      void this.checkForUpdates();
    }, 1500);

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && navigator.onLine) {
        void this.checkForUpdates();
      }
    });

    window.addEventListener('online', () => {
      void this.checkForUpdates();
    });

    this.pollTimer = window.setInterval(() => {
      if (navigator.onLine) {
        void this.checkForUpdates();
      }
    }, 5 * 60 * 1000);
  }

  dispose() {
    if (this.pollTimer !== null) {
      window.clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
  }

  private watchServiceWorker() {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;

    navigator.serviceWorker
      .getRegistration()
      .then((reg) => {
        if (!reg) return;
        if (reg.waiting) {
          this.swWaitingWorker = reg.waiting;
          this.emit({
            updateAvailable: true,
            updateSource: 'service_worker',
          });
        }
        reg.addEventListener('updatefound', () => {
          const installing = reg.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              this.swWaitingWorker = installing;
              this.emit({
                updateAvailable: true,
                updateSource: 'service_worker',
              });
            }
          });
        });
      })
      .catch(() => {
        // Ignore SW errors in private/restricted WebViews
      });
  }

  async checkForUpdates(): Promise<UpdateState> {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return this.state;
    }

    this.emit({ checking: true });
    try {
      const cacheBuster = `t=${Date.now()}`;
      let remote: RemoteVersionManifest | null = null;

      try {
        const res = await fetch(`/version.json?${cacheBuster}`, {
          cache: 'no-store',
          headers: { 'Cache-Control': 'no-cache' },
        });
        if (res.ok) {
          const data = (await res.json()) as Partial<RemoteVersionManifest>;
          if (data && typeof data.buildId === 'string' && typeof data.version === 'string') {
            remote = data as RemoteVersionManifest;
          }
        }
      } catch {
        // Fall through to /api/version
      }

      if (!remote) {
        try {
          const apiRes = await fetch(`/api/version?${cacheBuster}`, {
            cache: 'no-store',
            headers: { 'Cache-Control': 'no-cache' },
          });
          if (apiRes.ok) {
            const data = (await apiRes.json()) as Partial<RemoteVersionManifest>;
            if (data && typeof data.buildId === 'string' && typeof data.version === 'string') {
              remote = data as RemoteVersionManifest;
            }
          }
        } catch {
          // Network unreachable
        }
      }

      if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
        navigator.serviceWorker
          .getRegistration()
          .then((reg) => reg?.update().catch(() => undefined))
          .catch(() => undefined);
      }

      if (remote) {
        const hasRemoteDiff =
          remote.buildId !== APP_BUILD_ID && remote.version !== undefined;
        this.emit({
          checking: false,
          latestVersion: remote.version,
          latestBuildId: remote.buildId,
          lastCheckedAt: new Date().toISOString(),
          updateAvailable: hasRemoteDiff || Boolean(this.swWaitingWorker),
          updateSource: hasRemoteDiff ? 'version_manifest' : this.state.updateSource,
        });
      } else {
        this.emit({
          checking: false,
          lastCheckedAt: new Date().toISOString(),
        });
      }
    } catch {
      this.emit({
        checking: false,
        lastCheckedAt: new Date().toISOString(),
      });
    }
    return this.state;
  }

  /**
   * Clears outdated HTML/JS/CSS caches while preserving IndexedDB (fitplanner_ai_db),
   * sync auth tokens, and offline exercise demonstration media caches.
   */
  async applyUpdate(): Promise<void> {
    if (typeof caches !== 'undefined') {
      try {
        const names = await caches.keys();
        await Promise.all(
          names
            .filter((name) => !PRESERVED_CACHE_NAMES.has(name))
            .map((name) => caches.delete(name))
        );
      } catch {
        // Ignore cache cleanup errors
      }
    }

    // Tell Android WebView shell to clear HTTP cache while preserving IndexedDB & localStorage
    clearOutdatedNativeWebCache();

    if (this.swWaitingWorker) {
      try {
        this.swWaitingWorker.postMessage({ type: 'SKIP_WAITING' });
      } catch {
        // Ignore postMessage failure
      }
    }

    // Reload cleanly with cache-busting timestamp if inside browser/WebView
    const url = new URL(window.location.href);
    url.searchParams.set('v', this.state.latestBuildId || String(Date.now()));
    window.location.replace(url.toString());
  }
}

export const versionManager = new VersionManager();
