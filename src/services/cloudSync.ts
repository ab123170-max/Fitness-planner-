import { createFullBackup, restoreFromBackup, validateBackupPayload } from '../db/database';
import { BackupPayload } from '../types/fitness';

const SESSION_KEY = 'fitplanner_sync_session_v1';
const PENDING_QUEUE_KEY = 'fitplanner_pending_sync_v1';

export interface SyncSession {
  token: string;
  accountId: string;
  email: string;
  displayName: string;
  lastSyncedAt: string | null;
}

export interface SyncStatusSnapshot {
  session: SyncSession | null;
  pendingChanges: boolean;
  syncing: boolean;
  lastError: string | null;
  lastSyncedAt: string | null;
}

type SyncListener = (status: SyncStatusSnapshot) => void;

function loadStoredSession(): SyncSession | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SyncSession>;
    if (parsed && typeof parsed.token === 'string' && typeof parsed.email === 'string') {
      return {
        token: parsed.token,
        accountId: parsed.accountId || '',
        email: parsed.email,
        displayName: parsed.displayName || parsed.email.split('@')[0],
        lastSyncedAt: parsed.lastSyncedAt || null,
      };
    }
  } catch {
    // Ignore malformed session
  }
  return null;
}

function loadPendingFlag(): boolean {
  if (typeof localStorage === 'undefined') return false;
  try {
    return localStorage.getItem(PENDING_QUEUE_KEY) === '1';
  } catch {
    return false;
  }
}

function saveSession(session: SyncSession | null): void {
  if (typeof localStorage === 'undefined') return;
  try {
    if (session) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Ignore quota errors
  }
}

function savePendingFlag(flag: boolean): void {
  if (typeof localStorage === 'undefined') return;
  try {
    if (flag) {
      localStorage.setItem(PENDING_QUEUE_KEY, '1');
    } else {
      localStorage.removeItem(PENDING_QUEUE_KEY);
    }
  } catch {
    // Ignore quota errors
  }
}

/**
 * Strips heavy base64 progressPhotos payloads above 1.2 MB total from cloud push
 * so cross-device workout/nutrition/step sync remains fast and responsive over mobile data.
 */
function buildCompactSyncPayload(full: BackupPayload): BackupPayload {
  const photos = full.data.progressPhotos || [];
  let accumulatedBytes = 0;
  const compactPhotos = photos.filter((p) => {
    const size = p.dataUrl?.length || 0;
    if (accumulatedBytes + size > 1_200_000) return false;
    accumulatedBytes += size;
    return true;
  });

  return {
    ...full,
    data: {
      ...full.data,
      progressPhotos: compactPhotos,
    },
  };
}

class CloudSyncManager {
  private status: SyncStatusSnapshot = {
    session: loadStoredSession(),
    pendingChanges: loadPendingFlag(),
    syncing: false,
    lastError: null,
    lastSyncedAt: loadStoredSession()?.lastSyncedAt ?? null,
  };

  private listeners = new Set<SyncListener>();
  private debounceTimer: number | null = null;
  private onHydrateNeeded: (() => Promise<void>) | null = null;
  private initialized = false;

  subscribe(listener: SyncListener): () => void {
    this.listeners.add(listener);
    listener(this.status);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(patch: Partial<SyncStatusSnapshot>) {
    this.status = { ...this.status, ...patch };
    for (const listener of this.listeners) {
      listener(this.status);
    }
  }

  init(onHydrateNeeded: () => Promise<void>) {
    this.onHydrateNeeded = onHydrateNeeded;
    if (this.initialized || typeof window === 'undefined') return;
    this.initialized = true;

    window.addEventListener('online', () => {
      if (this.status.session && this.status.pendingChanges) {
        void this.syncNow();
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (
        document.visibilityState === 'visible' &&
        navigator.onLine &&
        this.status.session
      ) {
        void this.syncNow();
      }
    });

    // Initial background sync if signed in and online
    if (this.status.session && navigator.onLine) {
      window.setTimeout(() => {
        void this.syncNow();
      }, 2200);
    }
  }

  getStatus(): SyncStatusSnapshot {
    return this.status;
  }

  queueMutationSync() {
    if (!this.status.session) return;
    savePendingFlag(true);
    this.emit({ pendingChanges: true });

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return;
    }

    if (this.debounceTimer !== null) {
      window.clearTimeout(this.debounceTimer);
    }
    this.debounceTimer = window.setTimeout(() => {
      this.debounceTimer = null;
      void this.syncNow();
    }, 2500);
  }

  async register(params: {
    email: string;
    password: string;
    displayName: string;
  }): Promise<{ ok: boolean; message?: string }> {
    this.emit({ syncing: true, lastError: null });
    try {
      const localBackup = buildCompactSyncPayload(await createFullBackup());
      const res = await fetch('/api/sync/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: params.email.trim(),
          password: params.password,
          displayName: params.displayName.trim(),
          initialSnapshot: localBackup,
        }),
      });
      const json = (await res.json()) as {
        error?: string;
        message?: string;
        token?: string;
        account?: { id: string; email: string; displayName: string };
        syncedAt?: string;
      };

