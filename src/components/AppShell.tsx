import React, { useState } from 'react';
import {
  Calendar,
  CloudUpload,
  Home,
  MessageSquare,
  RefreshCw,
  TrendingUp,
  User,
  WifiOff,
  X,
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import { useFitness } from '../context/FitnessContext';
import { getTodayDayOfWeek } from '../db/database';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { MainTab } from '../types/fitness';

const NAV_ITEMS: { tab: MainTab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { tab: 'home', label: 'Home', icon: Home },
  { tab: 'workouts', label: 'Workouts', icon: Calendar },
  { tab: 'progress', label: 'Progress', icon: TrendingUp },
  { tab: 'coach', label: 'AI Coach', icon: MessageSquare },
  { tab: 'profile', label: 'Profile', icon: User },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    screen,
    navigateTab,
    setScreen,
    schedules,
    activeReminderToast,
    dismissReminderToast,
    updateState,
    applyAppUpdate,
    syncStatus,
    syncNow,
    backExitPromptVisible,
  } = useFitness();
  const isOnline = useOnlineStatus();
  const [dismissedUpdateBanner, setDismissedUpdateBanner] = useState(false);

  const activeTab: MainTab =
    screen.type === 'tab'
      ? screen.tab
      : screen.type === 'daily_workout' ||
        screen.type === 'workout_programs' ||
        screen.type === 'workout_detail' ||
        screen.type === 'exercise_library' ||
        screen.type === 'exercise_detail' ||
        screen.type === 'machine_hub' ||
        screen.type === 'machine_detail' ||
        screen.type === 'smart_builder' ||
        screen.type === 'plan_generator' ||
        screen.type === 'active_workout'
      ? 'workouts'
      : screen.type === 'weight_tracker' ||
        screen.type === 'measurements_tracker' ||
        screen.type === 'progress_photos' ||
        screen.type === 'milestones' ||
        screen.type === 'muscle_coverage' ||
        screen.type === 'nutrition_tracker' ||
        screen.type === 'pedometer' ||
        screen.type === 'fitness_tests' ||
        screen.type === 'recovery_tracker'
      ? 'progress'
      : screen.type === 'ai_generator'
      ? 'coach'
      : screen.type === 'reminders' ||
        screen.type === 'settings_backup' ||
        screen.type === 'unit_converter'
      ? 'profile'
      : 'home';

  const todayDay = getTodayDayOfWeek();
  const todaySchedule = schedules.find((s) => s.dayOfWeek === todayDay);

  return (
    <div className="min-h-screen bg-[#F5F7FA] dark:bg-[#0B0F17] text-[#101828] dark:text-slate-100 flex flex-col">
      {/* Top Bar: Clean 3-Zone Contract on Desktop, Compact 52px Header on Mobile */}
      <header className="sticky top-0 z-30 h-[52px] md:h-16 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 pt-safe">
        <div className="max-w-6xl mx-auto h-full px-4 md:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateTab('home')}
            className="font-display text-xl font-bold tracking-tight text-[#101828] dark:text-white whitespace-nowrap shrink-0"
          >
            FitPlanner AI
          </button>

          {/* Zone 2: 5 Single-Line Nav Links (Desktop) */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.tab;
              return (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => navigateTab(item.tab)}
                  className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                    active
                      ? 'border-[#1769FF] text-[#1769FF] font-semibold'
                      : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-[#101828] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:block">
              <PWAInstallButton variant="compact" />
            </div>
            <button
              type="button"
              onClick={() =>
                todaySchedule && !todaySchedule.isRecoveryDay && todaySchedule.exercises.length > 0
                  ? setScreen({ type: 'active_workout', dayOfWeek: todaySchedule.dayOfWeek })
                  : navigateTab('workouts')
              }
              className="min-h-[38px] px-4 rounded-xl bg-[#1769FF] text-white text-xs font-semibold hover:bg-[#1255D6] transition whitespace-nowrap shrink-0"
            >
              Start Workout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 md:px-6 py-5 pb-24 md:pb-10">
        {updateState.updateAvailable && !dismissedUpdateBanner && (
          <div className="mb-4 rounded-2xl bg-[#1769FF] text-white px-4 py-3 flex items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm min-w-0">
              <RefreshCw className="w-4 h-4 shrink-0" />
              <span className="truncate">
                New FitPlanner update ready
                {updateState.latestVersion ? ` (v${updateState.latestVersion})` : ''} — tap to refresh without losing your logs.
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => void applyAppUpdate()}
                className="min-h-[34px] px-3 rounded-lg bg-white text-[#1769FF] text-xs font-bold hover:bg-blue-50 transition"
              >
                Update Now
              </button>
              <button
                type="button"
                onClick={() => setDismissedUpdateBanner(true)}
                aria-label="Dismiss update notice"
                className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg hover:bg-white/15"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {!isOnline && (
          <div className="mb-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 px-3.5 py-2.5 flex items-center gap-2 text-xs text-amber-800 dark:text-amber-200">
            <WifiOff className="w-4 h-4 shrink-0" />
            <span>Offline Mode — All workouts, timers & local progress remain saved on device.</span>
          </div>
        )}

        {isOnline && syncStatus.session && syncStatus.pendingChanges && (
          <div className="mb-4 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 px-3.5 py-2 flex items-center justify-between gap-2 text-xs text-[#1769FF] dark:text-blue-300">
            <div className="flex items-center gap-2">
              <CloudUpload className="w-4 h-4 shrink-0" />
              <span>{syncStatus.syncing ? 'Syncing your workout logs...' : 'Pending local changes queued for cloud sync.'}</span>
            </div>
            {!syncStatus.syncing && (
              <button
                type="button"
                onClick={() => void syncNow()}
                className="font-semibold underline"
              >
                Sync Now
              </button>
            )}
          </div>
        )}

        {activeReminderToast && (
          <div className="mb-4 rounded-2xl bg-[#101828] text-white px-4 py-3 flex items-center justify-between gap-3 shadow-lg">
            <div className="text-xs sm:text-sm">
              <span className="font-semibold text-blue-300">Reminder ({activeReminderToast.time}): </span>
              <span>{activeReminderToast.label}</span>
            </div>
            <button
              type="button"
              onClick={dismissReminderToast}
              aria-label="Dismiss reminder"
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {backExitPromptVisible && (
          <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 rounded-full bg-[#101828] text-white px-4 py-2 text-xs font-medium shadow-xl">
            Press back again to exit FitPlanner AI
          </div>
        )}

        {children}
      </main>

      {/* Fixed Bottom Navigation (Mobile-First Thumb Zone, <=60px height) */}
      <nav
        aria-label="Primary Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe"
      >
        <div className="grid grid-cols-5 h-[58px] items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.tab;
            return (
              <button
                key={item.tab}
                type="button"
                onClick={() => navigateTab(item.tab)}
                className={`h-full flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active
                    ? 'text-[#1769FF]'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-medium tracking-tight whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
