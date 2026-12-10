import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  Bell,
  Check,
  Cloud,
  Database,
  Download,
  Globe,
  LogOut,
  Moon,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sun,
  Upload,
} from 'lucide-react';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { useFitness } from '../context/FitnessContext';
import {
  createFullBackup,
  restoreFromBackup,
  validateBackupPayload,
} from '../db/database';
import {
  formatHeight,
  formatWeight,
  GOAL_LABELS,
} from '../utils/fitnessMath';
import {
  configureNativeLiveWebUrl,
  exportNativeBackupJson,
  getNativeAndroidAppInfo,
  isAndroidWebViewBridge,
  reloadNativeLiveWebApp,
} from '../utils/androidNativeBridge';
import { getRuntimePlatformLabel } from '../utils/capacitorBridge';

export const ProfileScreen: React.FC = () => {
  const {
    profile,
    settings,
    saveProfile,
    toggleTheme,
    updateSettings,
    adaptScheduleToEquipment,
    setScreen,
    updateState,
    checkForAppUpdates,
    applyAppUpdate,
    syncStatus,
    syncNow,
    signInSync,
    registerSync,
    signOutSync,
  } = useFitness();
  const [burnTargetInput, setBurnTargetInput] = useState(
    String(settings.dailyBurnTargetKcal ?? 350)
  );
  const [adaptBanner, setAdaptBanner] = useState<string | null>(null);

  // Sync Account & Live Web URL states
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [syncEmail, setSyncEmail] = useState('');
  const [syncPassword, setSyncPassword] = useState('');
  const [syncName, setSyncName] = useState(profile?.name || '');
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const nativeInfo = useMemo(() => getNativeAndroidAppInfo(), []);
  const isAndroidHybrid = useMemo(() => isAndroidWebViewBridge(), []);
  const [liveUrlInput, setLiveUrlInput] = useState(nativeInfo?.webUrl || '');
  const [updateCheckMsg, setUpdateCheckMsg] = useState<string | null>(null);

  const EQUIPMENT_PRESETS = [
    'Bodyweight Only',
    'Dumbbells',
    'Barbells',
    'Resistance Bands',
    'Pull-Up Bar',
    'Gym Machines',
    'Complete Gym Equipment',
  ];

  const handleToggleEquipment = async (item: string) => {
    if (!profile) return;
    let next: string[];
    if (item === 'Complete Gym Equipment') {
      next = profile.equipment.includes(item) ? ['Bodyweight Only'] : ['Complete Gym Equipment'];
    } else if (item === 'Bodyweight Only') {
      next = ['Bodyweight Only'];
    } else {
      const cleaned = profile.equipment.filter(
        (e) => e !== 'Complete Gym Equipment' && e !== 'Bodyweight Only'
      );
      next = cleaned.includes(item)
        ? cleaned.filter((e) => e !== item)
        : [...cleaned, item];
      if (next.length === 0) next = ['Bodyweight Only'];
    }
    await saveProfile({ ...profile, equipment: next, updatedAt: new Date().toISOString() });
    const swaps = await adaptScheduleToEquipment(next);
    setAdaptBanner(
      swaps > 0
        ? `Equipment saved & adapted ${swaps} scheduled exercise${swaps > 1 ? 's' : ''} automatically.`
        : 'Equipment preferences saved.'
    );
    setTimeout(() => setAdaptBanner(null), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Athlete Profile & Preferences
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#101828] dark:text-white">
            {profile?.name || 'Athlete'}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setScreen({ type: 'profile_setup' })}
          className="min-h-[44px] px-4 rounded-xl bg-[#1769FF] text-white text-xs font-semibold"
        >
          Edit Profile
        </button>
      </div>

      {/* Profile Summary Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div>
          <div className="text-xs text-slate-500">Goal</div>
          <div className="mt-1 font-semibold text-sm">
            {profile ? GOAL_LABELS[profile.primaryGoal] : 'Not set'}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Experience</div>
          <div className="mt-1 font-semibold text-sm capitalize">
            {profile?.experience || 'Beginner'}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Height / Weight</div>
          <div className="mt-1 font-mono-num font-semibold text-sm">
            {profile
              ? `${formatHeight(profile.heightCm, settings.heightUnit)} · ${formatWeight(
                  profile.weightKg,
                  settings.weightUnit
                )}`
              : '—'}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Daily Budget</div>
          <div className="mt-1 font-mono-num font-semibold text-sm">
            {profile ? `${profile.dailyMinutesAvailable} min` : '—'}
          </div>
        </div>
      </div>

      {/* Daily Calorie Burn Target & Training Equipment */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="font-semibold text-sm text-[#101828] dark:text-white">
              Daily Workout Burn Target (Estimated kcal)
            </div>
            <div className="text-xs text-slate-500">
              Used for your Daily Calorie Burn Dashboard and Analytics goals
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={100}
              max={2500}
              step={25}
              value={burnTargetInput}
              onChange={(e) => setBurnTargetInput(e.target.value)}
              className="w-24 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm font-mono-num"
            />
            <button
              type="button"
              onClick={() =>
                void updateSettings({
                  dailyBurnTargetKcal: Math.max(100, Number(burnTargetInput) || 350),
                })
              }
              className="min-h-[40px] px-3.5 rounded-xl bg-[#1769FF] text-white text-xs font-semibold"
            >
              Save Target
            </button>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="font-semibold text-sm text-[#101828] dark:text-white">
                Available Training Equipment
              </div>
              <div className="text-xs text-slate-500">
                Toggling equipment automatically adapts your weekly workout plan
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {EQUIPMENT_PRESETS.map((item) => {
              const active = profile?.equipment.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => void handleToggleEquipment(item)}
                  className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold border transition ${
                    active
                      ? 'bg-[#1769FF] text-white border-[#1769FF]'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
          {adaptBanner && (
            <p className="text-xs font-medium text-[#16A34A]">{adaptBanner}</p>
          )}
        </div>
      </div>

      {/* Theme & Multi-Unit Preferences */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
        <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {settings.theme === 'dark' ? (
              <Moon className="w-5 h-5 text-[#1769FF]" />
            ) : (
              <Sun className="w-5 h-5 text-[#1769FF]" />
            )}
            <div>
              <div className="font-semibold text-sm">Appearance Theme</div>
              <div className="text-xs text-slate-500">
                Currently {settings.theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
          >
            Switch to {settings.theme === 'dark' ? 'Light' : 'Dark'}
          </button>
        </div>

        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="font-semibold text-sm">Weight Units</div>
            <div className="text-xs text-slate-500">Kilograms, Pounds, or Stone</div>
          </div>
          <div className="flex gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 self-start sm:self-auto">
            {(
              [
                { id: 'kg', label: 'kg' },
                { id: 'lbs', label: 'lbs' },
                { id: 'st', label: 'st' },
              ] as const
            ).map((unit) => (
              <button
                key={unit.id}
                type="button"
                onClick={() => updateSettings({ weightUnit: unit.id })}
                className={`min-h-[36px] px-3.5 rounded-lg text-xs font-semibold ${
                  settings.weightUnit === unit.id
                    ? 'bg-white dark:bg-slate-900 text-[#1769FF] shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {unit.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="font-semibold text-sm">Height Units</div>
            <div className="text-xs text-slate-500">cm, ft/in, inches, or meters</div>
          </div>
          <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 self-start sm:self-auto">
            {(
              [
                { id: 'cm', label: 'cm' },
                { id: 'ft_in', label: 'ft/in' },
                { id: 'in', label: 'in' },
                { id: 'm', label: 'm' },
              ] as const
            ).map((unit) => (
              <button
                key={unit.id}
                type="button"
                onClick={() => updateSettings({ heightUnit: unit.id })}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold ${
                  settings.heightUnit === unit.id
                    ? 'bg-white dark:bg-slate-900 text-[#1769FF] shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {unit.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="font-semibold text-sm">Body Measurements</div>
            <div className="text-xs text-slate-500">Waist, chest, arms & thighs</div>
          </div>
          <div className="flex gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 self-start sm:self-auto">
            {(['cm', 'in'] as const).map((unit) => (
              <button
                key={unit}
                type="button"
                onClick={() => updateSettings({ bodyMeasurementUnit: unit })}
                className={`min-h-[36px] px-3.5 rounded-lg text-xs font-semibold ${
                  settings.bodyMeasurementUnit === unit
                    ? 'bg-white dark:bg-slate-900 text-[#1769FF] shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {unit}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="font-semibold text-sm">Cardio Distance</div>
            <div className="text-xs text-slate-500">Kilometers, Miles, or Meters</div>
          </div>
          <div className="flex gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 self-start sm:self-auto">
            {(['km', 'mi', 'm'] as const).map((unit) => (
              <button
                key={unit}
                type="button"
                onClick={() => updateSettings({ distanceUnit: unit })}
                className={`min-h-[36px] px-3.5 rounded-lg text-xs font-semibold ${
                  settings.distanceUnit === unit
                    ? 'bg-white dark:bg-slate-900 text-[#1769FF] shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {unit}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="font-semibold text-sm">Energy Units</div>
            <div className="text-xs text-slate-500">Kilocalories (kcal) or Kilojoules (kJ)</div>
          </div>
          <div className="flex gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 self-start sm:self-auto">
            {(['kcal', 'kJ'] as const).map((unit) => (
              <button
                key={unit}
                type="button"
                onClick={() => updateSettings({ energyUnit: unit })}
                className={`min-h-[36px] px-3.5 rounded-lg text-xs font-semibold ${
                  settings.energyUnit === unit
                    ? 'bg-white dark:bg-slate-900 text-[#1769FF] shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {unit}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Unit Converter, Reminders & Backup Navigation */}
      <div className="grid sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => setScreen({ type: 'unit_converter' })}
          className="min-h-[68px] bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center gap-3 text-left hover:border-[#1769FF] transition"
        >
          <ArrowLeftRight className="w-5 h-5 text-[#1769FF] shrink-0" />
          <div>
            <div className="font-semibold text-sm">Unit Converter</div>
            <div className="text-xs text-slate-500">
              Weight, height, pace, energy & water
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setScreen({ type: 'reminders' })}
          className="min-h-[68px] bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center gap-3 text-left hover:border-[#1769FF] transition"
        >
          <Bell className="w-5 h-5 text-[#1769FF] shrink-0" />
          <div>
            <div className="font-semibold text-sm">Daily Reminders</div>
            <div className="text-xs text-slate-500">
              Workouts, water, walking & sleep
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setScreen({ type: 'settings_backup' })}
          className="min-h-[68px] bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center gap-3 text-left hover:border-[#1769FF] transition"
        >
          <Database className="w-5 h-5 text-[#16A34A] shrink-0" />
          <div>
            <div className="font-semibold text-sm">Backup & Restore</div>
            <div className="text-xs text-slate-500">
              Export JSON & inspect local DB
            </div>
          </div>
        </button>
      </div>

      {/* Cross-Device Sync & Live App Updates (Web <-> Android APK) */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Cloud className="w-5 h-5 text-[#1769FF] shrink-0" />
              <div>
                <div className="font-semibold text-sm text-[#101828] dark:text-white">
                  Cross-Device Cloud Sync (Web ↔ Android APK)
                </div>
                <div className="text-xs text-slate-500">
                  Keeps workouts, logs, schedules & goals synchronized with offline queueing
                </div>
              </div>
            </div>
          </div>

          {syncStatus.session ? (
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-sm text-[#101828] dark:text-white">
                    {syncStatus.session.displayName}
                  </div>
                  <div className="text-xs text-slate-500">{syncStatus.session.email}</div>
                </div>
                <span
                  className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg ${
                    syncStatus.pendingChanges
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      : 'bg-[#16A34A]/15 text-[#16A34A]'
                  }`}
                >
                  {syncStatus.syncing
                    ? 'Syncing...'
                    : syncStatus.pendingChanges
                    ? 'Queued Offline'
                    : 'Synced'}
                </span>
              </div>
              <div className="text-xs text-slate-500 font-mono-num">
                Last sync:{' '}
                {syncStatus.lastSyncedAt
                  ? new Date(syncStatus.lastSyncedAt).toLocaleString()
                  : 'Pending first push'}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={syncStatus.syncing}
                  onClick={async () => {
                    const res = await syncNow();
                    setSyncMessage(
                      res.ok ? 'All workouts and device records synced.' : res.message || 'Sync deferred.'
                    );
                  }}
                  className="flex-1 min-h-[42px] rounded-xl bg-[#1769FF] text-white text-xs font-semibold flex items-center justify-center gap-1.5 disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncStatus.syncing ? 'animate-spin' : ''}`} />
                  <span>Sync Now</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    signOutSync();
                    setSyncMessage('Signed out of cloud sync. Local device database stays intact.');
                  }}
                  className="min-h-[42px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setSyncMessage(null);
                if (authMode === 'register') {
                  const res = await registerSync(syncEmail, syncPassword, syncName);
                  setSyncMessage(
                    res.ok ? 'Sync account created and local progress uploaded.' : res.message || 'Registration failed.'
                  );
                } else {
                  const res = await signInSync(syncEmail, syncPassword);
                  setSyncMessage(
                    res.ok
                      ? `Signed in and merged ${res.importedRecords ?? 0} cloud records.`
                      : res.message || 'Sign in failed.'
                  );
                }
              }}
              className="space-y-3"
            >
              <div className="flex gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className={`flex-1 min-h-[36px] rounded-lg text-xs font-semibold ${
                    authMode === 'login'
                      ? 'bg-white dark:bg-slate-900 text-[#1769FF] shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('register')}
                  className={`flex-1 min-h-[36px] rounded-lg text-xs font-semibold ${
                    authMode === 'register'
                      ? 'bg-white dark:bg-slate-900 text-[#1769FF] shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Create Sync Account
                </button>
              </div>
              {authMode === 'register' && (
                <input
                  type="text"
                  value={syncName}
                  onChange={(e) => setSyncName(e.target.value)}
                  placeholder="Display name"
                  className="w-full min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-xs"
                />
              )}
              <div className="grid sm:grid-cols-2 gap-2">
                <input
                  type="email"
                  required
                  value={syncEmail}
                  onChange={(e) => setSyncEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-xs"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={syncPassword}
                  onChange={(e) => setSyncPassword(e.target.value)}
                  placeholder="Password (min 6 chars)"
                  className="w-full min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={syncStatus.syncing}
                className="w-full min-h-[42px] rounded-xl bg-[#101828] dark:bg-white text-white dark:text-[#101828] text-xs font-semibold disabled:opacity-60"
              >
                {syncStatus.syncing
                  ? 'Connecting...'
                  : authMode === 'register'
                  ? 'Create Account & Sync Data'
                  : 'Sign In & Merge Devices'}
              </button>
            </form>
          )}

          {(syncMessage || syncStatus.lastError) && (
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {syncMessage || syncStatus.lastError}
            </p>
          )}
        </div>

        {/* Version, Live Web-to-APK Sync & Runtime Card */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Smartphone className="w-5 h-5 text-[#16A34A] shrink-0" />
              <div>
                <div className="font-semibold text-sm text-[#101828] dark:text-white">
                  App Version & Live Web-to-APK Sync
                </div>
                <div className="text-xs text-slate-500">
                  Runtime: {getRuntimePlatformLabel()}
                </div>
              </div>
            </div>
            <span className="font-mono-num text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800">
              v{updateState.currentVersion}
            </span>
          </div>

          <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3.5 space-y-1 text-xs">
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Web Build ID</span>
              <span className="font-mono-num font-semibold">{updateState.currentBuildId}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Package ID</span>
              <span className="font-mono-num">com.fitplanner.ai</span>
            </div>
            {updateState.lastCheckedAt && (
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Last update check</span>
                <span className="font-mono-num">
                  {new Date(updateState.lastCheckedAt).toLocaleTimeString()}
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={updateState.checking}
              onClick={async () => {
                const next = await checkForAppUpdates();
                setUpdateCheckMsg(
                  next.updateAvailable
                    ? `Update found (${next.latestVersion || 'latest build'}). Tap Install Update.`
                    : `You are running the latest deployed version (v${next.currentVersion}).`
                );
              }}
              className="flex-1 min-h-[42px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${updateState.checking ? 'animate-spin' : ''}`} />
              <span>Check for Updates</span>
            </button>
            {updateState.updateAvailable && (
              <button
                type="button"
                onClick={() => void applyAppUpdate()}
                className="flex-1 min-h-[42px] px-3.5 rounded-xl bg-[#1769FF] text-white text-xs font-semibold"
              >
                Install Update Now
              </button>
            )}
          </div>

          {updateCheckMsg && (
            <p className="text-xs text-slate-600 dark:text-slate-300">{updateCheckMsg}</p>
          )}

          {isAndroidHybrid && (
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                <Globe className="w-3.5 h-3.5 text-[#1769FF]" />
                <span>Android Hybrid Remote Web URL (HTTPS)</span>
              </div>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={liveUrlInput}
                  onChange={(e) => setLiveUrlInput(e.target.value)}
                  placeholder="https://your-fitplanner-domain.vercel.app"
                  className="flex-1 min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-xs font-mono-num"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (configureNativeLiveWebUrl(liveUrlInput.trim())) {
                      reloadNativeLiveWebApp();
                    } else {
                      setUpdateCheckMsg('Enter a valid HTTPS URL to connect live APK sync.');
                    }
                  }}
                  className="min-h-[38px] px-3 rounded-xl bg-[#16A34A] text-white text-xs font-semibold"
                >
                  Apply & Load
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <PWAInstallButton variant="full" />
    </div>
  );
};

export const RemindersScreen: React.FC = () => {
  const { settings, updateSettings, triggerDeviceVibration, navigateTab } = useFitness();
  const [permissionState, setPermissionState] = useState<string>(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );
  const [testToast, setTestToast] = useState(false);

  const handleRequestNotifications = async () => {
    if (typeof Notification === 'undefined') {
      setPermissionState('unsupported');
      return;
    }
    const result = await Notification.requestPermission();
    setPermissionState(result);
    if (result === 'granted') {
      await updateSettings({ notificationsEnabled: true });
    }
  };

  const toggleReminder = async (id: string) => {
    const next = settings.reminders.map((r) =>
      r.id === id ? { ...r, enabled: !r.enabled } : r
    );
    await updateSettings({ reminders: next });
  };

  const updateReminderTime = async (id: string, time: string) => {
    const next = settings.reminders.map((r) => (r.id === id ? { ...r, time } : r));
    await updateSettings({ reminders: next });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigateTab('profile')}
          aria-label="Back to profile"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <p className="text-xs font-semibold text-[#1769FF]">Daily Consistency</p>
          <h1 className="font-display text-3xl font-bold">Reminder Settings</h1>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="font-semibold text-sm">Browser Notifications</div>
          <div className="text-xs text-slate-500">
            Status: {permissionState} · In-app reminders are always active as fallback.
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleRequestNotifications}
            className="min-h-[40px] px-4 rounded-xl bg-[#1769FF] text-white text-xs font-semibold"
          >
            {permissionState === 'granted' ? 'Notifications Enabled' : 'Enable Notifications'}
          </button>
          <button
            type="button"
            onClick={() => {
              setTestToast(true);
              void triggerDeviceVibration();
              setTimeout(() => setTestToast(false), 3000);
            }}
            className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
          >
            Test Alert & Vibrate
          </button>
        </div>
      </div>

      {/* Vibration Alert Control */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3">
        <div>
          <div className="font-semibold text-sm">Vibration & Haptic Alerts</div>
          <div className="text-xs text-slate-500">
            Vibrate on reminders and when rest timers finish.
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            void updateSettings({ vibrationEnabled: settings.vibrationEnabled === false })
          }
          className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold ${
            settings.vibrationEnabled !== false
              ? 'bg-[#16A34A] text-white'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
          }`}
        >
          {settings.vibrationEnabled !== false ? 'Vibration On' : 'Vibration Off'}
        </button>
      </div>

      {testToast && (
        <div className="rounded-2xl bg-[#101828] text-white px-4 py-3 text-sm flex items-center justify-between">
          <span>Sample In-App Reminder: Time for hydration & movement check.</span>
          <Check className="w-4 h-4 text-[#16A34A]" />
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
        {settings.reminders.map((rem) => (
          <div key={rem.id} className="p-4 flex items-center justify-between gap-3">
            <div>
              <div className="font-semibold text-sm">{rem.label}</div>
              <div className="text-xs text-slate-500">{rem.days.map((d) => d.slice(0, 3)).join(', ')}</div>
            </div>
            <div className="flex items-center gap-2.5">
              <input
                type="time"
                value={rem.time}
                onChange={(e) => updateReminderTime(rem.id, e.target.value)}
                className="min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 text-xs font-mono-num"
              />
              <button
                type="button"
                onClick={() => toggleReminder(rem.id)}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold ${
                  rem.enabled
                    ? 'bg-[#16A34A] text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {rem.enabled ? 'On' : 'Off'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SettingsBackupScreen: React.FC = () => {
  const {
    completedWorkouts,
    weightHistory,
    bodyMeasurements,
    progressPhotos,
    nutritionLogs,
    dailySteps,
    fitnessTests,
    sleepRecoveryLogs,
    settings,
    updateSettings,
    reloadAllFromDatabase,
    navigateTab,
  } = useFitness();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [restoreProfileFlag, setRestoreProfileFlag] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const downloadJson = (data: unknown, filename: string) => {
    const jsonText = JSON.stringify(data, null, 2);
    if (exportNativeBackupJson(filename, jsonText)) {
      return;
    }
    const blob = new Blob([jsonText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleExportFullBackup = async () => {
    const payload = await createFullBackup();
    const stamp = new Date().toISOString().slice(0, 10);
    downloadJson(payload, `fitplanner-backup-${stamp}.json`);
    await updateSettings({ lastBackupAt: payload.createdAt });
    setErrorMessage(null);
    setStatusMessage('Full device backup downloaded successfully.');
  };

  const handleExportWorkoutHistory = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    downloadJson(
      {
        appName: 'FitPlanner AI',
        exportedAt: new Date().toISOString(),
        totalWorkouts: completedWorkouts.length,
        completedWorkouts,
      },
      `fitplanner-workout-history-${stamp}.json`
    );
    setErrorMessage(null);
    setStatusMessage('Workout history JSON downloaded.');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!validateBackupPayload(parsed)) {
          setErrorMessage('Invalid FitPlanner AI backup file format.');
          setStatusMessage(null);
          return;
        }
        const res = await restoreFromBackup(parsed, { restoreProfile: restoreProfileFlag });
        await reloadAllFromDatabase();
        setErrorMessage(null);
        setStatusMessage(
          `Restored ${res.importedCount} records (${res.skippedDuplicates} duplicates skipped). Backup date: ${new Date(
            parsed.createdAt
          ).toLocaleDateString()}.`
        );
      } catch {
        setErrorMessage('Could not parse JSON backup file.');
        setStatusMessage(null);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigateTab('profile')}
          aria-label="Back to profile"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <p className="text-xs font-semibold text-[#1769FF]">Local IndexedDB Storage</p>
          <h1 className="font-display text-3xl font-bold">Backup & Restore</h1>
        </div>
      </div>

      {/* Local Storage Summary */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <ShieldCheck className="w-5 h-5 text-[#16A34A]" />
          <span>On-Device Database Summary</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
          <div>
            <div className="text-xs text-slate-500">Workouts</div>
            <div className="font-mono-num font-bold text-lg">{completedWorkouts.length}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Weight & Body</div>
            <div className="font-mono-num font-bold text-lg">
              {weightHistory.length + bodyMeasurements.length}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Meals & Steps</div>
            <div className="font-mono-num font-bold text-lg">
              {nutritionLogs.length + dailySteps.length}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Tests & Recovery</div>
            <div className="font-mono-num font-bold text-lg">
              {fitnessTests.length + sleepRecoveryLogs.length + progressPhotos.length}
            </div>
          </div>
        </div>
        <p className="text-xs text-slate-500">
          Last backup:{' '}
          {settings.lastBackupAt
            ? new Date(settings.lastBackupAt).toLocaleString()
            : 'No backup exported yet'}
        </p>
      </div>

      {/* Export Controls */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
        <h2 className="font-semibold text-base">Export Data to Device</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleExportFullBackup}
            className="min-h-[48px] rounded-xl bg-[#1769FF] text-white text-sm font-semibold flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Export All Data (JSON)</span>
          </button>
          <button
            type="button"
            onClick={handleExportWorkoutHistory}
            className="min-h-[48px] rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Export Workout History</span>
          </button>
        </div>
      </div>

      {/* Import Controls */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <h2 className="font-semibold text-base">Restore From JSON Backup</h2>
        <p className="text-xs text-slate-500">
          Backups are validated automatically before importing, and duplicate records are skipped.
        </p>

        <label className="flex items-center gap-2.5 cursor-pointer text-sm">
          <input
            type="checkbox"
            checked={restoreProfileFlag}
            onChange={(e) => setRestoreProfileFlag(e.target.checked)}
            className="w-4 h-4 accent-[#1769FF]"
          />
          <span>Restore user profile from backup file</span>
        </label>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleImportFile}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-full min-h-[48px] rounded-xl bg-[#101828] dark:bg-white text-white dark:text-[#101828] text-sm font-semibold flex items-center justify-center gap-2"
        >
          <Upload className="w-4 h-4" />
          <span>Import Backup JSON File</span>
        </button>

        {statusMessage && (
          <div className="rounded-xl bg-[#16A34A]/10 text-[#16A34A] px-4 py-3 text-xs font-medium">
            {statusMessage}
          </div>
        )}
        {errorMessage && (
          <div className="rounded-xl bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 px-4 py-3 text-xs font-medium">
            {errorMessage}
          </div>
        )}
      </div>
    </div>
  );
};
