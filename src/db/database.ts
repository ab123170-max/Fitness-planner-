import {
  AppSettings,
  BackupPayload,
  BodyMeasurement,
  CardioSession,
  ChinUpSession,
  CompletedWorkout,
  DailyStepRecord,
  DayOfWeek,
  ExerciseRecord,
  FitnessGoalRecord,
  FitnessTestRecord,
  FoodLogEntry,
  MachineWorkoutRecord,
  MilestoneRecord,
  PlankSession,
  ProgressPhotoRecord,
  PushUpSession,
  SavedCustomWorkout,
  SleepRecoveryLog,
  UserProfile,
  WeightEntry,
  WorkoutDaySchedule,
} from '../types/fitness';
import { buildInitialScheduleFromProgram, WORKOUT_PROGRAMS } from '../data/programs';

const DB_NAME = 'fitplanner_ai_db';
const DB_VERSION = 4;

export const STORE_NAMES = {
  userProfile: 'userProfile',
  bodyMeasurements: 'bodyMeasurements',
  weightHistory: 'weightHistory',
  workoutSchedules: 'workoutSchedules',
  customWorkouts: 'customWorkouts',
  exerciseRecords: 'exerciseRecords',
  machineLogs: 'machineLogs',
  completedWorkouts: 'completedWorkouts',
  chinUpProgress: 'chinUpProgress',
  pushUpProgress: 'pushUpProgress',
  plankRecords: 'plankRecords',
  cardioRecords: 'cardioRecords',
  nutritionLogs: 'nutritionLogs',
  dailySteps: 'dailySteps',
  fitnessTests: 'fitnessTests',
  sleepRecoveryLogs: 'sleepRecoveryLogs',
  fitnessGoals: 'fitnessGoals',
  milestones: 'milestones',
  progressPhotos: 'progressPhotos',
  appSettings: 'appSettings',
} as const;

export type StoreKey = keyof typeof STORE_NAMES;

let dbPromise: Promise<IDBDatabase> | null = null;

export function requestPersistentStorage(): void {
  if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(() => {
      // Non-blocking browser permission request
    });
  }
}

export function openDatabase(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  requestPersistentStorage();

  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = () => {
      const db = req.result;
      const stores: StoreKey[] = [
        'userProfile',
        'bodyMeasurements',
        'weightHistory',
        'workoutSchedules',
        'customWorkouts',
        'exerciseRecords',
        'machineLogs',
        'completedWorkouts',
        'chinUpProgress',
        'pushUpProgress',
        'plankRecords',
        'cardioRecords',
        'nutritionLogs',
        'dailySteps',
        'fitnessTests',
        'sleepRecoveryLogs',
        'fitnessGoals',
        'milestones',
        'progressPhotos',
        'appSettings',
      ];

      for (const store of stores) {
        if (!db.objectStoreNames.contains(store)) {
          db.createObjectStore(store, { keyPath: 'id' });
        }
      }
    };

    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      resolve(db);
    };

    req.onerror = () => {
      dbPromise = null;
      reject(req.error || new Error('Failed to open IndexedDB'));
    };
  });

  return dbPromise;
}

export async function getAllFromStore<T>(storeName: StoreKey): Promise<T[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result as T[]) || []);
    req.onerror = () => reject(req.error);
  });
}

export async function getById<T>(storeName: StoreKey, id: string): Promise<T | undefined> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.get(id);
    req.onsuccess = () => resolve(req.result as T | undefined);
    req.onerror = () => reject(req.error);
  });
}

export async function putItem<T extends { id: string }>(
  storeName: StoreKey,
  item: T
): Promise<T> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    store.put(item);
    tx.oncomplete = () => resolve(item);
    tx.onerror = () => reject(tx.error);
  });
}

