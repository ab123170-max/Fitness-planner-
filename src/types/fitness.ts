export type ThemeMode = 'light' | 'dark';

export type FitnessGoalType =
  | 'lose_fat'
  | 'build_muscle'
  | 'improve_strength'
  | 'master_calisthenics'
  | 'cardio_endurance'
  | 'increase_flexibility';

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

export type DayOfWeek =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday';

export type ExerciseCategory = 'Calisthenics' | 'Strength' | 'Cardio' | 'Flexibility';

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  subGroup: string;
  diagramType:
    | 'pushup'
    | 'pullup'
    | 'chinup'
    | 'dip'
    | 'squat'
    | 'lunge'
    | 'plank'
    | 'leg_raise'
    | 'burpee'
    | 'chest_press'
    | 'row'
    | 'shoulder_press'
    | 'curl'
    | 'tricep_ext'
    | 'deadlift'
    | 'core_twist'
    | 'walking'
    | 'running'
    | 'cycling'
    | 'jump_rope'
    | 'mountain_climber'
    | 'stretch_full'
    | 'stretch_hip'
    | 'stretch_shoulder'
    | 'stretch_back';
  instructions: string[];
  targetMuscles: string[];
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  equipment: string;
  defaultSets: number;
  defaultReps: string;
  defaultRestSeconds: number;
  commonMistakes: string[];
  safetyInstructions: string[];
  caloriesPerMinute: number;
}

export interface ScheduledExercise {
  instanceId: string;
  exerciseId: string;
  sets: number;
  reps: string;
  restSeconds: number;
}

export interface WorkoutDaySchedule {
  id: DayOfWeek;
  dayOfWeek: DayOfWeek;
  title: string;
  muscleGroups: string[];
  durationMinutes: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  isRecoveryDay: boolean;
  exercises: ScheduledExercise[];
  updatedAt: string;
}

export interface WorkoutProgram {
  id: string;
  name: string;
  goalLabel: string;
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  daysPerWeek: number;
  imageUrl: string;
  days: Omit<WorkoutDaySchedule, 'id' | 'updatedAt'>[];
}

