import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Haptics } from '@capacitor/haptics';
import {
  cacheStaticAssetsInCacheAPI,
  getTodayDayOfWeek,
  initializeAndLoadAllData,
  putItem,
  putMany,
  deleteItem,
  DEFAULT_SETTINGS,
} from '../db/database';
import { buildInitialScheduleFromProgram } from '../data/programs';
import {
  AppScreen,
  AppSettings,
  BodyMeasurement,
  CardioSession,
  ChinUpSession,
  CompletedWorkout,
  DailyStepRecord,
  ExerciseRecord,
  FitnessGoalRecord,
  FitnessTestRecord,
  FoodLogEntry,
  MachineWorkoutRecord,
  MainTab,
  MilestoneRecord,
  PlankSession,
  ProgressPhotoRecord,
  PushUpSession,
  SavedCustomWorkout,
  SleepRecoveryLog,
  UserProfile,
  WeightEntry,
  WorkoutDaySchedule,
  WorkoutProgram,
} from '../types/fitness';
import { calculateWorkoutStreak, toLocalDateKey } from '../utils/fitnessMath';
import { buildMergedStepRecord } from '../utils/pedometerService';
import { parseRepString } from '../utils/progressionEngine';
import { resolveLogCalories } from '../utils/calorieEngine';
import { adaptWeekScheduleToEquipment } from '../utils/equipmentAdapter';
import { cloudSync, SyncStatusSnapshot } from '../services/cloudSync';
import { UpdateState, versionManager } from '../services/versionManager';
import {
  nativeVibrate,
  registerAndroidBackHandler,
  syncNativeReminders,
} from '../utils/androidNativeBridge';

interface InAppReminderToast {
  id: string;
  label: string;
  time: string;
}

interface FitnessContextValue {
  ready: boolean;
  screen: AppScreen;
  setScreen: (screen: AppScreen) => void;
  navigateTab: (tab: MainTab) => void;
  goBack: () => boolean;
  backExitPromptVisible: boolean;
  updateState: UpdateState;
  checkForAppUpdates: () => Promise<UpdateState>;
  applyAppUpdate: () => Promise<void>;
  syncStatus: SyncStatusSnapshot;
  syncNow: () => Promise<{ ok: boolean; message?: string }>;
  signInSync: (email: string, password: string) => Promise<{ ok: boolean; message?: string; importedRecords?: number }>;
  registerSync: (email: string, password: string, displayName: string) => Promise<{ ok: boolean; message?: string }>;
  signOutSync: () => void;
  profile: UserProfile | null;
  settings: AppSettings;
  schedules: WorkoutDaySchedule[];
  customWorkouts: SavedCustomWorkout[];
  completedWorkouts: CompletedWorkout[];
  exerciseRecords: ExerciseRecord[];
  machineLogs: MachineWorkoutRecord[];
  weightHistory: WeightEntry[];
  bodyMeasurements: BodyMeasurement[];
  chinUpProgress: ChinUpSession[];
  pushUpProgress: PushUpSession[];
  plankRecords: PlankSession[];
  cardioRecords: CardioSession[];
  nutritionLogs: FoodLogEntry[];
  dailySteps: DailyStepRecord[];
  fitnessTests: FitnessTestRecord[];
  sleepRecoveryLogs: SleepRecoveryLog[];
  fitnessGoals: FitnessGoalRecord[];
  milestones: MilestoneRecord[];
  progressPhotos: ProgressPhotoRecord[];
  activeReminderToast: InAppReminderToast | null;
  dismissReminderToast: () => void;
  triggerDeviceVibration: () => Promise<void>;
  saveProfile: (profile: UserProfile) => Promise<void>;
  updateSettings: (patch: Partial<AppSettings>) => Promise<void>;
  toggleTheme: () => Promise<void>;
  updateDaySchedule: (schedule: WorkoutDaySchedule) => Promise<void>;
  applyWeeklySchedules: (newSchedules: WorkoutDaySchedule[], activeProgramId?: string | null) => Promise<void>;
  applyProgram: (program: WorkoutProgram) => Promise<void>;
  adaptScheduleToEquipment: (equipmentOverride?: string[]) => Promise<number>;
  saveCustomWorkout: (workout: SavedCustomWorkout) => Promise<void>;
  deleteCustomWorkout: (id: string) => Promise<void>;
  logCompletedWorkout: (workout: CompletedWorkout) => Promise<void>;
  logMachineWorkout: (entry: Omit<MachineWorkoutRecord, 'id' | 'isPersonalBest'>) => Promise<MachineWorkoutRecord>;
  deleteMachineLog: (id: string) => Promise<void>;
  setAvailableMachines: (machineIds: string[]) => Promise<void>;
  addWeightEntry: (weightKg: number, date?: string) => Promise<void>;
  addBodyMeasurement: (entry: Omit<BodyMeasurement, 'id'>) => Promise<void>;
  logChinUpSession: (session: Omit<ChinUpSession, 'id'>) => Promise<void>;
  logPushUpSession: (session: Omit<PushUpSession, 'id'>) => Promise<void>;
  logPlankSession: (session: Omit<PlankSession, 'id'>) => Promise<void>;
  logCardioSession: (session: Omit<CardioSession, 'id'>) => Promise<void>;
  addNutritionEntry: (entry: Omit<FoodLogEntry, 'id' | 'dateKey'> & { dateKey?: string }) => Promise<FoodLogEntry>;
  deleteNutritionEntry: (id: string) => Promise<void>;
  recordDailySteps: (params: {
    dateKey?: string;
    sensorDelta?: number;
    absoluteSensorHighWater?: number;
    manualDelta?: number;
    setManualTotal?: number;
    goalSteps?: number;
  }) => Promise<DailyStepRecord>;
  logFitnessTest: (test: Omit<FitnessTestRecord, 'id'>) => Promise<FitnessTestRecord>;
  deleteFitnessTest: (id: string) => Promise<void>;
  logSleepRecovery: (entry: Omit<SleepRecoveryLog, 'id'> & { id?: string }) => Promise<SleepRecoveryLog>;
  addFitnessGoal: (goal: Omit<FitnessGoalRecord, 'id' | 'createdAt'>) => Promise<void>;
  toggleFitnessGoal: (id: string) => Promise<void>;
  deleteFitnessGoal: (id: string) => Promise<void>;
  addProgressPhoto: (photo: Omit<ProgressPhotoRecord, 'id'>) => Promise<void>;
  deleteProgressPhoto: (id: string) => Promise<void>;
  reloadAllFromDatabase: () => Promise<void>;
}