export async function putMany<T extends { id: string }>(
  storeName: StoreKey,
  items: T[]
): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    for (const item of items) {
      store.put(item);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteItem(storeName: StoreKey, id: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    store.delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export const DEFAULT_MILESTONES: MilestoneRecord[] = [
  {
    id: 'ms-first-workout',
    title: 'First Workout Complete',
    description: 'Complete and log your first workout session.',
    unlocked: false,
    category: 'Consistency',
  },
  {
    id: 'ms-streak-3',
    title: '3-Day Momentum',
    description: 'Build an active 3-day workout streak.',
    unlocked: false,
    category: 'Consistency',
  },
  {
    id: 'ms-streak-7',
    title: '7-Day Workout Streak',
    description: 'Complete workouts across 7 consecutive training days.',
    unlocked: false,
    category: 'Consistency',
  },
  {
    id: 'ms-streak-30',
    title: '30-Day Iron Streak',
    description: 'Maintain a 30-day consecutive workout streak.',
    unlocked: false,
    category: 'Consistency',
  },
  {
    id: 'ms-pushup-standard',
    title: 'First 10 Push-Ups',
    description: 'Complete 10+ standard push-ups with good form.',
    unlocked: false,
    category: 'Calisthenics',
  },
  {
    id: 'ms-pullup-first',
    title: 'First Pull-Up',
    description: 'Complete a strict full-range overhand pull-up.',
    unlocked: false,
    category: 'Calisthenics',
  },
  {
    id: 'ms-chinup-full',
    title: 'First Full Chin-Up',
    description: 'Complete a strict full-range underhand chin-up.',
    unlocked: false,
    category: 'Calisthenics',
  },
  {
    id: 'ms-plank-60',
    title: '1-Minute Plank Hold',
    description: 'Hold a clean plank for at least 60 seconds.',
    unlocked: false,
    category: 'Calisthenics',
  },
  {
    id: 'ms-plank-120',
    title: '2-Minute Plank Mastery',
    description: 'Hold a strict plank for at least 120 seconds.',
    unlocked: false,
    category: 'Calisthenics',
  },
  {
    id: 'ms-strength-pr',
    title: 'Personal Strength PR',
    description: 'Set a new personal record in weight or repetitions.',
    unlocked: false,
    category: 'Strength',
  },
  {
    id: 'ms-weight-loss-2kg',
    title: '2 kg Weight Milestone',
    description: 'Log a steady 2 kg reduction from your starting baseline.',
    unlocked: false,
    category: 'Measurements',
  },
  {
    id: 'ms-cardio-5',
    title: 'Cardio Engine',
    description: 'Log 5 cardio or brisk walking sessions.',
    unlocked: false,
    category: 'Cardio',
  },
  {
    id: 'ms-measure-log',
    title: 'Baseline Tracked',
    description: 'Record your weight and body measurements.',
    unlocked: false,
    category: 'Measurements',
  },
];

export const DEFAULT_REMINDERS: AppSettings['reminders'] = [
  {
    id: 'workouts',
    label: 'Daily Workout Reminder',
    enabled: true,
    time: '07:30',
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  },
  {
    id: 'walking',
    label: 'Walking & Steps Check',
    enabled: false,
    time: '12:30',
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  },
  {
    id: 'meals',
    label: 'Meal & Protein Log Reminder',
    enabled: false,
    time: '13:00',
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  },
  {
    id: 'water',
    label: 'Water Intake Reminder',
    enabled: true,
    time: '10:00',
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  },
  {
    id: 'weigh_in',
    label: 'Weekly Weigh-In Reminder',
    enabled: true,
    time: '07:45',
    days: ['Sunday'],
  },
  {
    id: 'stretching',
    label: 'Evening Stretching',
    enabled: false,
    time: '19:30',
    days: ['Monday', 'Wednesday', 'Friday'],
  },
  {
    id: 'sleep',
    label: 'Sleep Wind-Down',
    enabled: false,
    time: '22:00',
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Sunday'],
  },
  {
    id: 'recovery',
    label: 'Recovery & Mobility Check',
    enabled: false,
    time: '18:00',
    days: ['Wednesday', 'Sunday'],
  },
  {
    id: 'assessments',
    label: 'Weekly Fitness Assessment',
    enabled: true,
    time: '08:00',
    days: ['Sunday'],
  },
];

export const DEFAULT_SETTINGS: AppSettings = {
  id: 'primary',
  theme: 'light',
  weightUnit: 'kg',
  heightUnit: 'cm',
  bodyMeasurementUnit: 'cm',
  distanceUnit: 'km',
  energyUnit: 'kcal',
  activeProgramId: 'prog-7day-split',
  notificationsEnabled: false,
  vibrationEnabled: true,
  dailyStepGoal: 8000,
  dailyBurnTargetKcal: 350,
  reminders: DEFAULT_REMINDERS,
};

export interface HydratedDatabaseState {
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
}

export async function initializeAndLoadAllData(): Promise<HydratedDatabaseState> {
  await openDatabase();

  let [
    profiles,
    settingsList,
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
  ] = await Promise.all([
    getAllFromStore<UserProfile>('userProfile'),
    getAllFromStore<AppSettings>('appSettings'),
    getAllFromStore<WorkoutDaySchedule>('workoutSchedules'),
    getAllFromStore<SavedCustomWorkout>('customWorkouts'),
    getAllFromStore<CompletedWorkout>('completedWorkouts'),
    getAllFromStore<ExerciseRecord>('exerciseRecords'),
    getAllFromStore<MachineWorkoutRecord>('machineLogs'),
    getAllFromStore<WeightEntry>('weightHistory'),
    getAllFromStore<BodyMeasurement>('bodyMeasurements'),
    getAllFromStore<ChinUpSession>('chinUpProgress'),
    getAllFromStore<PushUpSession>('pushUpProgress'),
    getAllFromStore<PlankSession>('plankRecords'),
    getAllFromStore<CardioSession>('cardioRecords'),
    getAllFromStore<FoodLogEntry>('nutritionLogs'),
    getAllFromStore<DailyStepRecord>('dailySteps'),
    getAllFromStore<FitnessTestRecord>('fitnessTests'),
    getAllFromStore<SleepRecoveryLog>('sleepRecoveryLogs'),
    getAllFromStore<FitnessGoalRecord>('fitnessGoals'),
    getAllFromStore<MilestoneRecord>('milestones'),
    getAllFromStore<ProgressPhotoRecord>('progressPhotos'),
  ]);

  let settings = settingsList.find((s) => s.id === 'primary');
  if (!settings) {
    const savedTheme =
      (typeof localStorage !== 'undefined' &&
        (localStorage.getItem('fitplanner_theme') as 'light' | 'dark' | null)) ||
      'light';
    settings = { ...DEFAULT_SETTINGS, theme: savedTheme };
    await putItem('appSettings', settings);
  } else {
    const existingReminderIds = new Set(settings.reminders?.map((r) => r.id) || []);
    const missingReminders = DEFAULT_REMINDERS.filter((r) => !existingReminderIds.has(r.id));
    settings = {
      ...DEFAULT_SETTINGS,
      ...settings,
      reminders: [...(settings.reminders || []), ...missingReminders],
    };
  }

  if (schedules.length === 0) {
    const starter = WORKOUT_PROGRAMS[0];
    schedules = buildInitialScheduleFromProgram(starter);
    await putMany('workoutSchedules', schedules);
  }

  if (milestones.length === 0) {
    milestones = DEFAULT_MILESTONES;
    await putMany('milestones', milestones);
  } else {
    const existingIds = new Set(milestones.map((m) => m.id));
    const missing = DEFAULT_MILESTONES.filter((m) => !existingIds.has(m.id));
    if (missing.length > 0) {
      milestones = [...milestones, ...missing];
      await putMany('milestones', missing);
    }
  }

  return {
    profile: profiles.find((p) => p.id === 'primary') ?? null,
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
  };
}

export async function createFullBackup(): Promise<BackupPayload> {
  const [
    userProfile,
    bodyMeasurements,
    weightHistory,
    workoutSchedules,
    customWorkouts,
    exerciseRecords,
    machineLogs,
    completedWorkouts,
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
    appSettings,
  ] = await Promise.all([
    getAllFromStore<UserProfile>('userProfile'),
    getAllFromStore<BodyMeasurement>('bodyMeasurements'),
    getAllFromStore<WeightEntry>('weightHistory'),
    getAllFromStore<WorkoutDaySchedule>('workoutSchedules'),
    getAllFromStore<SavedCustomWorkout>('customWorkouts'),
    getAllFromStore<ExerciseRecord>('exerciseRecords'),
    getAllFromStore<MachineWorkoutRecord>('machineLogs'),
    getAllFromStore<CompletedWorkout>('completedWorkouts'),
    getAllFromStore<ChinUpSession>('chinUpProgress'),
    getAllFromStore<PushUpSession>('pushUpProgress'),
    getAllFromStore<PlankSession>('plankRecords'),
    getAllFromStore<CardioSession>('cardioRecords'),
    getAllFromStore<FoodLogEntry>('nutritionLogs'),
    getAllFromStore<DailyStepRecord>('dailySteps'),
    getAllFromStore<FitnessTestRecord>('fitnessTests'),
    getAllFromStore<SleepRecoveryLog>('sleepRecoveryLogs'),
    getAllFromStore<FitnessGoalRecord>('fitnessGoals'),
    getAllFromStore<MilestoneRecord>('milestones'),
    getAllFromStore<ProgressPhotoRecord>('progressPhotos'),
    getAllFromStore<AppSettings>('appSettings'),
  ]);

  return {
    version: 4,
    appName: 'FitPlanner AI',
    createdAt: new Date().toISOString(),
    data: {
      userProfile,
      bodyMeasurements,
      weightHistory,
      workoutSchedules,
      customWorkouts,
      exerciseRecords,
      machineLogs,
      completedWorkouts,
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
      appSettings,
    },
  };
}

export interface RestoreResult {
  importedCount: number;
  skippedDuplicates: number;
  restoredProfile: boolean;
}

export function validateBackupPayload(raw: unknown): raw is BackupPayload {
  if (!raw || typeof raw !== 'object') return false;
  const candidate = raw as Partial<BackupPayload>;
  if (candidate.appName !== 'FitPlanner AI') return false;
  if (typeof candidate.version !== 'number') return false;
  if (!candidate.data || typeof candidate.data !== 'object') return false;
  return true;
}

export async function restoreFromBackup(
  payload: BackupPayload,
  options: { restoreProfile?: boolean } = { restoreProfile: true }
): Promise<RestoreResult> {
  let importedCount = 0;
  let skippedDuplicates = 0;
  let restoredProfile = false;

  async function mergeArray<T extends { id: string }>(
    store: StoreKey,
    incoming?: T[],
    dedupeSignature?: (item: T) => string
  ) {
    if (!Array.isArray(incoming) || incoming.length === 0) return;
    const existing = await getAllFromStore<T>(store);
    const existingIds = new Set(existing.map((e) => e.id));
    const existingSigs = dedupeSignature
      ? new Set(existing.map(dedupeSignature))
      : null;

    const toInsert: T[] = [];
    for (const item of incoming) {
      if (!item || typeof item.id !== 'string') continue;
      const sig = dedupeSignature ? dedupeSignature(item) : null;
      if (existingIds.has(item.id) || (sig && existingSigs?.has(sig))) {
        skippedDuplicates++;
        continue;
      }
      existingIds.add(item.id);
      if (sig && existingSigs) existingSigs.add(sig);
      toInsert.push(item);
    }

    if (toInsert.length > 0) {
      await putMany(store, toInsert);
      importedCount += toInsert.length;
    }
  }

  if (options.restoreProfile && Array.isArray(payload.data.userProfile) && payload.data.userProfile[0]) {
    await putItem('userProfile', payload.data.userProfile[0]);
    restoredProfile = true;
    importedCount++;
  }

  if (Array.isArray(payload.data.appSettings) && payload.data.appSettings[0]) {
    await putItem('appSettings', payload.data.appSettings[0]);
  }

  if (Array.isArray(payload.data.workoutSchedules) && payload.data.workoutSchedules.length > 0) {
    await putMany('workoutSchedules', payload.data.workoutSchedules);
    importedCount += payload.data.workoutSchedules.length;
  }

  await mergeArray('customWorkouts', payload.data.customWorkouts);
  await mergeArray('bodyMeasurements', payload.data.bodyMeasurements, (m) => `${m.date}-${m.weightKg}`);
  await mergeArray('weightHistory', payload.data.weightHistory, (w) => `${w.date}-${w.weightKg}`);
  await mergeArray('exerciseRecords', payload.data.exerciseRecords, (r) => `${r.date}-${r.exerciseId}-${r.setsCompleted}`);
  await mergeArray('machineLogs', payload.data.machineLogs, (m) => `${m.date}-${m.machineId}-${m.weightKg}-${m.sets}`);
  await mergeArray('completedWorkouts', payload.data.completedWorkouts, (w) => `${w.date}-${w.title}-${w.durationSeconds}`);
  await mergeArray('chinUpProgress', payload.data.chinUpProgress, (c) => `${c.date}-${c.stageIndex}-${c.totalRepsOrSeconds}`);
  await mergeArray('pushUpProgress', payload.data.pushUpProgress, (p) => `${p.date}-${p.stageIndex}-${p.totalReps}`);
  await mergeArray('plankRecords', payload.data.plankRecords, (p) => `${p.date}-${p.heldSeconds}`);
  await mergeArray('cardioRecords', payload.data.cardioRecords, (c) => `${c.date}-${c.activity}-${c.durationMinutes}`);
  await mergeArray('nutritionLogs', payload.data.nutritionLogs, (n) => `${n.date}-${n.mealType}-${n.name}-${n.calories}`);
  await mergeArray('dailySteps', payload.data.dailySteps);
  await mergeArray('fitnessTests', payload.data.fitnessTests, (t) => `${t.date}-${t.testType}-${t.score}`);
  await mergeArray('sleepRecoveryLogs', payload.data.sleepRecoveryLogs);
  await mergeArray('fitnessGoals', payload.data.fitnessGoals);
  await mergeArray('milestones', payload.data.milestones);
  await mergeArray('progressPhotos', payload.data.progressPhotos, (p) => `${p.date}-${p.label}`);

  return { importedCount, skippedDuplicates, restoredProfile };
}

export function getTodayDayOfWeek(): DayOfWeek {
  const map: DayOfWeek[] = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];
  return map[new Date().getDay()];
}

export async function cacheStaticAssetsInCacheAPI(): Promise<void> {
  if (typeof caches === 'undefined') return;
  try {
    const cache = await caches.open('fitplanner-assets-v1');
    const urls = [
      '/icon.svg',
      '/pwa-192x192.png',
      '/pwa-512x512.png',
      '/src/assets/images/hero_athletic_training_1796400097708.jpg',
      '/src/assets/images/program_calisthenics_1796400096666.jpg',
      '/src/assets/images/program_strength_1796400097797.jpg',
      '/src/assets/images/program_cardio_1796400097705.jpg',
      '/src/assets/images/program_mobility_1796400098260.jpg',
    ];
    await Promise.allSettled(urls.map((u) => cache.add(u)));
  } catch {
    // Cache API unavailable or offline
  }
}