      if (!res.ok || !json.token || !json.account) {
        const msg = json.message || 'Could not create sync account.';
        this.emit({ syncing: false, lastError: msg });
        return { ok: false, message: msg };
      }

      const session: SyncSession = {
        token: json.token,
        accountId: json.account.id,
        email: json.account.email,
        displayName: json.account.displayName,
        lastSyncedAt: json.syncedAt || new Date().toISOString(),
      };
      saveSession(session);
      savePendingFlag(false);
      this.emit({
        session,
        syncing: false,
        pendingChanges: false,
        lastError: null,
        lastSyncedAt: session.lastSyncedAt,
      });
      return { ok: true };
    } catch {
      const msg = 'Network error while connecting to sync server.';
      this.emit({ syncing: false, lastError: msg });
      return { ok: false, message: msg };
    }
  }

  async login(params: {
    email: string;
    password: string;
  }): Promise<{ ok: boolean; message?: string; importedRecords?: number }> {
    this.emit({ syncing: true, lastError: null });
    try {
      const res = await fetch('/api/sync/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: params.email.trim(),
          password: params.password,
        }),
      });
      const json = (await res.json()) as {
        error?: string;
        message?: string;
        token?: string;
        account?: { id: string; email: string; displayName: string };
        snapshot?: BackupPayload | null;
      };

      if (!res.ok || !json.token || !json.account) {
        const msg = json.message || 'Sign in failed.';
        this.emit({ syncing: false, lastError: msg });
        return { ok: false, message: msg };
      }

      let importedRecords = 0;
      if (json.snapshot && validateBackupPayload(json.snapshot)) {
        const restoreRes = await restoreFromBackup(json.snapshot, {
          restoreProfile: true,
        });
        importedRecords = restoreRes.importedCount;
      }

      const session: SyncSession = {
        token: json.token,
        accountId: json.account.id,
        email: json.account.email,
        displayName: json.account.displayName,
        lastSyncedAt: new Date().toISOString(),
      };
      saveSession(session);
      this.emit({ session });

      // Push merged local + cloud state back up so this device's prior offline work isn't lost
      await this.syncNow();
      if (this.onHydrateNeeded) {
        await this.onHydrateNeeded();
      }
      return { ok: true, importedRecords };
    } catch {
      const msg = 'Unable to reach sync server. Your local data stays saved on-device.';
      this.emit({ syncing: false, lastError: msg });
      return { ok: false, message: msg };
    }
  }

  async syncNow(): Promise<{ ok: boolean; message?: string }> {
    const session = this.status.session;
    if (!session) {
      return { ok: false, message: 'Sign in to a sync account first.' };
    }
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      savePendingFlag(true);
      this.emit({ pendingChanges: true, lastError: 'Offline — queued for automatic sync.' });
      return { ok: false, message: 'Offline — queued for automatic sync.' };
    }

    this.emit({ syncing: true, lastError: null });
    try {
      const localBackup = buildCompactSyncPayload(await createFullBackup());
      const res = await fetch('/api/sync/push', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.token}`,
        },
        body: JSON.stringify({ snapshot: localBackup }),
      });

      if (res.status === 401) {
        this.signOut();
        return { ok: false, message: 'Sync session expired. Please sign in again.' };
      }

      const json = (await res.json()) as {
        message?: string;
        syncedAt?: string;
        snapshot?: BackupPayload;
      };

      if (!res.ok) {
        savePendingFlag(true);
        const msg = json.message || 'Sync server rejected update.';
        this.emit({ syncing: false, pendingChanges: true, lastError: msg });
        return { ok: false, message: msg };
      }

      if (json.snapshot && validateBackupPayload(json.snapshot)) {
        const merged = await restoreFromBackup(json.snapshot, {
          restoreProfile: false,
        });
        if (merged.importedCount > 0 && this.onHydrateNeeded) {
          await this.onHydrateNeeded();
        }
      }

      const syncedAt = json.syncedAt || new Date().toISOString();
      const updatedSession: SyncSession = { ...session, lastSyncedAt: syncedAt };
      saveSession(updatedSession);
      savePendingFlag(false);
      this.emit({
        session: updatedSession,
        syncing: false,
        pendingChanges: false,
        lastError: null,
        lastSyncedAt: syncedAt,
      });
      return { ok: true };
    } catch {
      savePendingFlag(true);
      const msg = 'Offline or server unreachable — changes queued for sync.';
      this.emit({ syncing: false, pendingChanges: true, lastError: msg });
      return { ok: false, message: msg };
    }
  }

  signOut() {
    if (this.debounceTimer !== null) {
      window.clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
    saveSession(null);
    savePendingFlag(false);
    this.emit({
      session: null,
      pendingChanges: false,
      syncing: false,
      lastError: null,
      lastSyncedAt: null,
    });
  }
}

export const cloudSync = new CloudSyncManager();