const FitnessContext = createContext<FitnessContextValue | null>(null);

export const FitnessProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = useState(false);
  const [screen, setScreenState] = useState<AppScreen>({ type: 'splash' });
  const screenHistoryRef = useRef<AppScreen[]>([]);
  const lastBackPressRef = useRef<number>(0);
  const [backExitPromptVisible, setBackExitPromptVisible] = useState(false);
  const [updateState, setUpdateState] = useState<UpdateState>(() => versionManager.getState());
  const [syncStatus, setSyncStatus] = useState<SyncStatusSnapshot>(() => cloudSync.getStatus());

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [schedules, setSchedules] = useState<WorkoutDaySchedule[]>([]);
  const [customWorkouts, setCustomWorkouts] = useState<SavedCustomWorkout[]>([]);
  const [completedWorkouts, setCompletedWorkouts] = useState<CompletedWorkout[]>([]);
  const [exerciseRecords, setExerciseRecords] = useState<ExerciseRecord[]>([]);
  const [machineLogs, setMachineLogs] = useState<MachineWorkoutRecord[]>([]);
  const [weightHistory, setWeightHistory] = useState<WeightEntry[]>([]);
  const [bodyMeasurements, setBodyMeasurements] = useState<BodyMeasurement[]>([]);
  const [chinUpProgress, setChinUpProgress] = useState<ChinUpSession[]>([]);
  const [pushUpProgress, setPushUpProgress] = useState<PushUpSession[]>([]);
  const [plankRecords, setPlankRecords] = useState<PlankSession[]>([]);
  const [cardioRecords, setCardioRecords] = useState<CardioSession[]>([]);
  const [nutritionLogs, setNutritionLogs] = useState<FoodLogEntry[]>([]);
  const [dailySteps, setDailySteps] = useState<DailyStepRecord[]>([]);
  const [fitnessTests, setFitnessTests] = useState<FitnessTestRecord[]>([]);
  const [sleepRecoveryLogs, setSleepRecoveryLogs] = useState<SleepRecoveryLog[]>([]);
  const [fitnessGoals, setFitnessGoals] = useState<FitnessGoalRecord[]>([]);
  const [milestones, setMilestones] = useState<MilestoneRecord[]>([]);
  const [progressPhotos, setProgressPhotos] = useState<ProgressPhotoRecord[]>([]);
  const [activeReminderToast, setActiveReminderToast] = useState<InAppReminderToast | null>(null);
  const [notifiedTodayKeys, setNotifiedTodayKeys] = useState<Set<string>>(() => new Set());

  const setScreen = useCallback((next: AppScreen) => {
    setScreenState((prev) => {
      if (prev.type !== 'splash' && JSON.stringify(prev) !== JSON.stringify(next)) {
        screenHistoryRef.current = [...screenHistoryRef.current.slice(-24), prev];
      }
      return next;
    });
  }, []);

  const goBack = useCallback((): boolean => {
    const history = screenHistoryRef.current;
    if (history.length > 0) {
      const previous = history[history.length - 1];
      screenHistoryRef.current = history.slice(0, -1);
      setScreenState(previous);
      return true;
    }

    if (screen.type !== 'tab') {
      setScreenState({ type: 'tab', tab: 'home' });
      return true;
    }

    if (screen.tab !== 'home') {
      setScreenState({ type: 'tab', tab: 'home' });
      return true;
    }

    const now = Date.now();
    if (now - lastBackPressRef.current < 2200) {
      setBackExitPromptVisible(false);
      return false; // Let Android activity finish on second back tap
    }
    lastBackPressRef.current = now;
    setBackExitPromptVisible(true);
    window.setTimeout(() => setBackExitPromptVisible(false), 2200);
    return true;
  }, [screen]);

  useEffect(() => {
    return registerAndroidBackHandler(goBack);
  }, [goBack]);

  const applyThemeClass = useCallback((theme: 'light' | 'dark') => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      localStorage.setItem('fitplanner_theme', theme);
    } catch {
      // Ignore storage quota issues
    }
  }, []);

  const triggerDeviceVibration = useCallback(async () => {
    if (settings.vibrationEnabled === false) return;
    if (nativeVibrate(260)) return;
    try {
      await Haptics.vibrate({ duration: 350 });
    } catch {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate([180, 90, 180]);
      }
    }
  }, [settings.vibrationEnabled]);

  const hydrate = useCallback(async () => {
    const data = await initializeAndLoadAllData();
    setProfile(data.profile);
    setSettings(data.settings);
    setSchedules(data.schedules);
    setCustomWorkouts(data.customWorkouts);
    setCompletedWorkouts(data.completedWorkouts);
    setExerciseRecords(data.exerciseRecords);
    setMachineLogs(data.machineLogs);
    setWeightHistory(data.weightHistory);
    setBodyMeasurements(data.bodyMeasurements);
    setChinUpProgress(data.chinUpProgress);
    setPushUpProgress(data.pushUpProgress);
    setPlankRecords(data.plankRecords);
    setCardioRecords(data.cardioRecords);
    setNutritionLogs(data.nutritionLogs);
    setDailySteps(data.dailySteps);
    setFitnessTests(data.fitnessTests);
    setSleepRecoveryLogs(data.sleepRecoveryLogs);
    setFitnessGoals(data.fitnessGoals);
    setMilestones(data.milestones);
    setProgressPhotos(data.progressPhotos);
    applyThemeClass(data.settings.theme);
    syncNativeReminders(data.settings.reminders);
    return data;
  }, [applyThemeClass]);

  useEffect(() => {
    const unsubVer = versionManager.subscribe(setUpdateState);
    const unsubSync = cloudSync.subscribe(setSyncStatus);
    versionManager.init();
    cloudSync.init(async () => {
      await hydrate();
    });
    return () => {
      unsubVer();
      unsubSync();
    };
  }, [hydrate]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await hydrate();
        cacheStaticAssetsInCacheAPI();
        if (!mounted) return;
        setReady(true);
        setTimeout(() => {
          if (!mounted) return;
          if (data.profile && data.profile.onboardingCompleted) {
            setScreenState({ type: 'tab', tab: 'home' });
          } else {
            setScreenState({ type: 'onboarding' });
          }
        }, 700);
      } catch {
        if (mounted) {
          setReady(true);
          setScreenState({ type: 'onboarding' });
        }
      }
    })();
    return () => {
      mounted = false;
    };
  }, [hydrate]);

  // In-app + Browser Notification + Vibration reminder ticker (checks every 30s)
  useEffect(() => {
    if (!ready) return;
    const checkReminders = () => {
      const now = new Date();
      const today = getTodayDayOfWeek();
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const dateStamp = toLocalDateKey(now);

      for (const rem of settings.reminders) {
        if (!rem.enabled) continue;
        if (!rem.days.includes(today)) continue;
        const key = `${dateStamp}-${rem.id}-${rem.time}`;
        if (rem.time === hhmm && !notifiedTodayKeys.has(key)) {
          setNotifiedTodayKeys((prev) => new Set(prev).add(key));
          setActiveReminderToast({ id: rem.id, label: rem.label, time: rem.time });
          void triggerDeviceVibration();

          if (
            settings.notificationsEnabled &&
            typeof Notification !== 'undefined' &&
            Notification.permission === 'granted'
          ) {
            try {
              new Notification('FitPlanner AI Reminder', {
                body: rem.label,
                icon: '/pwa-192x192.png',
              });
            } catch {
              // Fallback handled by activeReminderToast
            }
          }
        }
      }
    };

    checkReminders();
    const timer = window.setInterval(checkReminders, 30000);
    return () => window.clearInterval(timer);
  }, [ready, settings.reminders, settings.notificationsEnabled, notifiedTodayKeys, triggerDeviceVibration]);

  const unlockMilestoneIfNeeded = useCallback(
    async (milestoneId: string, currentList: MilestoneRecord[]): Promise<MilestoneRecord[]> => {
      const target = currentList.find((m) => m.id === milestoneId);
      if (!target || target.unlocked) return currentList;
      const updatedItem: MilestoneRecord = {
        ...target,
        unlocked: true,
        unlockedAt: new Date().toISOString(),
      };
      await putItem('milestones', updatedItem);
      const next = currentList.map((m) => (m.id === milestoneId ? updatedItem : m));
      setMilestones(next);
      return next;
    },
    []
  );

  const checkWeightLossMilestone = useCallback(
    async (weights: WeightEntry[], currentMilestones: MilestoneRecord[]): Promise<MilestoneRecord[]> => {
      if (weights.length < 2) return currentMilestones;
      const sorted = [...weights].sort((a, b) => (a.date > b.date ? 1 : -1));
      const baseline = sorted[0].weightKg;
      const latest = sorted[sorted.length - 1].weightKg;
      if (baseline - latest >= 2) {
        return unlockMilestoneIfNeeded('ms-weight-loss-2kg', currentMilestones);
      }
      return currentMilestones;
    },
    [unlockMilestoneIfNeeded]
  );

  const navigateTab = useCallback(
    (tab: MainTab) => {
      setScreen({ type: 'tab', tab });
    },
    [setScreen]
  );

  const saveProfile = useCallback(
    async (nextProfile: UserProfile) => {
      await putItem('userProfile', nextProfile);
      setProfile(nextProfile);

      if (weightHistory.length === 0 && nextProfile.weightKg > 0) {
        const entry: WeightEntry = {
          id: `wt-${Date.now()}`,
          date: new Date().toISOString(),
          weightKg: nextProfile.weightKg,
        };
        await putItem('weightHistory', entry);
        setWeightHistory([entry]);
      }

      if (bodyMeasurements.length === 0 && nextProfile.weightKg > 0 && nextProfile.heightCm > 0) {
        const bm: BodyMeasurement = {
          id: `bm-${Date.now()}`,
          date: new Date().toISOString(),
          weightKg: nextProfile.weightKg,
          heightCm: nextProfile.heightCm,
        };
        await putItem('bodyMeasurements', bm);
        setBodyMeasurements([bm]);
      }
      cloudSync.queueMutationSync();
    },
    [weightHistory.length, bodyMeasurements.length]
  );

  const updateSettings = useCallback(
    async (patch: Partial<AppSettings>) => {
      const next: AppSettings = { ...settings, ...patch, id: 'primary' };
      await putItem('appSettings', next);
      setSettings(next);
      if (patch.theme) {
        applyThemeClass(patch.theme);
      }
      if (patch.reminders) {
        syncNativeReminders(next.reminders);
      }
      cloudSync.queueMutationSync();
    },
    [settings, applyThemeClass]
  );

  const toggleTheme = useCallback(async () => {
    const nextTheme = settings.theme === 'light' ? 'dark' : 'light';
    await updateSettings({ theme: nextTheme });
  }, [settings.theme, updateSettings]);

  const updateDaySchedule = useCallback(
    async (updatedDay: WorkoutDaySchedule) => {
      const stamped = { ...updatedDay, updatedAt: new Date().toISOString() };
      await putItem('workoutSchedules', stamped);
      setSchedules((prev) => prev.map((d) => (d.id === stamped.id ? stamped : d)));
      cloudSync.queueMutationSync();
    },
    []
  );

  const applyWeeklySchedules = useCallback(
    async (newSchedules: WorkoutDaySchedule[], activeProgramId: string | null = null) => {
      await putMany('workoutSchedules', newSchedules);
      setSchedules(newSchedules);
      await updateSettings({ activeProgramId });
    },
    [updateSettings]
  );

  const applyProgram = useCallback(
    async (program: WorkoutProgram) => {
      const newSchedules = buildInitialScheduleFromProgram(program);
      await applyWeeklySchedules(newSchedules, program.id);
    },
    [applyWeeklySchedules]
  );

  const saveCustomWorkout = useCallback(async (workout: SavedCustomWorkout) => {
    await putItem('customWorkouts', workout);
    setCustomWorkouts((prev) => {
      const exists = prev.some((w) => w.id === workout.id);
      return exists ? prev.map((w) => (w.id === workout.id ? workout : w)) : [...prev, workout];
    });
    cloudSync.queueMutationSync();
  }, []);

  const deleteCustomWorkout = useCallback(async (id: string) => {
    await deleteItem('customWorkouts', id);
    setCustomWorkouts((prev) => prev.filter((w) => w.id !== id));
    cloudSync.queueMutationSync();
  }, []);

  const adaptScheduleToEquipment = useCallback(
    async (equipmentOverride?: string[]): Promise<number> => {
      const equip = equipmentOverride ?? profile?.equipment ?? ['Bodyweight Only'];
      const { schedules: adapted, totalSwaps } = adaptWeekScheduleToEquipment(schedules, equip);
      if (totalSwaps > 0) {
        await putMany('workoutSchedules', adapted);
        setSchedules(adapted);
        cloudSync.queueMutationSync();
      }
      return totalSwaps;
    },
    [profile?.equipment, schedules]
  );

  const logCompletedWorkout = useCallback(
    async (workout: CompletedWorkout) => {
      const bodyWeightKg = profile?.weightKg || 72;
      const normalizedExercises = workout.exercises.map((e) => {
        if (e.skipped || e.completedSets <= 0) {
          return { ...e, estimatedCalories: 0, activeDurationSeconds: 0 };
        }
        const calc = resolveLogCalories(e, bodyWeightKg);
        return {
          ...e,
          estimatedCalories: calc.estimatedCalories,
          activeDurationSeconds: calc.activeDurationSeconds,
          modality: calc.modality,
        };
      });

      const summedCalories = normalizedExercises.reduce(
        (sum, ex) => sum + (ex.estimatedCalories || 0),
        0
      );
      const summedActiveSeconds = normalizedExercises.reduce(
        (sum, ex) => sum + (ex.activeDurationSeconds || 0),
        0
      );

      const normalizedWorkout: CompletedWorkout = {
        ...workout,
        exercises: normalizedExercises,
        caloriesBurned: summedCalories > 0 ? summedCalories : workout.caloriesBurned,
        activeDurationSeconds: summedActiveSeconds > 0 ? summedActiveSeconds : workout.activeDurationSeconds,
      };

      await putItem('completedWorkouts', normalizedWorkout);
      const nextCompleted = [...completedWorkouts, normalizedWorkout];
      setCompletedWorkouts(nextCompleted);

      const newRecords: ExerciseRecord[] = normalizedExercises
        .filter((e) => !e.skipped || e.completedSets > 0)
        .map((e) => ({
          id: `rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          exerciseId: e.exerciseId,
          exerciseName: e.exerciseName,
          date: normalizedWorkout.date,
          setsCompleted: e.completedSets,
          repsCompleted: e.reps,
          weightKg: e.weightKg,
          durationSeconds: e.durationSeconds,
          activeDurationSeconds: e.activeDurationSeconds,
          estimatedCalories: e.estimatedCalories,
          modality: e.modality,
          distanceKm: e.distanceKm,
          restSeconds: e.restSeconds,
          goodForm: e.goodForm,
          rpe: e.rpe,
          status: e.skipped ? 'skipped' : 'completed',
        }));

      // Check for Strength PR or Calisthenics milestones before updating records
      let beatPriorPR = false;
      let hitPullUp = false;
      let hitChinUp = false;
      let hitPushUp10 = false;
      let hitPlank60 = false;
      let hitPlank120 = false;

      for (const rec of newRecords) {
        if (rec.status === 'skipped' || rec.setsCompleted <= 0) continue;
        const priorForEx = exerciseRecords.filter(
          (r) => r.exerciseId === rec.exerciseId && r.status !== 'skipped'
        );
        const recWeight = rec.weightKg || 0;
        const recReps = parseRepString(rec.repsCompleted).numeric;

        if (priorForEx.length > 0 && (recWeight > 0 || recReps > 0)) {
          const prevMaxWeight = priorForEx.reduce((m, r) => Math.max(m, r.weightKg || 0), 0);
          const prevMaxRepsAtMax = priorForEx
            .filter((r) => (r.weightKg || 0) === prevMaxWeight)
            .reduce((m, r) => Math.max(m, parseRepString(r.repsCompleted).numeric), 0);

          if (
            recWeight > prevMaxWeight ||
            (recWeight === prevMaxWeight && recWeight > 0 && recReps > prevMaxRepsAtMax)
          ) {
            beatPriorPR = true;
          }
        }

        if (rec.exerciseId === 'cal-pullups' && recReps >= 1 && rec.goodForm !== false) hitPullUp = true;
        if (rec.exerciseId === 'cal-chinups' && recReps >= 1 && rec.goodForm !== false) hitChinUp = true;
        if (rec.exerciseId === 'cal-pushups' && recReps >= 10 && rec.goodForm !== false) hitPushUp10 = true;
        if (rec.exerciseId === 'cal-planks') {
          const secs = rec.durationSeconds || recReps;
          if (secs >= 60) hitPlank60 = true;
          if (secs >= 120) hitPlank120 = true;
        }
      }

      if (newRecords.length > 0) {
        await putMany('exerciseRecords', newRecords);
        setExerciseRecords((prev) => [...prev, ...newRecords]);
      }

      let ms = milestones;
      if (nextCompleted.length >= 1) {
        ms = await unlockMilestoneIfNeeded('ms-first-workout', ms);
      }
      const streak = calculateWorkoutStreak(nextCompleted);
      if (streak >= 3) {
        ms = await unlockMilestoneIfNeeded('ms-streak-3', ms);
      }
      if (streak >= 7) {
        ms = await unlockMilestoneIfNeeded('ms-streak-7', ms);
      }
      if (streak >= 30) {
        ms = await unlockMilestoneIfNeeded('ms-streak-30', ms);
      }
      if (beatPriorPR) {
        ms = await unlockMilestoneIfNeeded('ms-strength-pr', ms);
      }
      if (hitPullUp) ms = await unlockMilestoneIfNeeded('ms-pullup-first', ms);
      if (hitChinUp) ms = await unlockMilestoneIfNeeded('ms-chinup-full', ms);
      if (hitPushUp10) ms = await unlockMilestoneIfNeeded('ms-pushup-standard', ms);
      if (hitPlank60) ms = await unlockMilestoneIfNeeded('ms-plank-60', ms);
      if (hitPlank120) await unlockMilestoneIfNeeded('ms-plank-120', ms);
    },
    [completedWorkouts, exerciseRecords, milestones, profile?.weightKg, unlockMilestoneIfNeeded]
  );

  const logMachineWorkout = useCallback(
    async (entry: Omit<MachineWorkoutRecord, 'id' | 'isPersonalBest'>): Promise<MachineWorkoutRecord> => {
      const priorForMachine = machineLogs.filter((l) => l.machineId === entry.machineId && l.completed);
      const priorBest = priorForMachine.reduce((max, l) => Math.max(max, l.weightKg), 0);
      const isPersonalBest = entry.completed && entry.weightKg > 0 && entry.weightKg > priorBest;

      const full: MachineWorkoutRecord = {
        ...entry,
        id: `mlog-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        isPersonalBest,
      };
      await putItem('machineLogs', full);
      setMachineLogs((prev) => [...prev, full]);

      if (entry.completed) {
        const rec: ExerciseRecord = {
          id: `rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          exerciseId: entry.exerciseId,
          exerciseName: entry.machineName,
          date: entry.date,
          setsCompleted: entry.sets,
          repsCompleted: entry.reps,
          weightKg: entry.weightKg > 0 ? entry.weightKg : undefined,
          restSeconds: entry.restSeconds,
          goodForm: true,
          status: 'completed',
        };
        await putItem('exerciseRecords', rec);
        setExerciseRecords((prev) => [...prev, rec]);

        if (isPersonalBest && priorForMachine.length > 0) {
          await unlockMilestoneIfNeeded('ms-strength-pr', milestones);
        }
      }

      return full;
    },
    [machineLogs, milestones, unlockMilestoneIfNeeded]
  );

  const deleteMachineLog = useCallback(async (id: string) => {
    await deleteItem('machineLogs', id);
    setMachineLogs((prev) => prev.filter((l) => l.id !== id));
  }, []);

  const setAvailableMachines = useCallback(
    async (machineIds: string[]) => {
      await updateSettings({ availableMachineIds: machineIds });
    },
    [updateSettings]
  );

  const addWeightEntry = useCallback(
    async (weightKg: number, date?: string) => {
      const entry: WeightEntry = {
        id: `wt-${Date.now()}`,
        date: date || new Date().toISOString(),
        weightKg,
      };
      await putItem('weightHistory', entry);
      const nextWeights = [...weightHistory, entry];
      setWeightHistory(nextWeights);

      if (profile) {
        const updatedProfile = { ...profile, weightKg, updatedAt: new Date().toISOString() };
        await putItem('userProfile', updatedProfile);
        setProfile(updatedProfile);
      }
      const ms = await unlockMilestoneIfNeeded('ms-measure-log', milestones);
      await checkWeightLossMilestone(nextWeights, ms);
    },
    [profile, weightHistory, milestones, unlockMilestoneIfNeeded, checkWeightLossMilestone]
  );

  const addBodyMeasurement = useCallback(
    async (entry: Omit<BodyMeasurement, 'id'>) => {
      const full: BodyMeasurement = { ...entry, id: `bm-${Date.now()}` };
      await putItem('bodyMeasurements', full);
      setBodyMeasurements((prev) => [...prev, full]);

      let nextWeights = weightHistory;
      if (entry.weightKg > 0) {
        const wt: WeightEntry = {
          id: `wt-${Date.now()}`,
          date: entry.date,
          weightKg: entry.weightKg,
        };
        await putItem('weightHistory', wt);
        nextWeights = [...weightHistory, wt];
        setWeightHistory(nextWeights);
        if (profile) {
          const updatedProfile = {
            ...profile,
            weightKg: entry.weightKg,
            heightCm: entry.heightCm || profile.heightCm,
            updatedAt: new Date().toISOString(),
          };
          await putItem('userProfile', updatedProfile);
          setProfile(updatedProfile);
        }
      }

      const ms = await unlockMilestoneIfNeeded('ms-measure-log', milestones);
      await checkWeightLossMilestone(nextWeights, ms);
    },
    [profile, weightHistory, milestones, unlockMilestoneIfNeeded, checkWeightLossMilestone]
  );

  const logChinUpSession = useCallback(
    async (session: Omit<ChinUpSession, 'id'>) => {
      const full: ChinUpSession = { ...session, id: `cu-${Date.now()}` };
      await putItem('chinUpProgress', full);
      setChinUpProgress((prev) => [...prev, full]);
      if (session.stageIndex >= 4 && session.maxRepsOrSeconds >= 1) {
        await unlockMilestoneIfNeeded('ms-chinup-full', milestones);
      }
    },
    [milestones, unlockMilestoneIfNeeded]
  );

  const logPushUpSession = useCallback(
    async (session: Omit<PushUpSession, 'id'>) => {
      const full: PushUpSession = { ...session, id: `pu-${Date.now()}` };
      await putItem('pushUpProgress', full);
      setPushUpProgress((prev) => [...prev, full]);
      if (session.stageIndex >= 3 && session.repsPerSet >= 10 && session.goodForm) {
        await unlockMilestoneIfNeeded('ms-pushup-standard', milestones);
      }
    },
    [milestones, unlockMilestoneIfNeeded]
  );

  const logPlankSession = useCallback(
    async (session: Omit<PlankSession, 'id'>) => {
      const full: PlankSession = { ...session, id: `pl-${Date.now()}` };
      await putItem('plankRecords', full);
      setPlankRecords((prev) => [...prev, full]);
      let ms = milestones;
      if (session.heldSeconds >= 60) {
        ms = await unlockMilestoneIfNeeded('ms-plank-60', ms);
      }
      if (session.heldSeconds >= 120) {
        await unlockMilestoneIfNeeded('ms-plank-120', ms);
      }
    },
    [milestones, unlockMilestoneIfNeeded]
  );

  const logCardioSession = useCallback(
    async (session: Omit<CardioSession, 'id'>) => {
      const full: CardioSession = { ...session, id: `car-${Date.now()}` };
      await putItem('cardioRecords', full);
      const next = [...cardioRecords, full];
      setCardioRecords(next);
      if (next.length >= 5) {
        await unlockMilestoneIfNeeded('ms-cardio-5', milestones);
      }
    },
    [cardioRecords, milestones, unlockMilestoneIfNeeded]
  );

  const addNutritionEntry = useCallback(
    async (entry: Omit<FoodLogEntry, 'id' | 'dateKey'> & { dateKey?: string }): Promise<FoodLogEntry> => {
      const full: FoodLogEntry = {
        ...entry,
        id: `nut-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        dateKey: entry.dateKey || toLocalDateKey(entry.date),
      };
      await putItem('nutritionLogs', full);
      setNutritionLogs((prev) => [...prev, full]);
      return full;
    },
    []
  );

  const deleteNutritionEntry = useCallback(async (id: string) => {
    await deleteItem('nutritionLogs', id);
    setNutritionLogs((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const recordDailySteps = useCallback(
    async (params: {
      dateKey?: string;
      sensorDelta?: number;
      absoluteSensorHighWater?: number;
      manualDelta?: number;
      setManualTotal?: number;
      goalSteps?: number;
    }): Promise<DailyStepRecord> => {
      const dateKey = params.dateKey || toLocalDateKey(new Date());
      let mergedRecord!: DailyStepRecord;

      setDailySteps((prev) => {
        const existing = prev.find((d) => d.dateKey === dateKey);
        mergedRecord = buildMergedStepRecord({
          existing,
          dateKey,
          goalSteps: params.goalSteps || settings.dailyStepGoal || 8000,
          weightKg: profile?.weightKg || 70,
          heightCm: profile?.heightCm || 172,
          sensorDelta: params.sensorDelta,
          absoluteSensorHighWater: params.absoluteSensorHighWater,
          manualDelta: params.manualDelta,
          setManualTotal: params.setManualTotal,
        });
        const exists = prev.some((d) => d.dateKey === dateKey);
        return exists ? prev.map((d) => (d.dateKey === dateKey ? mergedRecord : d)) : [...prev, mergedRecord];
      });

      // Fallback build if state updater hasn't run synchronously
      if (!mergedRecord) {
        const existing = dailySteps.find((d) => d.dateKey === dateKey);
        mergedRecord = buildMergedStepRecord({
          existing,
          dateKey,
          goalSteps: params.goalSteps || settings.dailyStepGoal || 8000,
          weightKg: profile?.weightKg || 70,
          heightCm: profile?.heightCm || 172,
          sensorDelta: params.sensorDelta,
          absoluteSensorHighWater: params.absoluteSensorHighWater,
          manualDelta: params.manualDelta,
          setManualTotal: params.setManualTotal,
        });
      }

      await putItem('dailySteps', mergedRecord);
      return mergedRecord;
    },
    [dailySteps, profile?.heightCm, profile?.weightKg, settings.dailyStepGoal]
  );

  const logFitnessTest = useCallback(
    async (test: Omit<FitnessTestRecord, 'id'>): Promise<FitnessTestRecord> => {
      const full: FitnessTestRecord = {
        ...test,
        id: `test-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      };
      await putItem('fitnessTests', full);
      setFitnessTests((prev) => [...prev, full]);

      let ms = milestones;
      if (test.testType === 'pushups' && test.score >= 10 && test.goodForm) {
        ms = await unlockMilestoneIfNeeded('ms-pushup-standard', ms);
      }
      if (test.testType === 'pullups' && test.score >= 1 && test.goodForm) {
        ms = await unlockMilestoneIfNeeded('ms-pullup-first', ms);
      }
      if (test.testType === 'chinups' && test.score >= 1 && test.goodForm) {
        ms = await unlockMilestoneIfNeeded('ms-chinup-full', ms);
      }
      if (test.testType === 'plank' && test.score >= 60) {
        ms = await unlockMilestoneIfNeeded('ms-plank-60', ms);
      }
      if (test.testType === 'plank' && test.score >= 120) {
        await unlockMilestoneIfNeeded('ms-plank-120', ms);
      }

      return full;
    },
    [milestones, unlockMilestoneIfNeeded]
  );

  const deleteFitnessTest = useCallback(async (id: string) => {
    await deleteItem('fitnessTests', id);
    setFitnessTests((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const logSleepRecovery = useCallback(
    async (entry: Omit<SleepRecoveryLog, 'id'> & { id?: string }): Promise<SleepRecoveryLog> => {
      const full: SleepRecoveryLog = {
        ...entry,
        id: entry.id || entry.dateKey,
      };
      await putItem('sleepRecoveryLogs', full);
      setSleepRecoveryLogs((prev) => {
        const exists = prev.some((l) => l.id === full.id);
        return exists ? prev.map((l) => (l.id === full.id ? full : l)) : [...prev, full];
      });
      return full;
    },
    []
  );

  const addFitnessGoal = useCallback(
    async (goal: Omit<FitnessGoalRecord, 'id' | 'createdAt'>) => {
      const full: FitnessGoalRecord = {
        ...goal,
        id: `goal-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      await putItem('fitnessGoals', full);
      setFitnessGoals((prev) => [...prev, full]);
    },
    []
  );

  const toggleFitnessGoal = useCallback(
    async (id: string) => {
      const target = fitnessGoals.find((g) => g.id === id);
      if (!target) return;
      const updated = { ...target, completed: !target.completed };
      await putItem('fitnessGoals', updated);
      setFitnessGoals((prev) => prev.map((g) => (g.id === id ? updated : g)));
    },
    [fitnessGoals]
  );

  const deleteFitnessGoal = useCallback(async (id: string) => {
    await deleteItem('fitnessGoals', id);
    setFitnessGoals((prev) => prev.filter((g) => g.id !== id));
  }, []);

  const addProgressPhoto = useCallback(async (photo: Omit<ProgressPhotoRecord, 'id'>) => {
    const full: ProgressPhotoRecord = { ...photo, id: `ph-${Date.now()}` };
    await putItem('progressPhotos', full);
    setProgressPhotos((prev) => [...prev, full]);
  }, []);

  const deleteProgressPhoto = useCallback(async (id: string) => {
    await deleteItem('progressPhotos', id);
    setProgressPhotos((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const reloadAllFromDatabase = useCallback(async () => {
    await hydrate();
    cloudSync.queueMutationSync();
  }, [hydrate]);

  const checkForAppUpdates = useCallback(() => versionManager.checkForUpdates(), []);
  const applyAppUpdate = useCallback(() => versionManager.applyUpdate(), []);
  const syncNow = useCallback(() => cloudSync.syncNow(), []);
  const signInSync = useCallback(
    (email: string, password: string) => cloudSync.login({ email, password }),
    []
  );
  const registerSync = useCallback(
    (email: string, password: string, displayName: string) =>
      cloudSync.register({ email, password, displayName }),
    []
  );
  const signOutSync = useCallback(() => cloudSync.signOut(), []);

  const value = useMemo<FitnessContextValue>(
    () => ({
      ready,
      screen,
      setScreen,
      navigateTab,
      goBack,
      backExitPromptVisible,
      updateState,
      checkForAppUpdates,
      applyAppUpdate,
      syncStatus,
      syncNow,
      signInSync,
      registerSync,
      signOutSync,
      profile,
      settings,
      schedules,
      customWorkouts,
      completedWorkouts,
      exerciseRecords,
      machineLogs,
      weightHistory,
      bodyMeasurements,
      chinUpProgress,
      pushUpProgress,
      plankRecords,
      cardioRecords,
      nutritionLogs,
      dailySteps,
      fitnessTests,
      sleepRecoveryLogs,
      fitnessGoals,
      milestones,
      progressPhotos,
      activeReminderToast,
      dismissReminderToast: () => setActiveReminderToast(null),
      triggerDeviceVibration,
      saveProfile,
      updateSettings,
      toggleTheme,
      updateDaySchedule,
      applyWeeklySchedules,
      applyProgram,
      adaptScheduleToEquipment,
      saveCustomWorkout,
      deleteCustomWorkout,
      logCompletedWorkout: async (workout) => {
        await logCompletedWorkout(workout);
        cloudSync.queueMutationSync();
      },
      logMachineWorkout: async (entry) => {
        const res = await logMachineWorkout(entry);
        cloudSync.queueMutationSync();
        return res;
      },
      deleteMachineLog: async (id) => {
        await deleteMachineLog(id);
        cloudSync.queueMutationSync();
      },
      setAvailableMachines,
      addWeightEntry: async (w, d) => {
        await addWeightEntry(w, d);
        cloudSync.queueMutationSync();
      },
      addBodyMeasurement: async (entry) => {
        await addBodyMeasurement(entry);
        cloudSync.queueMutationSync();
      },
      logChinUpSession: async (session) => {
        await logChinUpSession(session);
        cloudSync.queueMutationSync();
      },
      logPushUpSession: async (session) => {
        await logPushUpSession(session);
        cloudSync.queueMutationSync();
      },
      logPlankSession: async (session) => {
        await logPlankSession(session);
        cloudSync.queueMutationSync();
      },
      logCardioSession: async (session) => {
        await logCardioSession(session);
        cloudSync.queueMutationSync();
      },
      addNutritionEntry: async (entry) => {
        const res = await addNutritionEntry(entry);
        cloudSync.queueMutationSync();
        return res;
      },
      deleteNutritionEntry: async (id) => {
        await deleteNutritionEntry(id);
        cloudSync.queueMutationSync();
      },
      recordDailySteps: async (params) => {
        const res = await recordDailySteps(params);
        cloudSync.queueMutationSync();
        return res;
      },
      logFitnessTest: async (test) => {
        const res = await logFitnessTest(test);
        cloudSync.queueMutationSync();
        return res;
      },
      deleteFitnessTest: async (id) => {
        await deleteFitnessTest(id);
        cloudSync.queueMutationSync();
      },
      logSleepRecovery: async (entry) => {
        const res = await logSleepRecovery(entry);
        cloudSync.queueMutationSync();
        return res;
      },
      addFitnessGoal: async (goal) => {
        await addFitnessGoal(goal);
        cloudSync.queueMutationSync();
      },
      toggleFitnessGoal: async (id) => {
        await toggleFitnessGoal(id);
        cloudSync.queueMutationSync();
      },
      deleteFitnessGoal: async (id) => {
        await deleteFitnessGoal(id);
        cloudSync.queueMutationSync();
      },
      addProgressPhoto: async (photo) => {
        await addProgressPhoto(photo);
        cloudSync.queueMutationSync();
      },
      deleteProgressPhoto: async (id) => {
        await deleteProgressPhoto(id);
        cloudSync.queueMutationSync();
      },
      reloadAllFromDatabase,
    }),
    [
      ready,
      screen,
      setScreen,
      navigateTab,
      goBack,
      backExitPromptVisible,
      updateState,
      checkForAppUpdates,
      applyAppUpdate,
      syncStatus,
      syncNow,
      signInSync,
      registerSync,
      signOutSync,
      profile,
      settings,
      schedules,
      customWorkouts,
      completedWorkouts,
      exerciseRecords,
      machineLogs,
      weightHistory,
      bodyMeasurements,
      chinUpProgress,
      pushUpProgress,
      plankRecords,
      cardioRecords,
      nutritionLogs,
      dailySteps,
      fitnessTests,
      sleepRecoveryLogs,
      fitnessGoals,
      milestones,
      progressPhotos,
      activeReminderToast,
      triggerDeviceVibration,
      saveProfile,
      updateSettings,
      toggleTheme,
      updateDaySchedule,
      applyWeeklySchedules,
      applyProgram,
      adaptScheduleToEquipment,
      saveCustomWorkout,
      deleteCustomWorkout,
      logCompletedWorkout,
      logMachineWorkout,
      deleteMachineLog,
      setAvailableMachines,
      addWeightEntry,
      addBodyMeasurement,
      logChinUpSession,
      logPushUpSession,
      logPlankSession,
      logCardioSession,
      addNutritionEntry,
      deleteNutritionEntry,
      recordDailySteps,
      logFitnessTest,
      deleteFitnessTest,
      logSleepRecovery,
      addFitnessGoal,
      toggleFitnessGoal,
      deleteFitnessGoal,
      addProgressPhoto,
      deleteProgressPhoto,
      reloadAllFromDatabase,
    ]
  );

  return <FitnessContext.Provider value={value}>{children}</FitnessContext.Provider>;
};

export function useFitness(): FitnessContextValue {
  const ctx = useContext(FitnessContext);
  if (!ctx) throw new Error('useFitness must be used within FitnessProvider');
  return ctx;
}
