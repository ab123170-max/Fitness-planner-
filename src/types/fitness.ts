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

export type MajorMuscleCategory =
  | 'Chest'
  | 'Back'
  | 'Shoulders'
  | 'Arms'
  | 'Legs'
  | 'Core & Abs'
  | 'Neck'
  | 'Cardio & Conditioning'
  | 'Mobility & Flexibility';

export type MuscleId =
  | 'upper_chest'
  | 'mid_chest'
  | 'lower_chest'
  | 'inner_chest'
  | 'lats'
  | 'upper_back'
  | 'mid_back'
  | 'lower_back'
  | 'spinal_erectors'
  | 'front_delts'
  | 'side_delts'
  | 'rear_delts'
  | 'rotator_cuff'
  | 'trapezius'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'quadriceps'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'adductors'
  | 'abductors'
  | 'upper_abs'
  | 'lower_abs'
  | 'obliques'
  | 'deep_core'
  | 'neck_flexors'
  | 'neck_extensors'
  | 'neck_lateral'
  | 'neck_stability'
  | 'cardio_system'
  | 'full_body_mobility';

export type EquipmentFilterTag =
  | 'Bodyweight'
  | 'Dumbbells'
  | 'Barbell'
  | 'Cable'
  | 'Machine'
  | 'Pull-Up Bar'
  | 'Resistance Band'
  | 'Mat'
  | 'Cardio Machine';

export type EnvironmentTag = 'Home' | 'Gym' | 'No-Equipment';

export type GoalFilterTag =
  | 'Strength'
  | 'Muscle Building'
  | 'Fat Loss'
  | 'Endurance'
  | 'Mobility';

export type ExerciseDiagramType =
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
  | 'fly'
  | 'row'
  | 'shoulder_press'
  | 'shrug'
  | 'curl'
  | 'tricep_ext'
  | 'forearm'
  | 'deadlift'
  | 'hip_thrust'
  | 'calf'
  | 'core_twist'
  | 'neck'
  | 'walking'
  | 'running'
  | 'cycling'
  | 'jump_rope'
  | 'mountain_climber'
  | 'rowing'
  | 'boxing'
  | 'swim'
  | 'stair'
  | 'stretch_full'
  | 'stretch_hip'
  | 'stretch_shoulder'
  | 'stretch_back'
  | 'stretch_chest'
  | 'stretch_hamstring'
  | 'stretch_quad'
  | 'stretch_ankle';

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  majorGroup: MajorMuscleCategory;
  subGroup: string;
  diagramType: ExerciseDiagramType;
  primaryMuscle: string;
  targetMuscles: string[];
  secondaryMuscles: string[];
  muscleIds: MuscleId[];
  secondaryMuscleIds?: MuscleId[];
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  equipment: string;
  equipmentTags: EquipmentFilterTag[];
  environmentTags: EnvironmentTag[];
  goalTags: GoalFilterTag[];
  startingPosition: string;
  instructions: string[];
  breathingTechnique: string;
  defaultSets: number;
  defaultReps: string;
  defaultRestSeconds: number;
  commonMistakes: string[];
  safetyInstructions: string[];
  easierVariation: string;
  easierExerciseId?: string;
  harderVariation: string;
  harderExerciseId?: string;
  caloriesPerMinute: number;
  metValue?: number;
  isCompound?: boolean;
}

export interface ScheduledExercise {
  instanceId: string;
  exerciseId: string;
  sets: number;
  reps: string;
  restSeconds: number;
  phase?: 'warmup' | 'main' | 'cooldown';
}

export type ProgramCategoryId =
  | 'fat_loss'
  | 'muscle_building'
  | 'calisthenics'
  | 'strength_powerlifting'
  | 'core_abs'
  | 'flexibility_mobility'
  | 'cardio_endurance'
  | 'functional_fitness'
  | 'individual_muscle';

export interface WorkoutDaySchedule {
  id: DayOfWeek;
  dayOfWeek: DayOfWeek;
  title: string;
  category?: ProgramCategoryId;
  categoryLabel?: string;
  muscleGroups: string[];
  durationMinutes: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  isRecoveryDay: boolean;
  warmupExercises?: ScheduledExercise[];
  exercises: ScheduledExercise[];
  cooldownExercises?: ScheduledExercise[];
  updatedAt: string;
}

export interface SavedCustomWorkout {
  id: string;
  title: string;
  muscleGroups: string[];
  targetMuscles: MuscleId[];
  durationMinutes: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  exercises: ScheduledExercise[];
  createdAt: string;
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
  bodyFatPercent?: number;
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
  distanceKm?: number;
  restSeconds?: number;
  goodForm?: boolean;
  rpe?: number;
  status?: 'completed' | 'skipped';
  activeDurationSeconds?: number;
  estimatedCalories?: number;
  modality?: 'strength' | 'cardio' | 'calisthenics' | 'mobility';
}