export interface UserProfile {
  id: 'primary';
  name: string;
  age: number;
  gender?: string;
  heightCm: number;
  weightKg: number;
  experience: ExperienceLevel;
  primaryGoal: FitnessGoalType;
  equipment: string[];
  workoutDays: DayOfWeek[];
  dailyMinutesAvailable: number;
  onboardingCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BodyMeasurement {
  id: string;
  date: string;
  weightKg: number;
  heightCm: number;
  waistCm?: number;
  chestCm?: number;
  armsCm?: number;
  thighsCm?: number;
  notes?: string;
}

export interface WeightEntry {
  id: string;
  date: string;
  weightKg: number;
}

export interface ExerciseRecord {
  id: string;
  exerciseId: string;
  exerciseName: string;
  date: string;
  setsCompleted: number;
  repsCompleted: string;
  weightKg?: number;
  durationSeconds?: number;
}

export interface CompletedExerciseLog {
  exerciseId: string;
  exerciseName: string;
  targetSets: number;
  completedSets: number;
  reps: string;
  skipped: boolean;
}

export interface CompletedWorkout {
  id: string;
  date: string;
  dayOfWeek: DayOfWeek;
  title: string;
  durationSeconds: number;
  caloriesBurned: number;
  completionPercentage: number;
  exercises: CompletedExerciseLog[];
}

export interface ChinUpSession {
  id: string;
  date: string;
  stageIndex: number;
  stageName: string;
  maxRepsOrSeconds: number;
  totalRepsOrSeconds: number;
  sets: number;
  goodForm: boolean;
}

export interface PushUpSession {
  id: string;
  date: string;
  stageIndex: number;
  stageName: string;
  repsPerSet: number;
  sets: number;
  totalReps: number;
  goodForm: boolean;
}

export interface PlankSession {
  id: string;
  date: string;
  targetSeconds: number;
  heldSeconds: number;
  completedTarget: boolean;
  goodForm: boolean;
}

export interface CardioSession {
  id: string;
  date: string;
  activity: 'Walking' | 'Running' | 'Cycling' | 'Jump Rope' | 'Mountain Climbers';
  durationMinutes: number;
  distanceKm?: number;
  caloriesBurned: number;
  avgPaceOrEffort: string;
}

export interface FitnessGoalRecord {
  id: string;
  title: string;
  targetMetric: string;
  currentValue: string;
  targetValue: string;
  completed: boolean;
  createdAt: string;
}

export interface MilestoneRecord {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  unlockedAt?: string;
  category: 'Consistency' | 'Calisthenics' | 'Strength' | 'Cardio' | 'Measurements';
}

export interface ProgressPhotoRecord {
  id: string;
  date: string;
  label: 'Front' | 'Side' | 'Back' | 'Check-in';
  dataUrl: string;
  weightKg?: number;
  notes?: string;
}

export interface ReminderItem {
  id: 'workouts' | 'walking' | 'water' | 'stretching' | 'sleep' | 'recovery' | 'assessments';
  label: string;
  enabled: boolean;
  time: string;
  days: DayOfWeek[];
}

export type WeightUnit = 'kg' | 'lbs' | 'st';
export type HeightUnit = 'cm' | 'ft_in' | 'in' | 'm';
export type BodyMeasurementUnit = 'cm' | 'in';
export type DistanceUnit = 'km' | 'mi' | 'm';
export type EnergyUnit = 'kcal' | 'kJ';

export interface AppSettings {
  id: 'primary';
  theme: ThemeMode;
  weightUnit: WeightUnit;
  heightUnit: HeightUnit;
  bodyMeasurementUnit: BodyMeasurementUnit;
  distanceUnit: DistanceUnit;
  energyUnit: EnergyUnit;
  activeProgramId: string | null;
  notificationsEnabled: boolean;
  reminders: ReminderItem[];
  lastBackupAt?: string;
}

export interface BackupPayload {
  version: number;
  appName: 'FitPlanner AI';
  createdAt: string;
  data: {
    userProfile: UserProfile[];
    bodyMeasurements: BodyMeasurement[];
    weightHistory: WeightEntry[];
    workoutSchedules: WorkoutDaySchedule[];
    exerciseRecords: ExerciseRecord[];
    completedWorkouts: CompletedWorkout[];
    chinUpProgress: ChinUpSession[];
    pushUpProgress: PushUpSession[];
    plankRecords: PlankSession[];
    cardioRecords: CardioSession[];
    fitnessGoals: FitnessGoalRecord[];
    milestones: MilestoneRecord[];
    progressPhotos: ProgressPhotoRecord[];
    appSettings: AppSettings[];
  };
}

export type MainTab = 'home' | 'workouts' | 'progress' | 'coach' | 'profile';

export type AppScreen =
  | { type: 'splash' }
  | { type: 'onboarding' }
  | { type: 'profile_setup' }
  | { type: 'tab'; tab: MainTab }
  | { type: 'workout_programs' }
  | { type: 'workout_detail'; dayOfWeek: DayOfWeek }
  | { type: 'exercise_library'; selectForDay?: DayOfWeek; replaceInstanceId?: string }
  | { type: 'exercise_detail'; exerciseId: string; fromScreen?: AppScreen }
  | { type: 'active_workout'; dayOfWeek: DayOfWeek }
  | { type: 'rest_timer'; seconds: number; returnTo: AppScreen }
  | { type: 'chinup_trainer' }
  | { type: 'pushup_trainer' }
  | { type: 'plank_trainer' }
  | { type: 'cardio_tracker' }
  | { type: 'weight_tracker' }
  | { type: 'measurements_tracker' }
  | { type: 'progress_photos' }
  | { type: 'milestones' }
  | { type: 'ai_generator' }
  | { type: 'reminders' }
  | { type: 'settings_backup' }
  | { type: 'unit_converter' };