export interface CompletedExerciseLog {
  exerciseId: string;
  exerciseName: string;
  targetSets: number;
  completedSets: number;
  reps: string;
  weightKg?: number;
  durationSeconds?: number;
  activeDurationSeconds?: number;
  estimatedCalories?: number;
  modality?: 'strength' | 'cardio' | 'calisthenics' | 'mobility';
  distanceKm?: number;
  restSeconds?: number;
  goodForm?: boolean;
  rpe?: number;
  skipped: boolean;
}

export interface CompletedWorkout {
  id: string;
  date: string;
  dayOfWeek: DayOfWeek;
  title: string;
  category?: ProgramCategoryId | string;
  durationSeconds: number;
  activeDurationSeconds?: number;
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

export type PlankVariationId =
  | 'forearm_plank'
  | 'high_plank'
  | 'side_plank_left'
  | 'side_plank_right'
  | 'reverse_plank'
  | 'shoulder_tap_plank'
  | 'plank_up_down'
  | 'knee_plank';

export interface PlankSession {
  id: string;
  date: string;
  variationId?: PlankVariationId;
  variationName?: string;
  mode?: 'static' | 'dynamic';
  targetSeconds: number;
  heldSeconds: number;
  completedTarget: boolean;
  goodForm: boolean;
  completedReps?: number;
  targetReps?: number;
  postureAccuracyPct?: number | null;
  caloriesBurned?: number;
  trackingSource?: 'camera' | 'manual';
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

export type MealType = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';

export interface FoodLogEntry {
  id: string;
  date: string;
  dateKey: string;
  mealType: MealType;
  name: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  serving: string;
}

export interface NutritionTargets {
  dailyCalories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface DailyStepRecord {
  id: string; // dateKey YYYY-MM-DD
  dateKey: string;
  sensorSteps: number;
  manualSteps: number;
  totalSteps: number;
  goalSteps: number;
  distanceKm: number;
  activeMinutes: number;
  estimatedCalories: number;
  updatedAt: string;
}

export type FitnessTestType =
  | 'pushups'
  | 'pullups'
  | 'chinups'
  | 'plank'
  | 'squats'
  | 'endurance_walk_run';

export interface FitnessTestRecord {
  id: string;
  date: string;
  testType: FitnessTestType;
  score: number;
  unit: 'reps' | 'seconds' | 'meters' | 'minutes';
  distanceKm?: number;
  durationSeconds?: number;
  goodForm: boolean;
  notes?: string;
}

export interface SleepRecoveryLog {
  id: string; // dateKey YYYY-MM-DD
  dateKey: string;
  date: string;
  sleepHours: number;
  sleepQuality: 1 | 2 | 3 | 4 | 5;
  readinessScore: 1 | 2 | 3 | 4 | 5;
  isRecoveryDay: boolean;
  sorenessLevel: 'Low' | 'Moderate' | 'High';
  notes?: string;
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

export type ReminderId =
  | 'workouts'
  | 'walking'
  | 'water'
  | 'meals'
  | 'weigh_in'
  | 'stretching'
  | 'sleep'
  | 'recovery'
  | 'assessments';

export interface ReminderItem {
  id: ReminderId;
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
  availableMachineIds?: string[];
  notificationsEnabled: boolean;
  vibrationEnabled?: boolean;
  dailyStepGoal?: number;
  dailyBurnTargetKcal?: number;
  nutritionTargets?: NutritionTargets;
  reminders: ReminderItem[];
  lastBackupAt?: string;
}

export type MachineCategory =
  | 'Chest Machines'
  | 'Back Machines'
  | 'Shoulder Machines'
  | 'Biceps Machines'
  | 'Triceps Machines'
  | 'Quadriceps Machines'
  | 'Hamstring Machines'
  | 'Glute Machines'
  | 'Calf Machines'
  | 'Inner & Outer Thigh Machines'
  | 'Abs & Core Machines'
  | 'Forearm & Grip Machines';

export type MachineDiagramVariant =
  | 'chest_press_mach'
  | 'pec_deck'
  | 'cable_crossover'
  | 'smith_bench'
  | 'lat_pulldown'
  | 'cable_row'
  | 'assisted_pullup'
  | 'back_ext_mach'
  | 'shoulder_press_mach'
  | 'lateral_raise_mach'
  | 'cable_pulley'
  | 'bicep_curl_mach'
  | 'preacher_mach'
  | 'triceps_mach'
  | 'leg_press'
  | 'hack_squat'
  | 'smith_squat'
  | 'leg_ext_mach'
  | 'leg_curl_mach'
  | 'hip_thrust_mach'
  | 'glute_kickback_mach'
  | 'abduction_mach'
  | 'calf_mach'
  | 'ab_crunch_mach'
  | 'rotary_torso_mach'
  | 'captains_chair'
  | 'roman_chair'
  | 'grip_trainer';

export interface MachineSetupGuide {
  seatHeight: string;
  backrestPosition: string;
  handlePosition: string;
  footPlacement: string;
  safetyLocks: string;
  weightStackSelection: string;
  rangeOfMotionAdjustment: string;
}

export interface GymMachineItem {
  machineId: string;
  exerciseId: string;
  machineName: string;
  machineCategory: MachineCategory;
  targetMuscle: string;
  secondaryMuscles: string[];
  muscleIds: MuscleId[];
  secondaryMuscleIds?: MuscleId[];
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  diagramVariant: MachineDiagramVariant;
  adjustmentInstructions: string;
  seatAndPadPositioning: string;
  startingPosition: string;
  stepByStepInstructions: string[];
  movementRange: string;
  breathingTechnique: string;
  recommendedSets: number;
  recommendedReps: string;
  restSeconds: number;
  beginnerWeightKg: string;
  beginnerWeightLbs: string;
  beginnerWeightNote: string;
  commonMistakes: string[];
  safetyPrecautions: string[];
  alternativeExerciseIds: string[];
  setupGuide: MachineSetupGuide;
}

export interface MachineWorkoutRecord {
  id: string;
  machineId: string;
  exerciseId: string;
  machineName: string;
  date: string;
  weightKg: number;
  sets: number;
  reps: string;
  restSeconds: number;
  isPersonalBest: boolean;
  completed: boolean;
  notes?: string;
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
    customWorkouts?: SavedCustomWorkout[];
    exerciseRecords: ExerciseRecord[];
    machineLogs?: MachineWorkoutRecord[];
    completedWorkouts: CompletedWorkout[];
    chinUpProgress: ChinUpSession[];
    pushUpProgress: PushUpSession[];
    plankRecords: PlankSession[];
    cardioRecords: CardioSession[];
    nutritionLogs?: FoodLogEntry[];
    dailySteps?: DailyStepRecord[];
    fitnessTests?: FitnessTestRecord[];
    sleepRecoveryLogs?: SleepRecoveryLog[];
    fitnessGoals: FitnessGoalRecord[];
    milestones: MilestoneRecord[];
    progressPhotos: ProgressPhotoRecord[];
    appSettings: AppSettings[];
  };
}

export type MainTab = 'home' | 'workouts' | 'progress' | 'coach' | 'profile';

export type MachineHubSection =
  | 'library'
  | 'generator'
  | 'tracker'
  | 'equipment'
  | 'comparison';

export type AppScreen =
  | { type: 'splash' }
  | { type: 'onboarding' }
  | { type: 'profile_setup' }
  | { type: 'tab'; tab: MainTab }
  | { type: 'daily_workout'; dayOfWeek?: DayOfWeek }
  | { type: 'workout_programs' }
  | { type: 'workout_detail'; dayOfWeek: DayOfWeek }
  | {
      type: 'exercise_library';
      selectForDay?: DayOfWeek;
      replaceInstanceId?: string;
      initialGroup?: MajorMuscleCategory;
    }
  | { type: 'exercise_detail'; exerciseId: string; fromScreen?: AppScreen }
  | { type: 'machine_hub'; initialSection?: MachineHubSection; initialCategory?: MachineCategory }
  | { type: 'machine_detail'; machineId: string; fromScreen?: AppScreen }
  | {
      type: 'smart_builder';
      dayOfWeek?: DayOfWeek;
      editCustomId?: string;
      initialMuscles?: MuscleId[];
    }
  | { type: 'plan_generator' }
  | { type: 'muscle_coverage'; initialMuscleId?: MuscleId }
  | { type: 'active_workout'; dayOfWeek: DayOfWeek }
  | { type: 'rest_timer'; seconds: number; returnTo: AppScreen }
  | { type: 'chinup_trainer' }
  | { type: 'pushup_trainer' }
  | { type: 'plank_trainer' }
  | { type: 'cardio_tracker' }
  | { type: 'pedometer' }
  | { type: 'nutrition_tracker' }
  | { type: 'fitness_tests' }
  | { type: 'recovery_tracker' }
  | { type: 'weight_tracker' }
  | { type: 'measurements_tracker' }
  | { type: 'progress_photos' }
  | { type: 'milestones' }
  | { type: 'ai_generator' }
  | { type: 'reminders' }
  | { type: 'settings_backup' }
  | { type: 'unit_converter' }
  | { type: 'calorie_analytics' }
  | { type: 'exercise_progress'; initialExerciseId?: string }
  | { type: 'workout_history' }
  | {
      type: 'live_training';
      exerciseId: string;
      targetSets?: number;
      targetReps?: string;
      restSeconds?: number;
      fromScreen?: AppScreen;
    };
