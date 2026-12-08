import {
  DayOfWeek,
  ProgramCategoryId,
  ScheduledExercise,
  WorkoutDaySchedule,
  WorkoutProgram,
} from '../types/fitness';

export interface CategoryProgramTemplate extends WorkoutProgram {
  categoryId: ProgramCategoryId;
  categoryTitle: string;
  focusTags: string[];
}

export interface WorkoutCategoryMeta {
  id: ProgramCategoryId;
  code: string;
  title: string;
  subtitle: string;
  subcategories: string[];
  accentHex: string;
}

export const WORKOUT_CATEGORIES: WorkoutCategoryMeta[] = [
  {
    id: 'fat_loss',
    code: 'A',
    title: 'Fat Loss',
    subtitle: 'Full-body circuits, HIIT, treadmill, cycling, jump rope & metabolic strength',
    subcategories: [
      'Full-body fat-burning',
      'HIIT',
      'Low-impact cardio',
      'Walking & running',
      'Treadmill workouts',
      'Cycling',
      'Jump rope',
      'Fat-loss strength',
    ],
    accentHex: '#F97316',
  },
  {
    id: 'muscle_building',
    code: 'B',
    title: 'Muscle Building',
    subtitle: 'Hypertrophy, progressive overload, PPL, Upper/Lower, DB/BB & Gym Machines',
    subcategories: [
      'Muscle hypertrophy',
      'Progressive overload',
      'Push / Pull / Legs',
      'Upper / Lower split',
      'Full-body training',
      'Dumbbell & Barbell',
      'Gym machine training',
    ],
    accentHex: '#1769FF',
  },
  {
    id: 'calisthenics',
    code: 'C',
    title: 'Calisthenics',
    subtitle: 'Push-up & pull-up progressions, dips, planks, handstands, muscle-ups, front lever & L-sit',
    subcategories: [
      'Beginner–Advanced progressions',
      'Push-up & Pull-up mastery',
      'Dips & Planks',
      'Handstand training',
      'Muscle-up preparation',
      'Front lever & L-sit',
    ],
    accentHex: '#0EA5E9',
  },
  {
    id: 'strength_powerlifting',
    code: 'D',
    title: 'Strength & Powerlifting',
    subtitle: 'Squats, bench press, deadlifts, overhead press, grip strength & explosive power',
    subcategories: [
      'Barbell Squats',
      'Bench Press',
      'Conventional Deadlifts',
      'Overhead Press',
      'Grip Strength',
      'Explosive Power',
    ],
    accentHex: '#101828',
  },
  {
    id: 'core_abs',
    code: 'E',
    title: 'Core & Abs',
    subtitle: 'Upper abs, lower abs, obliques, deep core bracing & lower-back stability',
    subcategories: [
      'Upper & Lower Abs',
      'Obliques & Rotation',
      'Six-pack definition',
      'Deep core & Hollow holds',
      'Lower-back stability',
    ],
    accentHex: '#16A34A',
  },
  {
    id: 'flexibility_mobility',
    code: 'F',
    title: 'Flexibility & Mobility',
    subtitle: 'Full-body stretching, shoulder/hip/back/ankle mobility & yoga mobility flows',
    subcategories: [
      'Full-body stretching',
      'Shoulder mobility',
      'Hip mobility',
      'Back mobility',
      'Yoga-based mobility',
    ],
    accentHex: '#14B8A6',
  },
  {
    id: 'cardio_endurance',
    code: 'G',
    title: 'Cardio & Endurance',
    subtitle: 'Running, brisk walking, cycling, jump rope, stair climbing & aerobic conditioning',
    subcategories: [
      'Running & Jogging',
      'Brisk Walking',
      'Cycling',
      'Jump Rope',
      'Stair Climbing',
      'Endurance Engine',
    ],
    accentHex: '#EF4444',
  },
  {
    id: 'functional_fitness',
    code: 'H',
    title: 'Functional Fitness',
    subtitle: 'Single-leg balance, coordination, athletic conditioning, swings & bodyweight circuits',
    subcategories: [
      'Balance & Stability',
      'Agility & Coordination',
      'Athletic conditioning',
      'Functional strength',
      'Bodyweight circuits',
    ],
    accentHex: '#F59E0B',
  },
  {
    id: 'individual_muscle',
    code: 'I',
    title: 'Individual Muscle Groups',
    subtitle: 'Dedicated focus routines for Chest, Back, Shoulders, Biceps, Triceps, Forearms, Abs, Legs, Glutes & Calves',
    subcategories: [
      'Chest',
      'Back',
      'Shoulders',
      'Biceps',
      'Triceps',
      'Forearms',
      'Abs',
      'Legs',
      'Glutes',
      'Calves',
    ],
    accentHex: '#2563EB',
  },
];

let uidCounter = 1;
const item = (
  exerciseId: string,
  sets: number,
  reps: string,
  restSeconds: number,
  phase: 'warmup' | 'main' | 'cooldown' = 'main'
): ScheduledExercise => ({
  instanceId: `cat-ex-${uidCounter++}-${exerciseId}`,
  exerciseId,
  sets,
  reps,
  restSeconds,
  phase,
});

const stdWarmup = (focus: 'upper' | 'lower' | 'full'): ScheduledExercise[] => {
  if (focus === 'upper') {
    return [
      item('flx-shoulder-mobility', 1, '45s flow', 10, 'warmup'),
      item('flx-thoracic-mobility', 1, '6 each side', 10, 'warmup'),
    ];
  }
  if (focus === 'lower') {
    return [
      item('flx-hip-mobility', 1, '45s flow', 10, 'warmup'),
      item('flx-ankle-mobility', 1, '10 each side', 10, 'warmup'),
    ];
  }
  return [
    item('car-jumping-jacks', 1, '60s', 15, 'warmup'),
    item('flx-full-body', 1, '60s flow', 10, 'warmup'),
  ];
};

const stdCooldown = (focus: 'upper' | 'lower' | 'full'): ScheduledExercise[] => {
  if (focus === 'upper') {
    return [
      item('flx-chest-stretching', 1, '30s each side', 10, 'cooldown'),
      item('flx-lower-back', 1, '45s', 10, 'cooldown'),
    ];
  }
  if (focus === 'lower') {
    return [
      item('flx-hamstring-flexibility', 1, '35s each leg', 10, 'cooldown'),
      item('flx-quadriceps-stretching', 1, '30s each leg', 10, 'cooldown'),
    ];
  }
  return [
    item('flx-yoga-mobility-flow', 1, '90s', 10, 'cooldown'),
  ];
};

type DaySeed = {
  dayOfWeek: DayOfWeek;
  title: string;
  muscleGroups: string[];
  durationMinutes: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  isRecoveryDay: boolean;
  focus: 'upper' | 'lower' | 'full';
  category: ProgramCategoryId;
  categoryLabel: string;
  exercises: ScheduledExercise[];
};

const makeDays = (seeds: DaySeed[]): Omit<WorkoutDaySchedule, 'id' | 'updatedAt'>[] =>
  seeds.map((s) => ({
    dayOfWeek: s.dayOfWeek,
    title: s.title,
    category: s.category,
    categoryLabel: s.categoryLabel,
    muscleGroups: s.muscleGroups,
    durationMinutes: s.durationMinutes,
    difficulty: s.difficulty,
    isRecoveryDay: s.isRecoveryDay,
    warmupExercises: s.isRecoveryDay ? [] : stdWarmup(s.focus),
    exercises: s.exercises,
    cooldownExercises: s.isRecoveryDay ? [item('flx-full-body', 1, '5 min calm flow', 10, 'cooldown')] : stdCooldown(s.focus),
  }));

const IMG_FAT = '/src/assets/images/program_fat_loss_1796400095610.jpg';
const IMG_MUSCLE = '/src/assets/images/program_muscle_1796400097170.jpg';
const IMG_CALI = '/src/assets/images/program_calisthenics_1796400096666.jpg';
const IMG_STRENGTH = '/src/assets/images/program_strength_1796400096115.jpg';
const IMG_MOBILITY = '/src/assets/images/program_mobility_1796400098260.jpg';
const IMG_HERO = '/src/assets/images/hero_athletic_training_1796400097708.jpg';

export const CATEGORY_PROGRAM_TEMPLATES: CategoryProgramTemplate[] = [
  // ================= A. FAT LOSS (Beginner, Intermediate, Advanced) =================
  {
    id: 'cat-fat-loss-beg',
    categoryId: 'fat_loss',
    categoryTitle: 'Fat Loss',
    name: 'Beginner Fat-Loss & Low-Impact Conditioning',
    goalLabel: 'Fat Loss · Low-Impact & Walking',
    description: 'Accessible full-body metabolic circuits, brisk walking, treadmill incline, and stationary cycling without joint overload.',
    difficulty: 'Beginner',
    daysPerWeek: 6,
    imageUrl: IMG_FAT,
    focusTags: ['Low-impact cardio', 'Brisk walking', 'Treadmill incline', 'Beginner strength'],
    days: makeDays([
      {
        dayOfWeek: 'Monday', title: 'Full-Body Fat Burn Circuit', muscleGroups: ['Full Body', 'Cardio'],
        durationMinutes: 30, difficulty: 'Beginner', isRecoveryDay: false, focus: 'full', category: 'fat_loss', categoryLabel: 'Fat Loss',
        exercises: [item('cal-squats', 3, '12–15', 45), item('chest-incline-pushups', 3, '10–12', 45), item('car-jumping-jacks', 3, '40s', 30), item('cal-planks', 3, '30s', 30)],
      },
      {
        dayOfWeek: 'Tuesday', title: 'Low-Impact Cardio & Cycling', muscleGroups: ['Cardio', 'Legs'],
        durationMinutes: 30, difficulty: 'Beginner', isRecoveryDay: false, focus: 'lower', category: 'fat_loss', categoryLabel: 'Fat Loss',
        exercises: [item('car-walking', 1, '12 min brisk', 30), item('car-cycling', 1, '15 min steady', 30)],
      },
      {
        dayOfWeek: 'Wednesday', title: 'Fat-Loss Strength & Core', muscleGroups: ['Back', 'Glutes', 'Core'],
        durationMinutes: 30, difficulty: 'Beginner', isRecoveryDay: false, focus: 'full', category: 'fat_loss', categoryLabel: 'Fat Loss',
        exercises: [item('leg-glute-bridges', 3, '15', 45), item('str-db-row', 3, '12 each', 45), item('core-dead-bugs', 3, '10 each', 30), item('car-gentle-walking', 1, '10 min', 20)],
      },
      {
        dayOfWeek: 'Thursday', title: 'Treadmill Incline Fat Burn', muscleGroups: ['Cardio', 'Glutes'],
        durationMinutes: 30, difficulty: 'Beginner', isRecoveryDay: false, focus: 'lower', category: 'fat_loss', categoryLabel: 'Fat Loss',
        exercises: [item('car-treadmill-incline-walk', 1, '22 min steady', 30), item('leg-standing-calf-raises', 2, '15', 30)],
      },
      {
        dayOfWeek: 'Friday', title: 'Metabolic Full-Body Finish', muscleGroups: ['Full Body', 'Core'],
        durationMinutes: 30, difficulty: 'Beginner', isRecoveryDay: false, focus: 'full', category: 'fat_loss', categoryLabel: 'Fat Loss',
        exercises: [item('cal-lunges', 3, '10 each leg', 45), item('str-shoulder-press', 3, '12', 45), item('car-mountain-climbers', 3, '25s', 35), item('core-crunches', 3, '15', 30)],
      },
      {
        dayOfWeek: 'Saturday', title: 'Outdoor Brisk Walk & Mobility', muscleGroups: ['Cardio', 'Mobility'],
        durationMinutes: 35, difficulty: 'Beginner', isRecoveryDay: false, focus: 'full', category: 'fat_loss', categoryLabel: 'Fat Loss',
        exercises: [item('car-walking', 1, '25 min', 20), item('flx-yoga-mobility-flow', 2, '60s', 15)],
      },
      {
        dayOfWeek: 'Sunday', title: 'Active Recovery Walk', muscleGroups: ['Recovery'],
        durationMinutes: 20, difficulty: 'Beginner', isRecoveryDay: true, focus: 'full', category: 'fat_loss', categoryLabel: 'Fat Loss',
        exercises: [],
      },
    ]),
  },
  {
    id: 'cat-fat-loss-int',
    categoryId: 'fat_loss',
    categoryTitle: 'Fat Loss',
    name: 'Intermediate HIIT, Jump Rope & Metabolic Strength',
    goalLabel: 'Fat Loss · HIIT & Conditioning',
    description: 'Alternating high-output HIIT intervals, jump rope, treadmill sprints, and compound metabolic resistance.',
    difficulty: 'Intermediate',
    daysPerWeek: 6,
    imageUrl: IMG_FAT,
    focusTags: ['HIIT', 'Jump rope', 'Treadmill intervals', 'Metabolic strength'],
    days: makeDays([
      {
        dayOfWeek: 'Monday', title: 'Full-Body Fat-Loss Strength', muscleGroups: ['Chest', 'Back', 'Legs'],
        durationMinutes: 40, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'full', category: 'fat_loss', categoryLabel: 'Fat Loss',
        exercises: [item('leg-goblet-squats', 4, '12', 50), item('cal-pushups', 4, '15', 45), item('str-db-row', 4, '12', 45), item('func-kettlebell-swing', 3, '15', 45)],
      },
      {
        dayOfWeek: 'Tuesday', title: 'HIIT & Jump Rope Conditioning', muscleGroups: ['Cardio', 'Core'],
        durationMinutes: 32, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'full', category: 'fat_loss', categoryLabel: 'Fat Loss',
        exercises: [item('car-jump-rope', 5, '60s', 30), item('cal-burpees', 4, '10', 45), item('car-high-knees', 4, '40s', 30), item('core-bicycle-crunches', 3, '20', 30)],
      },
      {
        dayOfWeek: 'Wednesday', title: 'Treadmill HIIT Intervals', muscleGroups: ['Cardio', 'Legs'],
        durationMinutes: 32, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'lower', category: 'fat_loss', categoryLabel: 'Fat Loss',
        exercises: [item('car-treadmill-intervals', 8, '40s / 60s', 60), item('cal-planks', 3, '45s', 30)],
      },
      {
        dayOfWeek: 'Thursday', title: 'Upper Metabolic & Shadow Boxing', muscleGroups: ['Shoulders', 'Arms', 'Cardio'],
        durationMinutes: 35, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'upper', category: 'fat_loss', categoryLabel: 'Fat Loss',
        exercises: [item('str-chest-press', 3, '12', 50), item('cal-pullups', 3, '6–10', 60), item('car-shadow-boxing', 4, '90s', 30), item('car-mountain-climbers', 3, '40s', 30)],
      },
      {
        dayOfWeek: 'Friday', title: 'Cycling Tempo & Core Burn', muscleGroups: ['Cardio', 'Abs'],
        durationMinutes: 38, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'lower', category: 'fat_loss', categoryLabel: 'Fat Loss',
        exercises: [item('car-cycling', 1, '25 min tempo', 30), item('cal-leg-raises', 3, '12', 35), item('str-russian-twists', 3, '20', 30)],
      },
      {
        dayOfWeek: 'Saturday', title: 'Athletic Fat-Burn Circuit', muscleGroups: ['Full Body', 'Cardio'],
        durationMinutes: 35, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'full', category: 'fat_loss', categoryLabel: 'Fat Loss',
        exercises: [item('func-agility-skaters', 4, '40s', 35), item('leg-bulgarian-split-squats', 3, '10 each', 50), item('car-rowing', 3, '4 min', 45)],
      },
      {
        dayOfWeek: 'Sunday', title: 'Recovery Walk & Stretch', muscleGroups: ['Recovery'],
        durationMinutes: 25, difficulty: 'Intermediate', isRecoveryDay: true, focus: 'full', category: 'fat_loss', categoryLabel: 'Fat Loss',
        exercises: [],
      },
    ]),
  },
  {
    id: 'cat-fat-loss-adv',
    categoryId: 'fat_loss',
    categoryTitle: 'Fat Loss',
    name: 'Advanced High-Output Fat Loss & Conditioning',
    goalLabel: 'Fat Loss · Peak Conditioning',
    description: 'High-density compound supersets, explosive plyometrics, sprint intervals, and heavy conditioning work.',
    difficulty: 'Advanced',
    daysPerWeek: 6,
    imageUrl: IMG_FAT,
    focusTags: ['Sprint HIIT', 'Explosive circuits', 'Heavy density'],
    days: makeDays([
      {
        dayOfWeek: 'Monday', title: 'Heavy Metabolic Full Body', muscleGroups: ['Legs', 'Chest', 'Back'],
        durationMinutes: 45, difficulty: 'Advanced', isRecoveryDay: false, focus: 'full', category: 'fat_loss', categoryLabel: 'Fat Loss',
        exercises: [item('str-barbell-back-squat', 4, '8–10', 75), item('chest-bench-press', 4, '10', 75), item('back-barbell-row', 4, '10', 60), item('func-kettlebell-swing', 4, '20', 45)],
      },
      {
        dayOfWeek: 'Tuesday', title: 'Explosive Plyo & Jump Rope HIIT', muscleGroups: ['Cardio', 'Legs', 'Core'],
        durationMinutes: 38, difficulty: 'Advanced', isRecoveryDay: false, focus: 'full', category: 'fat_loss', categoryLabel: 'Fat Loss',
        exercises: [item('car-jump-rope', 6, '90s', 30), item('func-box-jumps', 4, '8', 60), item('cal-plyo-pushups', 4, '8', 60), item('cal-burpees', 4, '15', 45)],
      },
      {
        dayOfWeek: 'Wednesday', title: 'Running & Treadmill Sprints', muscleGroups: ['Cardio', 'Calves'],
        durationMinutes: 40, difficulty: 'Advanced', isRecoveryDay: false, focus: 'lower', category: 'fat_loss', categoryLabel: 'Fat Loss',
        exercises: [item('car-treadmill-intervals', 10, '45s sprint / 45s walk', 45), item('core-hollow-holds', 4, '35s', 30)],
      },
      {
        dayOfWeek: 'Thursday', title: 'Rowing & Calisthenics Conditioning', muscleGroups: ['Back', 'Cardio', 'Arms'],
        durationMinutes: 42, difficulty: 'Advanced', isRecoveryDay: false, focus: 'upper', category: 'fat_loss', categoryLabel: 'Fat Loss',
        exercises: [item('car-rowing', 4, '500m sprint', 60), item('cal-pullups', 4, '10–12', 60), item('cal-dips', 4, '12', 60), item('car-mountain-climbers', 4, '45s', 30)],
      },
      {
        dayOfWeek: 'Friday', title: 'Lower Density & Stair Intervals', muscleGroups: ['Glutes', 'Quads', 'Cardio'],
        durationMinutes: 42, difficulty: 'Advanced', isRecoveryDay: false, focus: 'lower', category: 'fat_loss', categoryLabel: 'Fat Loss',
        exercises: [item('str-rdl', 4, '10', 75), item('leg-bulgarian-split-squats', 3, '12 each', 60), item('car-stair-climbing', 4, '3 min climb', 45)],
      },
      {
        dayOfWeek: 'Saturday', title: 'Athletic Conditioning Circuit', muscleGroups: ['Full Body', 'Core'],
        durationMinutes: 40, difficulty: 'Advanced', isRecoveryDay: false, focus: 'full', category: 'fat_loss', categoryLabel: 'Fat Loss',
        exercises: [item('func-agility-skaters', 4, '45s', 30), item('car-shadow-boxing', 5, '2 min', 30), item('core-hanging-knee-raises', 4, '15', 45)],
      },
      {
        dayOfWeek: 'Sunday', title: 'Yoga Recovery Flow', muscleGroups: ['Recovery'],
        durationMinutes: 25, difficulty: 'Advanced', isRecoveryDay: true, focus: 'full', category: 'fat_loss', categoryLabel: 'Fat Loss',
        exercises: [],
      },
    ]),
  },

  // ================= B. MUSCLE BUILDING (PPL, Upper/Lower, Machine/DB/BB) =================
  {
    id: 'cat-muscle-beg',
    categoryId: 'muscle_building',
    categoryTitle: 'Muscle Building',
    name: 'Beginner Full-Body & Machine Hypertrophy',
    goalLabel: 'Muscle Building · Full-Body Foundation',
    description: 'Controlled 3-to-5 day hypertrophy combining beginner-friendly machines, dumbbells, and fundamental movement patterns.',
    difficulty: 'Beginner',
    daysPerWeek: 5,
    imageUrl: IMG_MUSCLE,
    focusTags: ['Full-body training', 'Dumbbell training', 'Gym machine training'],
    days: makeDays([
      {
        dayOfWeek: 'Monday', title: 'Upper Push & Chest Focus', muscleGroups: ['Chest', 'Shoulders', 'Triceps'],
        durationMinutes: 40, difficulty: 'Beginner', isRecoveryDay: false, focus: 'upper', category: 'muscle_building', categoryLabel: 'Muscle Building',
        exercises: [item('mach-chest-press', 3, '10–12', 75), item('mach-shoulder-press', 3, '10–12', 75), item('arm-triceps-pushdowns', 3, '12', 60), item('cal-planks', 3, '35s', 45)],
      },
      {
        dayOfWeek: 'Tuesday', title: 'Lower Body & Machine Legs', muscleGroups: ['Quadriceps', 'Hamstrings', 'Calves'],
        durationMinutes: 40, difficulty: 'Beginner', isRecoveryDay: false, focus: 'lower', category: 'muscle_building', categoryLabel: 'Muscle Building',
        exercises: [item('mach-leg-press', 3, '10–12', 90), item('mach-lying-leg-curl', 3, '12', 60), item('leg-glute-bridges', 3, '15', 60), item('leg-standing-calf-raises', 3, '15', 45)],
      },
      {
        dayOfWeek: 'Wednesday', title: 'Mobility & Light Step Walk', muscleGroups: ['Recovery'],
        durationMinutes: 25, difficulty: 'Beginner', isRecoveryDay: true, focus: 'full', category: 'muscle_building', categoryLabel: 'Muscle Building',
        exercises: [],
      },
      {
        dayOfWeek: 'Thursday', title: 'Upper Pull & Biceps', muscleGroups: ['Back', 'Biceps', 'Rear Delts'],
        durationMinutes: 40, difficulty: 'Beginner', isRecoveryDay: false, focus: 'upper', category: 'muscle_building', categoryLabel: 'Muscle Building',
        exercises: [item('back-lat-pulldown', 3, '10–12', 75), item('back-seated-cable-row', 3, '10–12', 75), item('shd-face-pulls', 3, '15', 60), item('mach-biceps-curl', 3, '12', 60)],
      },
      {
        dayOfWeek: 'Friday', title: 'Full-Body Dumbbell Pump', muscleGroups: ['Chest', 'Back', 'Legs'],
        durationMinutes: 40, difficulty: 'Beginner', isRecoveryDay: false, focus: 'full', category: 'muscle_building', categoryLabel: 'Muscle Building',
        exercises: [item('leg-goblet-squats', 3, '12', 75), item('str-chest-press', 3, '10–12', 75), item('str-db-row', 3, '10–12', 75), item('shd-lateral-raises', 3, '12–15', 60)],
      },
      {
        dayOfWeek: 'Saturday', title: 'Arms & Core Hypertrophy', muscleGroups: ['Arms', 'Abs'],
        durationMinutes: 35, difficulty: 'Beginner', isRecoveryDay: false, focus: 'upper', category: 'muscle_building', categoryLabel: 'Muscle Building',
        exercises: [item('arm-hammer-curls', 3, '12', 60), item('str-tricep-ext', 3, '12', 60), item('core-crunches', 3, '15', 45), item('core-reverse-crunches', 3, '12', 45)],
      },
      {
        dayOfWeek: 'Sunday', title: 'Active Recovery Day', muscleGroups: ['Recovery'],
        durationMinutes: 20, difficulty: 'Beginner', isRecoveryDay: true, focus: 'full', category: 'muscle_building', categoryLabel: 'Muscle Building',
        exercises: [],
      },
    ]),
  },
  {
    id: 'cat-muscle-int',
    categoryId: 'muscle_building',
    categoryTitle: 'Muscle Building',
    name: 'Intermediate Push / Pull / Legs (PPL) Hypertrophy',
    goalLabel: 'Muscle Building · 6-Day PPL',
    description: 'Progressive overload PPL split combining barbell compounds, dumbbell hypertrophy, and targeted machine isolation.',
    difficulty: 'Intermediate',
    daysPerWeek: 6,
    imageUrl: IMG_MUSCLE,
    focusTags: ['Push/Pull/Legs', 'Progressive overload', 'Barbell & Dumbbell'],
    days: makeDays([
      {
        dayOfWeek: 'Monday', title: 'Push — Chest, Shoulders & Triceps', muscleGroups: ['Chest', 'Shoulders', 'Triceps'],
        durationMinutes: 50, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'upper', category: 'muscle_building', categoryLabel: 'Muscle Building',
        exercises: [item('chest-bench-press', 4, '8–10', 120), item('chest-incline-db-press', 3, '10–12', 90), item('shd-lateral-raises', 4, '12–15', 60), item('arm-triceps-pushdowns', 3, '12', 60)],
      },
      {
        dayOfWeek: 'Tuesday', title: 'Pull — Back, Rear Delts & Biceps', muscleGroups: ['Back', 'Shoulders', 'Biceps'],
        durationMinutes: 50, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'upper', category: 'muscle_building', categoryLabel: 'Muscle Building',
        exercises: [item('back-lat-pulldown', 4, '10', 90), item('back-barbell-row', 4, '8–10', 90), item('shd-face-pulls', 3, '15', 60), item('str-bicep-curls', 3, '10–12', 60), item('arm-hammer-curls', 3, '12', 60)],
      },
      {
        dayOfWeek: 'Wednesday', title: 'Legs — Quads, Hamstrings & Abs', muscleGroups: ['Legs', 'Glutes', 'Abs'],
        durationMinutes: 50, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'lower', category: 'muscle_building', categoryLabel: 'Muscle Building',
        exercises: [item('str-barbell-back-squat', 4, '8–10', 120), item('str-rdl', 3, '10', 90), item('leg-extensions', 3, '12–15', 60), item('leg-standing-calf-raises', 4, '15', 45), item('cal-leg-raises', 3, '12', 45)],
      },
      {
        dayOfWeek: 'Thursday', title: 'Push — Incline Chest & Delts', muscleGroups: ['Chest', 'Shoulders', 'Triceps'],
        durationMinutes: 48, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'upper', category: 'muscle_building', categoryLabel: 'Muscle Building',
        exercises: [item('chest-incline-bench-press', 4, '8–10', 120), item('chest-pec-deck', 3, '12–15', 60), item('str-shoulder-press', 3, '10', 90), item('arm-skull-crushers', 3, '10–12', 60)],
      },
      {
        dayOfWeek: 'Friday', title: 'Pull — Width, Traps & Arms', muscleGroups: ['Back', 'Shoulders', 'Arms'],
        durationMinutes: 48, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'upper', category: 'muscle_building', categoryLabel: 'Muscle Building',
        exercises: [item('cal-pullups', 4, '6–10', 90), item('back-chest-supported-row', 3, '10–12', 75), item('shd-shrugs', 3, '12–15', 60), item('arm-preacher-curls', 3, '12', 60)],
      },
      {
        dayOfWeek: 'Saturday', title: 'Legs — Glutes, Hamstrings & Calves', muscleGroups: ['Glutes', 'Hamstrings', 'Calves'],
        durationMinutes: 48, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'lower', category: 'muscle_building', categoryLabel: 'Muscle Building',
        exercises: [item('leg-hip-thrusts', 4, '10', 90), item('leg-bulgarian-split-squats', 3, '10 each', 75), item('leg-curls', 3, '12', 60), item('leg-seated-calf-raises', 4, '15', 45)],
      },
      {
        dayOfWeek: 'Sunday', title: 'Rest & Mobility Recovery', muscleGroups: ['Recovery'],
        durationMinutes: 20, difficulty: 'Intermediate', isRecoveryDay: true, focus: 'full', category: 'muscle_building', categoryLabel: 'Muscle Building',
        exercises: [],
      },
    ]),
  },
  {
    id: 'cat-muscle-adv',
    categoryId: 'muscle_building',
    categoryTitle: 'Muscle Building',
    name: 'Advanced High-Volume Split & Upper/Lower Overload',
    goalLabel: 'Muscle Building · Advanced Volume',
    description: 'High-volume hypertrophy mixing heavy primary barbell sets with intense cable and machine finishers.',
    difficulty: 'Advanced',
    daysPerWeek: 6,
    imageUrl: IMG_MUSCLE,
    focusTags: ['Upper/Lower & Specialization', 'Heavy volume', 'Machine & Barbell'],
    days: makeDays([
      {
        dayOfWeek: 'Monday', title: 'Upper Strength & Chest Focus', muscleGroups: ['Chest', 'Back', 'Shoulders'],
        durationMinutes: 55, difficulty: 'Advanced', isRecoveryDay: false, focus: 'upper', category: 'muscle_building', categoryLabel: 'Muscle Building',
        exercises: [item('chest-bench-press', 4, '6–8', 120), item('back-barbell-row', 4, '8', 105), item('chest-incline-db-press', 4, '10', 75), item('back-lat-pulldown', 4, '10', 75), item('shd-lateral-raises', 4, '15', 45)],
      },
      {
        dayOfWeek: 'Tuesday', title: 'Lower Quad & Calf Overload', muscleGroups: ['Quadriceps', 'Glutes', 'Calves'],
        durationMinutes: 55, difficulty: 'Advanced', isRecoveryDay: false, focus: 'lower', category: 'muscle_building', categoryLabel: 'Muscle Building',
        exercises: [item('str-barbell-back-squat', 4, '6–8', 150), item('mach-hack-squat', 4, '10–12', 90), item('leg-extensions', 3, '15', 60), item('leg-standing-calf-raises', 5, '15', 45)],
      },
      {
        dayOfWeek: 'Wednesday', title: 'Arms, Forearms & Abs Pump', muscleGroups: ['Biceps', 'Triceps', 'Forearms', 'Abs'],
        durationMinutes: 45, difficulty: 'Advanced', isRecoveryDay: false, focus: 'upper', category: 'muscle_building', categoryLabel: 'Muscle Building',
        exercises: [item('arm-close-grip-bench', 4, '8–10', 90), item('arm-incline-db-curls', 4, '10–12', 60), item('arm-triceps-pushdowns', 4, '12', 60), item('arm-cable-curls', 3, '12', 60), item('arm-wrist-curls', 3, '15', 45), item('mach-cable-crunch', 4, '15', 45)],
      },
      {
        dayOfWeek: 'Thursday', title: 'Back Width, Traps & Rear Delts', muscleGroups: ['Back', 'Shoulders'],
        durationMinutes: 52, difficulty: 'Advanced', isRecoveryDay: false, focus: 'upper', category: 'muscle_building', categoryLabel: 'Muscle Building',
        exercises: [item('cal-pullups', 4, '8–12', 90), item('back-tbar-row', 4, '10', 90), item('back-straight-arm-pulldown', 3, '12–15', 60), item('shd-rear-delt-fly', 4, '15', 45), item('shd-shrugs', 4, '12', 60)],
      },
      {
        dayOfWeek: 'Friday', title: 'Chest Sculpt & Shoulders', muscleGroups: ['Chest', 'Shoulders'],
        durationMinutes: 50, difficulty: 'Advanced', isRecoveryDay: false, focus: 'upper', category: 'muscle_building', categoryLabel: 'Muscle Building',
        exercises: [item('chest-incline-bench-press', 4, '8–10', 105), item('chest-cable-crossover', 4, '12–15', 60), item('cal-dips', 3, '12', 75), item('str-barbell-overhead-press', 4, '8', 105), item('shd-face-pulls', 3, '15', 45)],
      },
      {
        dayOfWeek: 'Saturday', title: 'Posterior Chain & Glutes', muscleGroups: ['Hamstrings', 'Glutes', 'Core'],
        durationMinutes: 55, difficulty: 'Advanced', isRecoveryDay: false, focus: 'lower', category: 'muscle_building', categoryLabel: 'Muscle Building',
        exercises: [item('str-conventional-deadlift', 4, '5–6', 150), item('leg-hip-thrusts', 4, '10', 90), item('leg-curls', 4, '12', 60), item('core-hanging-knee-raises', 4, '15', 45)],
      },
      {
        dayOfWeek: 'Sunday', title: 'Full-Body Stretch & Recovery', muscleGroups: ['Recovery'],
        durationMinutes: 25, difficulty: 'Advanced', isRecoveryDay: true, focus: 'full', category: 'muscle_building', categoryLabel: 'Muscle Building',
        exercises: [],
      },
    ]),
  },

  // ================= C. CALISTHENICS =================
  {
    id: 'cat-cali-beg',
    categoryId: 'calisthenics',
    categoryTitle: 'Calisthenics',
    name: 'Beginner Calisthenics Foundations',
    goalLabel: 'Calisthenics · Push, Pull & Core Base',
    description: 'Master incline push-ups, dead hangs, chin-up strength, lunges, and plank alignment safely.',
    difficulty: 'Beginner',
    daysPerWeek: 5,
    imageUrl: IMG_CALI,
    focusTags: ['Push-up progression', 'Dead hangs', 'Planks'],
    days: makeDays([
      {
        dayOfWeek: 'Monday', title: 'Push-Up Progression & Core', muscleGroups: ['Chest', 'Triceps', 'Core'],
        durationMinutes: 30, difficulty: 'Beginner', isRecoveryDay: false, focus: 'upper', category: 'calisthenics', categoryLabel: 'Calisthenics',
        exercises: [item('chest-incline-pushups', 4, '10–12', 60), item('cal-planks', 3, '30–40s', 45), item('core-dead-bugs', 3, '10 each', 45)],
      },
      {
        dayOfWeek: 'Tuesday', title: 'Bodyweight Legs & Glutes', muscleGroups: ['Legs', 'Glutes'],
        durationMinutes: 30, difficulty: 'Beginner', isRecoveryDay: false, focus: 'lower', category: 'calisthenics', categoryLabel: 'Calisthenics',
        exercises: [item('cal-squats', 4, '15', 60), item('cal-lunges', 3, '10 each', 60), item('leg-glute-bridges', 3, '15', 45), item('leg-standing-calf-raises', 3, '15', 45)],
      },
      {
        dayOfWeek: 'Wednesday', title: 'Scapular Mobility & Recovery', muscleGroups: ['Recovery'],
        durationMinutes: 20, difficulty: 'Beginner', isRecoveryDay: true, focus: 'full', category: 'calisthenics', categoryLabel: 'Calisthenics',
        exercises: [],
      },
      {
        dayOfWeek: 'Thursday', title: 'Pull Progression & Posture', muscleGroups: ['Back', 'Forearms', 'Biceps'],
        durationMinutes: 30, difficulty: 'Beginner', isRecoveryDay: false, focus: 'upper', category: 'calisthenics', categoryLabel: 'Calisthenics',
        exercises: [item('arm-dead-hangs', 4, '20–30s', 60), item('cal-chinups', 3, '3–6', 90), item('back-superman-hold', 3, '25s', 45), item('back-reverse-snow-angels', 3, '12', 45)],
      },
      {
        dayOfWeek: 'Friday', title: 'Core Stability & L-Sit Prep', muscleGroups: ['Abs', 'Core'],
        durationMinutes: 28, difficulty: 'Beginner', isRecoveryDay: false, focus: 'full', category: 'calisthenics', categoryLabel: 'Calisthenics',
        exercises: [item('core-hollow-holds', 3, '20s', 45), item('core-hanging-knee-raises', 3, '10', 60), item('core-side-planks', 3, '25s each', 45)],
      },
      {
        dayOfWeek: 'Saturday', title: 'Full-Body Bodyweight Flow', muscleGroups: ['Full Body'],
        durationMinutes: 32, difficulty: 'Beginner', isRecoveryDay: false, focus: 'full', category: 'calisthenics', categoryLabel: 'Calisthenics',
        exercises: [item('cal-pushups', 3, '8–10', 60), item('cal-squats', 3, '15', 60), item('car-mountain-climbers', 3, '30s', 45)],
      },
      {
        dayOfWeek: 'Sunday', title: 'Active Rest & Flexibility', muscleGroups: ['Recovery'],
        durationMinutes: 20, difficulty: 'Beginner', isRecoveryDay: true, focus: 'full', category: 'calisthenics', categoryLabel: 'Calisthenics',
        exercises: [],
      },
    ]),
  },
  {
    id: 'cat-cali-int',
    categoryId: 'calisthenics',
    categoryTitle: 'Calisthenics',
    name: 'Intermediate Calisthenics & Skill Foundations',
    goalLabel: 'Calisthenics · Dips, Pull-Ups & L-Sit',
    description: 'Build strict pull-ups, chest dips, diamond push-ups, wall handstands, and crisp L-sit compression.',
    difficulty: 'Intermediate',
    daysPerWeek: 6,
    imageUrl: IMG_CALI,
    focusTags: ['Dips & Pull-Ups', 'L-sit', 'Handstand prep'],
    days: makeDays([
      {
        dayOfWeek: 'Monday', title: 'Push — Dips, Decline & Diamond Push-Ups', muscleGroups: ['Chest', 'Triceps', 'Shoulders'],
        durationMinutes: 42, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'upper', category: 'calisthenics', categoryLabel: 'Calisthenics',
        exercises: [item('cal-dips', 4, '8–12', 90), item('chest-decline-pushups', 4, '12', 75), item('chest-diamond-pushups', 3, '10', 60), item('cal-lsit-hold', 3, '15s', 60)],
      },
      {
        dayOfWeek: 'Tuesday', title: 'Pull — Pull-Ups, Chin-Ups & Core', muscleGroups: ['Back', 'Biceps', 'Abs'],
        durationMinutes: 42, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'upper', category: 'calisthenics', categoryLabel: 'Calisthenics',
        exercises: [item('cal-pullups', 4, '6–10', 105), item('cal-chinups', 3, '8', 90), item('core-hanging-knee-raises', 4, '12', 60), item('arm-dead-hangs', 3, '40s', 60)],
      },
      {
        dayOfWeek: 'Wednesday', title: 'Single-Leg Strength & Jump Conditioning', muscleGroups: ['Legs', 'Glutes', 'Cardio'],
        durationMinutes: 40, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'lower', category: 'calisthenics', categoryLabel: 'Calisthenics',
        exercises: [item('leg-bulgarian-split-squats', 4, '10 each', 75), item('leg-nordic-curls', 3, '6–8', 90), item('func-box-jumps', 3, '8', 60), item('leg-single-leg-calf-raises', 3, '15 each', 45)],
      },
      {
        dayOfWeek: 'Thursday', title: 'Handstand Prep & Shoulder Control', muscleGroups: ['Shoulders', 'Core'],
        durationMinutes: 35, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'upper', category: 'calisthenics', categoryLabel: 'Calisthenics',
        exercises: [item('cal-handstand-hold', 4, '20–30s', 75), item('cal-planks', 3, '60s', 45), item('core-hollow-holds', 4, '30s', 45)],
      },
      {
        dayOfWeek: 'Friday', title: 'Pull & Explosive Upper Conditioning', muscleGroups: ['Back', 'Chest', 'Arms'],
        durationMinutes: 42, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'upper', category: 'calisthenics', categoryLabel: 'Calisthenics',
        exercises: [item('cal-muscle-up-prep', 4, '4', 90), item('cal-pushups', 4, '18', 60), item('cal-leg-raises', 4, '15', 45)],
      },
      {
        dayOfWeek: 'Saturday', title: 'L-Sit, Balance & Mobility Flow', muscleGroups: ['Core', 'Mobility'],
        durationMinutes: 35, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'full', category: 'calisthenics', categoryLabel: 'Calisthenics',
        exercises: [item('cal-lsit-hold', 4, '20s', 60), item('func-single-leg-balance', 3, '8 each', 30), item('flx-yoga-mobility-flow', 3, '90s', 20)],
      },
      {
        dayOfWeek: 'Sunday', title: 'Active Recovery Day', muscleGroups: ['Recovery'],
        durationMinutes: 20, difficulty: 'Intermediate', isRecoveryDay: true, focus: 'full', category: 'calisthenics', categoryLabel: 'Calisthenics',
        exercises: [],
      },
    ]),
  },
  {
    id: 'cat-cali-adv',
    categoryId: 'calisthenics',
    categoryTitle: 'Calisthenics',
    name: 'Advanced Calisthenics Skills (Handstand, Muscle-Up, Front Lever & L-Sit)',
    goalLabel: 'Calisthenics · Elite Skill Mastery',
    description: 'Dedicated skill blocks for Handstand Holds, Muscle-Up transitions, Tuck Front Levers, L-Sits, and Plyo Push-Ups.',
    difficulty: 'Advanced',
    daysPerWeek: 6,
    imageUrl: IMG_CALI,
    focusTags: ['Handstand', 'Muscle-up prep', 'Front lever', 'L-sit'],
    days: makeDays([
      {
        dayOfWeek: 'Monday', title: 'Muscle-Up & Front Lever Pull Skills', muscleGroups: ['Back', 'Core', 'Arms'],
        durationMinutes: 50, difficulty: 'Advanced', isRecoveryDay: false, focus: 'upper', category: 'calisthenics', categoryLabel: 'Calisthenics',
        exercises: [item('cal-muscle-up-prep', 5, '4–6', 120), item('cal-front-lever-tuck', 4, '15–20s', 90), item('cal-pullups', 4, '12', 90), item('cal-leg-raises', 4, '15', 60)],
      },
      {
        dayOfWeek: 'Tuesday', title: 'Handstand & Explosive Push Skills', muscleGroups: ['Shoulders', 'Chest', 'Triceps'],
        durationMinutes: 48, difficulty: 'Advanced', isRecoveryDay: false, focus: 'upper', category: 'calisthenics', categoryLabel: 'Calisthenics',
        exercises: [item('cal-handstand-hold', 5, '35s', 90), item('cal-plyo-pushups', 4, '8–10', 90), item('cal-dips', 4, '15', 75), item('cal-lsit-hold', 4, '25s', 60)],
      },
      {
        dayOfWeek: 'Wednesday', title: 'Explosive Lower & Nordic Control', muscleGroups: ['Legs', 'Hamstrings', 'Glutes'],
        durationMinutes: 45, difficulty: 'Advanced', isRecoveryDay: false, focus: 'lower', category: 'calisthenics', categoryLabel: 'Calisthenics',
        exercises: [item('func-box-jumps', 4, '8', 75), item('leg-nordic-curls', 4, '8', 90), item('leg-bulgarian-split-squats', 4, '12 each', 75), item('leg-single-leg-calf-raises', 4, '18 each', 45)],
      },
      {
        dayOfWeek: 'Thursday', title: 'Front Lever & Static Core Mastery', muscleGroups: ['Back', 'Abs', 'Deep Core'],
        durationMinutes: 45, difficulty: 'Advanced', isRecoveryDay: false, focus: 'upper', category: 'calisthenics', categoryLabel: 'Calisthenics',
        exercises: [item('cal-front-lever-tuck', 5, '18s', 90), item('cal-lsit-hold', 4, '25s', 60), item('core-hollow-holds', 4, '45s', 45), item('arm-dead-hangs', 3, '60s', 60)],
      },
      {
        dayOfWeek: 'Friday', title: 'Upper Endurance & Skill Density', muscleGroups: ['Chest', 'Back', 'Shoulders'],
        durationMinutes: 48, difficulty: 'Advanced', isRecoveryDay: false, focus: 'upper', category: 'calisthenics', categoryLabel: 'Calisthenics',
        exercises: [item('cal-handstand-hold', 4, '30s', 75), item('cal-chinups', 4, '12', 90), item('chest-diamond-pushups', 4, '15', 60), item('cal-burpees', 3, '15', 45)],
      },
      {
        dayOfWeek: 'Saturday', title: 'Full-Body Conditioning & Mobility', muscleGroups: ['Full Body', 'Mobility'],
        durationMinutes: 40, difficulty: 'Advanced', isRecoveryDay: false, focus: 'full', category: 'calisthenics', categoryLabel: 'Calisthenics',
        exercises: [item('func-agility-skaters', 4, '45s', 30), item('flx-shoulder-mobility', 3, '45s', 20), item('flx-yoga-mobility-flow', 3, '90s', 20)],
      },
      {
        dayOfWeek: 'Sunday', title: 'Active Recovery Day', muscleGroups: ['Recovery'],
        durationMinutes: 25, difficulty: 'Advanced', isRecoveryDay: true, focus: 'full', category: 'calisthenics', categoryLabel: 'Calisthenics',
        exercises: [],
      },
    ]),
  },

  // ================= D. STRENGTH & POWERLIFTING =================
  {
    id: 'cat-power-int',
    categoryId: 'strength_powerlifting',
    categoryTitle: 'Strength & Powerlifting',
    name: 'Powerlifting Big-3, Overhead Press & Grip Strength',
    goalLabel: 'Strength & Powerlifting',
    description: 'Structured Squat, Bench Press, Deadlift, Overhead Press, heavy grip holds, and explosive plyometric power.',
    difficulty: 'Intermediate',
    daysPerWeek: 5,
    imageUrl: IMG_STRENGTH,
    focusTags: ['Squats', 'Bench Press', 'Deadlifts', 'Overhead Press', 'Grip & Explosive'],
    days: makeDays([
      {
        dayOfWeek: 'Monday', title: 'Squat & Lower Power Day', muscleGroups: ['Quadriceps', 'Glutes', 'Core'],
        durationMinutes: 55, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'lower', category: 'strength_powerlifting', categoryLabel: 'Strength & Powerlifting',
        exercises: [item('str-barbell-back-squat', 5, '5', 150), item('func-box-jumps', 3, '6', 90), item('leg-front-squats', 3, '8', 120), item('cal-planks', 3, '45s', 45)],
      },
      {
        dayOfWeek: 'Tuesday', title: 'Bench Press & Explosive Upper', muscleGroups: ['Chest', 'Triceps', 'Upper Back'],
        durationMinutes: 50, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'upper', category: 'strength_powerlifting', categoryLabel: 'Strength & Powerlifting',
        exercises: [item('chest-bench-press', 5, '5', 150), item('arm-close-grip-bench', 3, '8', 90), item('back-barbell-row', 4, '8', 90), item('cal-plyo-pushups', 3, '6', 75)],
      },
      {
        dayOfWeek: 'Wednesday', title: 'Active Recovery & Hip/Back Mobility', muscleGroups: ['Recovery'],
        durationMinutes: 25, difficulty: 'Intermediate', isRecoveryDay: true, focus: 'full', category: 'strength_powerlifting', categoryLabel: 'Strength & Powerlifting',
        exercises: [],
      },
      {
        dayOfWeek: 'Thursday', title: 'Deadlift & Grip Strength Day', muscleGroups: ['Lower Back', 'Hamstrings', 'Forearms'],
        durationMinutes: 55, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'lower', category: 'strength_powerlifting', categoryLabel: 'Strength & Powerlifting',
        exercises: [item('str-conventional-deadlift', 4, '4–5', 180), item('str-rdl', 3, '8', 90), item('arm-farmers-walks', 4, '40s heavy', 60), item('arm-dead-hangs', 3, '45s', 60)],
      },
      {
        dayOfWeek: 'Friday', title: 'Overhead Press & Posterior Strength', muscleGroups: ['Shoulders', 'Back', 'Triceps'],
        durationMinutes: 50, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'upper', category: 'strength_powerlifting', categoryLabel: 'Strength & Powerlifting',
        exercises: [item('str-barbell-overhead-press', 4, '6', 120), item('cal-pullups', 4, '8', 90), item('shd-face-pulls', 3, '15', 60), item('arm-wrist-curls', 3, '15', 45)],
      },
      {
        dayOfWeek: 'Saturday', title: 'Explosive Conditioning & Accessories', muscleGroups: ['Glutes', 'Legs', 'Grip'],
        durationMinutes: 40, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'full', category: 'strength_powerlifting', categoryLabel: 'Strength & Powerlifting',
        exercises: [item('func-kettlebell-swing', 4, '15', 60), item('leg-good-mornings', 3, '10', 75), item('mach-grip-trainer', 3, '12', 45)],
      },
      {
        dayOfWeek: 'Sunday', title: 'Full Recovery Day', muscleGroups: ['Recovery'],
        durationMinutes: 20, difficulty: 'Intermediate', isRecoveryDay: true, focus: 'full', category: 'strength_powerlifting', categoryLabel: 'Strength & Powerlifting',
        exercises: [],
      },
    ]),
  },

  // ================= E. CORE & ABS =================
  {
    id: 'cat-core-all',
    categoryId: 'core_abs',
    categoryTitle: 'Core & Abs',
    name: 'Complete 360° Core, Six-Pack & Lower-Back Stability',
    goalLabel: 'Core & Abs · Bracing & Definition',
    description: 'Balanced weekly routine targeting upper abs, lower abs, obliques, deep core, and spinal stability.',
    difficulty: 'Intermediate',
    daysPerWeek: 5,
    imageUrl: IMG_HERO,
    focusTags: ['Upper abs', 'Lower abs', 'Obliques', 'Deep core', 'Lower-back stability'],
    days: makeDays([
      {
        dayOfWeek: 'Monday', title: 'Upper & Lower Abs Power', muscleGroups: ['Abs'],
        durationMinutes: 25, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'full', category: 'core_abs', categoryLabel: 'Core & Abs',
        exercises: [item('core-crunches', 4, '15–20', 40), item('core-reverse-crunches', 4, '15', 40), item('cal-leg-raises', 3, '12', 45)],
      },
      {
        dayOfWeek: 'Tuesday', title: 'Obliques & Rotational Stability', muscleGroups: ['Abs', 'Core'],
        durationMinutes: 25, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'full', category: 'core_abs', categoryLabel: 'Core & Abs',
        exercises: [item('core-bicycle-crunches', 4, '20 total', 40), item('core-side-planks', 3, '35s each', 40), item('core-pallof-presses', 3, '12 each', 45)],
      },
      {
        dayOfWeek: 'Wednesday', title: 'Deep Core & Lower-Back Stability', muscleGroups: ['Core', 'Lower Back'],
        durationMinutes: 25, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'full', category: 'core_abs', categoryLabel: 'Core & Abs',
        exercises: [item('core-dead-bugs', 4, '10 each', 40), item('core-bird-dogs', 4, '10 each', 40), item('back-superman-hold', 3, '30s', 45)],
      },
      {
        dayOfWeek: 'Thursday', title: 'Active Rest & Back Mobility', muscleGroups: ['Recovery'],
        durationMinutes: 15, difficulty: 'Beginner', isRecoveryDay: true, focus: 'full', category: 'core_abs', categoryLabel: 'Core & Abs',
        exercises: [],
      },
      {
        dayOfWeek: 'Friday', title: 'Six-Pack & Hanging Core', muscleGroups: ['Abs', 'Core'],
        durationMinutes: 28, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'full', category: 'core_abs', categoryLabel: 'Core & Abs',
        exercises: [item('core-hanging-knee-raises', 4, '12–15', 50), item('core-hollow-holds', 4, '30s', 45), item('core-cable-woodchoppers', 3, '12 each', 45)],
      },
      {
        dayOfWeek: 'Saturday', title: 'Anti-Extension & Cardio Core', muscleGroups: ['Core', 'Cardio'],
        durationMinutes: 28, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'full', category: 'core_abs', categoryLabel: 'Core & Abs',
        exercises: [item('cal-planks', 4, '45–60s', 45), item('car-mountain-climbers', 4, '40s', 35), item('str-russian-twists', 3, '20', 40)],
      },
      {
        dayOfWeek: 'Sunday', title: 'Rest & Spine Decompression', muscleGroups: ['Recovery'],
        durationMinutes: 15, difficulty: 'Beginner', isRecoveryDay: true, focus: 'full', category: 'core_abs', categoryLabel: 'Core & Abs',
        exercises: [],
      },
    ]),
  },

  // ================= F. FLEXIBILITY & MOBILITY =================
  {
    id: 'cat-flex-all',
    categoryId: 'flexibility_mobility',
    categoryTitle: 'Flexibility & Mobility',
    name: 'Complete Flexibility, Joint Mobility & Yoga Flow',
    goalLabel: 'Flexibility & Mobility',
    description: 'Daily joint hygiene for shoulders, hips, thoracic spine, hamstrings, calves, and yoga-inspired mobility.',
    difficulty: 'Beginner',
    daysPerWeek: 6,
    imageUrl: IMG_MOBILITY,
    focusTags: ['Full-body stretching', 'Shoulder/Hip/Back mobility', 'Yoga-based mobility'],
    days: makeDays([
      {
        dayOfWeek: 'Monday', title: 'Yoga Mobility & Full-Body Stretch', muscleGroups: ['Mobility'],
        durationMinutes: 25, difficulty: 'Beginner', isRecoveryDay: false, focus: 'full', category: 'flexibility_mobility', categoryLabel: 'Flexibility & Mobility',
        exercises: [item('flx-yoga-mobility-flow', 3, '90s flow', 20), item('flx-full-body', 2, '60s', 15)],
      },
      {
        dayOfWeek: 'Tuesday', title: 'Upper Body: Shoulders, Chest & Thoracic', muscleGroups: ['Shoulders', 'Chest', 'Back'],
        durationMinutes: 25, difficulty: 'Beginner', isRecoveryDay: false, focus: 'upper', category: 'flexibility_mobility', categoryLabel: 'Flexibility & Mobility',
        exercises: [item('flx-shoulder-mobility', 3, '45s', 15), item('flx-thoracic-mobility', 3, '8 each', 15), item('flx-chest-stretching', 2, '35s each', 15)],
      },
      {
        dayOfWeek: 'Wednesday', title: 'Lower Body: Hips, Hamstrings & Quads', muscleGroups: ['Hips', 'Legs'],
        durationMinutes: 25, difficulty: 'Beginner', isRecoveryDay: false, focus: 'lower', category: 'flexibility_mobility', categoryLabel: 'Flexibility & Mobility',
        exercises: [item('flx-hip-mobility', 3, '45s', 15), item('flx-hamstring-flexibility', 3, '40s each', 15), item('flx-quadriceps-stretching', 2, '35s each', 15)],
      },
      {
        dayOfWeek: 'Thursday', title: 'Spine, Lower Back & Neck Relief', muscleGroups: ['Back', 'Neck'],
        durationMinutes: 22, difficulty: 'Beginner', isRecoveryDay: false, focus: 'upper', category: 'flexibility_mobility', categoryLabel: 'Flexibility & Mobility',
        exercises: [item('flx-lower-back', 3, '60s', 15), item('neck-chin-tuck-stability', 2, '6 holds', 20), item('flx-thoracic-mobility', 2, '8 each', 15)],
      },
      {
        dayOfWeek: 'Friday', title: 'Ankle, Calf & Squat Mobility', muscleGroups: ['Ankles', 'Hips'],
        durationMinutes: 22, difficulty: 'Beginner', isRecoveryDay: false, focus: 'lower', category: 'flexibility_mobility', categoryLabel: 'Flexibility & Mobility',
        exercises: [item('flx-ankle-mobility', 3, '12 each', 15), item('flx-hip-mobility', 3, '45s', 15), item('flx-hamstring-flexibility', 2, '40s each', 15)],
      },
      {
        dayOfWeek: 'Saturday', title: 'Yoga Flow & Deep Relaxation', muscleGroups: ['Mobility'],
        durationMinutes: 30, difficulty: 'Beginner', isRecoveryDay: false, focus: 'full', category: 'flexibility_mobility', categoryLabel: 'Flexibility & Mobility',
        exercises: [item('flx-yoga-mobility-flow', 4, '90s', 20), item('flx-full-body', 2, '60s', 15)],
      },
      {
        dayOfWeek: 'Sunday', title: 'Gentle Walk & Rest', muscleGroups: ['Recovery'],
        durationMinutes: 20, difficulty: 'Beginner', isRecoveryDay: true, focus: 'full', category: 'flexibility_mobility', categoryLabel: 'Flexibility & Mobility',
        exercises: [],
      },
    ]),
  },

  // ================= G. CARDIO & ENDURANCE =================
  {
    id: 'cat-cardio-all',
    categoryId: 'cardio_endurance',
    categoryTitle: 'Cardio & Endurance',
    name: 'Endurance Engine: Running, Cycling, Jump Rope & Stairs',
    goalLabel: 'Cardio & Endurance',
    description: 'Balanced aerobic and threshold conditioning mixing brisk walking, running, cycling, jump rope, and stair climbing.',
    difficulty: 'Intermediate',
    daysPerWeek: 6,
    imageUrl: IMG_FAT,
    focusTags: ['Running & Walking', 'Cycling', 'Jump rope', 'Stair climbing'],
    days: makeDays([
      {
        dayOfWeek: 'Monday', title: 'Steady Running Progression', muscleGroups: ['Cardio'],
        durationMinutes: 35, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'lower', category: 'cardio_endurance', categoryLabel: 'Cardio & Endurance',
        exercises: [item('car-walking', 1, '5 min warm', 15), item('car-running', 1, '25 min steady', 30)],
      },
      {
        dayOfWeek: 'Tuesday', title: 'Cycling Endurance & Tempo', muscleGroups: ['Cardio', 'Quads'],
        durationMinutes: 35, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'lower', category: 'cardio_endurance', categoryLabel: 'Cardio & Endurance',
        exercises: [item('car-cycling', 1, '30 min steady', 30)],
      },
      {
        dayOfWeek: 'Wednesday', title: 'Jump Rope Footwork & Core', muscleGroups: ['Cardio', 'Calves'],
        durationMinutes: 30, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'full', category: 'cardio_endurance', categoryLabel: 'Cardio & Endurance',
        exercises: [item('car-jump-rope', 6, '60s', 30), item('car-high-knees', 4, '40s', 30), item('cal-planks', 3, '45s', 30)],
      },
      {
        dayOfWeek: 'Thursday', title: 'Stair Climbing & Incline Walk', muscleGroups: ['Cardio', 'Glutes'],
        durationMinutes: 35, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'lower', category: 'cardio_endurance', categoryLabel: 'Cardio & Endurance',
        exercises: [item('car-stair-climbing', 4, '4 min steady', 45), item('car-treadmill-incline-walk', 1, '12 min', 30)],
      },
      {
        dayOfWeek: 'Friday', title: 'Rowing & Aerobic Intervals', muscleGroups: ['Cardio', 'Back'],
        durationMinutes: 32, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'full', category: 'cardio_endurance', categoryLabel: 'Cardio & Endurance',
        exercises: [item('car-rowing', 4, '5 min steady', 45), item('car-jumping-jacks', 3, '45s', 30)],
      },
      {
        dayOfWeek: 'Saturday', title: 'Long Aerobic Jog / Walk', muscleGroups: ['Cardio'],
        durationMinutes: 45, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'lower', category: 'cardio_endurance', categoryLabel: 'Cardio & Endurance',
        exercises: [item('car-jogging', 1, '35 min', 30)],
      },
      {
        dayOfWeek: 'Sunday', title: 'Recovery & Leg Stretching', muscleGroups: ['Recovery'],
        durationMinutes: 20, difficulty: 'Beginner', isRecoveryDay: true, focus: 'lower', category: 'cardio_endurance', categoryLabel: 'Cardio & Endurance',
        exercises: [],
      },
    ]),
  },

  // ================= H. FUNCTIONAL FITNESS =================
  {
    id: 'cat-func-all',
    categoryId: 'functional_fitness',
    categoryTitle: 'Functional Fitness',
    name: 'Athletic Conditioning, Balance & Bodyweight Circuits',
    goalLabel: 'Functional Fitness',
    description: 'Improve single-leg stability, lateral agility, rotational core strength, and athletic conditioning.',
    difficulty: 'Intermediate',
    daysPerWeek: 5,
    imageUrl: IMG_HERO,
    focusTags: ['Balance', 'Coordination', 'Athletic conditioning', 'Bodyweight circuits'],
    days: makeDays([
      {
        dayOfWeek: 'Monday', title: 'Balance & Single-Leg Power', muscleGroups: ['Glutes', 'Legs', 'Core'],
        durationMinutes: 35, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'lower', category: 'functional_fitness', categoryLabel: 'Functional Fitness',
        exercises: [item('func-single-leg-balance', 3, '8 reaches each', 30), item('leg-bulgarian-split-squats', 3, '10 each', 60), item('leg-step-ups', 3, '12 each', 45)],
      },
      {
        dayOfWeek: 'Tuesday', title: 'Agility & Coordination Conditioning', muscleGroups: ['Cardio', 'Legs', 'Core'],
        durationMinutes: 35, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'full', category: 'functional_fitness', categoryLabel: 'Functional Fitness',
        exercises: [item('func-agility-skaters', 4, '40s', 35), item('car-shadow-boxing', 4, '90s', 30), item('func-box-jumps', 3, '8', 60)],
      },
      {
        dayOfWeek: 'Wednesday', title: 'Yoga Mobility & Recovery', muscleGroups: ['Recovery'],
        durationMinutes: 20, difficulty: 'Beginner', isRecoveryDay: true, focus: 'full', category: 'functional_fitness', categoryLabel: 'Functional Fitness',
        exercises: [],
      },
      {
        dayOfWeek: 'Thursday', title: 'Functional Strength & Carries', muscleGroups: ['Back', 'Glutes', 'Grip'],
        durationMinutes: 40, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'full', category: 'functional_fitness', categoryLabel: 'Functional Fitness',
        exercises: [item('func-kettlebell-swing', 4, '15', 60), item('arm-farmers-walks', 4, '40s', 60), item('core-pallof-presses', 3, '12 each', 45)],
      },
      {
        dayOfWeek: 'Friday', title: 'Athletic Bodyweight Circuit', muscleGroups: ['Full Body', 'Cardio'],
        durationMinutes: 35, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'full', category: 'functional_fitness', categoryLabel: 'Functional Fitness',
        exercises: [item('cal-burpees', 4, '10', 45), item('cal-pushups', 4, '15', 45), item('car-mountain-climbers', 4, '40s', 35), item('core-bird-dogs', 3, '10 each', 30)],
      },
      {
        dayOfWeek: 'Saturday', title: 'Outdoor Conditioning & Stretch', muscleGroups: ['Cardio', 'Mobility'],
        durationMinutes: 35, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'full', category: 'functional_fitness', categoryLabel: 'Functional Fitness',
        exercises: [item('car-walking', 1, '20 min brisk', 20), item('flx-full-body', 2, '60s', 15)],
      },
      {
        dayOfWeek: 'Sunday', title: 'Active Rest Day', muscleGroups: ['Recovery'],
        durationMinutes: 20, difficulty: 'Beginner', isRecoveryDay: true, focus: 'full', category: 'functional_fitness', categoryLabel: 'Functional Fitness',
        exercises: [],
      },
    ]),
  },

  // ================= I. INDIVIDUAL MUSCLE GROUPS (All 10 dedicated routines) =================
  {
    id: 'cat-ind-chest',
    categoryId: 'individual_muscle',
    categoryTitle: 'Individual Muscle Groups',
    name: 'Chest Specialization (Upper, Mid, Lower & Inner)',
    goalLabel: 'Muscle Focus · Chest',
    description: 'Targeted weekly split emphasizing upper, middle, lower, and inner pectoral development.',
    difficulty: 'Intermediate',
    daysPerWeek: 5,
    imageUrl: IMG_MUSCLE,
    focusTags: ['Chest', 'Upper Chest', 'Lower Chest', 'Inner Chest'],
    days: makeDays([
      {
        dayOfWeek: 'Monday', title: 'Chest Press & Upper Pec Focus', muscleGroups: ['Chest', 'Triceps'],
        durationMinutes: 42, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'upper', category: 'individual_muscle', categoryLabel: 'Chest',
        exercises: [item('chest-bench-press', 4, '8–10', 105), item('chest-incline-db-press', 4, '10–12', 75), item('chest-pec-deck', 3, '12–15', 60)],
      },
      {
        dayOfWeek: 'Tuesday', title: 'Pull & Back Balance', muscleGroups: ['Back', 'Biceps'],
        durationMinutes: 40, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'upper', category: 'individual_muscle', categoryLabel: 'Chest',
        exercises: [item('back-lat-pulldown', 4, '10', 75), item('back-seated-cable-row', 4, '10', 75), item('shd-face-pulls', 3, '15', 45)],
      },
      {
        dayOfWeek: 'Wednesday', title: 'Legs & Core Stability', muscleGroups: ['Legs', 'Abs'],
        durationMinutes: 40, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'lower', category: 'individual_muscle', categoryLabel: 'Chest',
        exercises: [item('leg-goblet-squats', 4, '12', 75), item('str-rdl', 3, '10', 75), item('cal-planks', 3, '45s', 45)],
      },
      {
        dayOfWeek: 'Thursday', title: 'Lower & Inner Chest Detail', muscleGroups: ['Chest', 'Shoulders'],
        durationMinutes: 42, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'upper', category: 'individual_muscle', categoryLabel: 'Chest',
        exercises: [item('cal-dips', 4, '10–12', 75), item('chest-cable-crossover', 4, '12–15', 60), item('chest-diamond-pushups', 3, '12', 60)],
      },
      {
        dayOfWeek: 'Friday', title: 'Shoulders & Arms Balance', muscleGroups: ['Shoulders', 'Arms'],
        durationMinutes: 38, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'upper', category: 'individual_muscle', categoryLabel: 'Chest',
        exercises: [item('str-shoulder-press', 3, '10', 75), item('shd-lateral-raises', 3, '15', 45), item('arm-hammer-curls', 3, '12', 60)],
      },
      {
        dayOfWeek: 'Saturday', title: 'Chest Stretching & Light Cardio', muscleGroups: ['Cardio', 'Mobility'],
        durationMinutes: 30, difficulty: 'Beginner', isRecoveryDay: false, focus: 'full', category: 'individual_muscle', categoryLabel: 'Chest',
        exercises: [item('car-walking', 1, '20 min', 20), item('flx-chest-stretching', 2, '35s each', 15)],
      },
      {
        dayOfWeek: 'Sunday', title: 'Recovery Day', muscleGroups: ['Recovery'],
        durationMinutes: 20, difficulty: 'Beginner', isRecoveryDay: true, focus: 'upper', category: 'individual_muscle', categoryLabel: 'Chest',
        exercises: [],
      },
    ]),
  },
  {
    id: 'cat-ind-back',
    categoryId: 'individual_muscle',
    categoryTitle: 'Individual Muscle Groups',
    name: 'Back Specialization (Lats, Mid-Back & Erectors)',
    goalLabel: 'Muscle Focus · Back',
    description: 'Complete lat width, mid-back thickness, scapular control, and lower-back strength.',
    difficulty: 'Intermediate',
    daysPerWeek: 5,
    imageUrl: IMG_MUSCLE,
    focusTags: ['Back', 'Lats', 'Mid-Back', 'Lower Back'],
    days: makeDays([
      {
        dayOfWeek: 'Monday', title: 'Back Width & Vertical Pull', muscleGroups: ['Back', 'Biceps'],
        durationMinutes: 42, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'upper', category: 'individual_muscle', categoryLabel: 'Back',
        exercises: [item('cal-pullups', 4, '6–10', 90), item('back-lat-pulldown', 4, '10–12', 75), item('back-straight-arm-pulldown', 3, '12–15', 60)],
      },
      {
        dayOfWeek: 'Tuesday', title: 'Chest & Shoulder Balance', muscleGroups: ['Chest', 'Shoulders'],
        durationMinutes: 40, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'upper', category: 'individual_muscle', categoryLabel: 'Back',
        exercises: [item('str-chest-press', 4, '10', 75), item('str-shoulder-press', 3, '10', 75), item('arm-triceps-pushdowns', 3, '12', 60)],
      },
      {
        dayOfWeek: 'Wednesday', title: 'Lower Body & Hinge Power', muscleGroups: ['Legs', 'Glutes'],
        durationMinutes: 42, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'lower', category: 'individual_muscle', categoryLabel: 'Back',
        exercises: [item('cal-squats', 4, '15', 60), item('str-rdl', 4, '10', 90), item('leg-standing-calf-raises', 3, '15', 45)],
      },
      {
        dayOfWeek: 'Thursday', title: 'Back Thickness & Erectors', muscleGroups: ['Back', 'Lower Back'],
        durationMinutes: 45, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'upper', category: 'individual_muscle', categoryLabel: 'Back',
        exercises: [item('back-barbell-row', 4, '8–10', 90), item('back-chest-supported-row', 3, '10–12', 75), item('back-extensions', 3, '12', 60), item('back-reverse-snow-angels', 3, '12', 45)],
      },
      {
        dayOfWeek: 'Friday', title: 'Arms, Rear Delts & Core', muscleGroups: ['Arms', 'Abs'],
        durationMinutes: 38, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'upper', category: 'individual_muscle', categoryLabel: 'Back',
        exercises: [item('shd-face-pulls', 3, '15', 45), item('str-bicep-curls', 3, '12', 60), item('cal-planks', 3, '45s', 45)],
      },
      {
        dayOfWeek: 'Saturday', title: 'Spinal Mobility & Cardio Walk', muscleGroups: ['Cardio', 'Mobility'],
        durationMinutes: 30, difficulty: 'Beginner', isRecoveryDay: false, focus: 'full', category: 'individual_muscle', categoryLabel: 'Back',
        exercises: [item('car-walking', 1, '20 min', 20), item('flx-lower-back', 2, '60s', 15)],
      },
      {
        dayOfWeek: 'Sunday', title: 'Recovery Day', muscleGroups: ['Recovery'],
        durationMinutes: 20, difficulty: 'Beginner', isRecoveryDay: true, focus: 'upper', category: 'individual_muscle', categoryLabel: 'Back',
        exercises: [],
      },
    ]),
  },
  {
    id: 'cat-ind-shoulders',
    categoryId: 'individual_muscle',
    categoryTitle: 'Individual Muscle Groups',
    name: 'Shoulders Specialization (Front, Side, Rear Delts & Traps)',
    goalLabel: 'Muscle Focus · Shoulders',
    description: 'Balanced 3-head deltoid training with rotator cuff and trapezius support.',
    difficulty: 'Intermediate',
    daysPerWeek: 5,
    imageUrl: IMG_STRENGTH,
    focusTags: ['Shoulders', 'Side Delts', 'Rear Delts', 'Rotator Cuff'],
    days: makeDays([
      {
        dayOfWeek: 'Monday', title: 'Overhead Strength & Lateral Width', muscleGroups: ['Shoulders', 'Triceps'],
        durationMinutes: 40, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'upper', category: 'individual_muscle', categoryLabel: 'Shoulders',
        exercises: [item('str-barbell-overhead-press', 4, '6–8', 105), item('shd-lateral-raises', 4, '12–15', 45), item('shd-face-pulls', 3, '15', 45)],
      },
      {
        dayOfWeek: 'Tuesday', title: 'Back & Biceps Support', muscleGroups: ['Back', 'Biceps'],
        durationMinutes: 40, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'upper', category: 'individual_muscle', categoryLabel: 'Shoulders',
        exercises: [item('back-lat-pulldown', 4, '10', 75), item('str-db-row', 3, '10', 75), item('arm-hammer-curls', 3, '12', 60)],
      },
      {
        dayOfWeek: 'Wednesday', title: 'Legs & Core', muscleGroups: ['Legs', 'Abs'],
        durationMinutes: 40, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'lower', category: 'individual_muscle', categoryLabel: 'Shoulders',
        exercises: [item('leg-goblet-squats', 4, '12', 75), item('leg-hip-thrusts', 3, '10', 75), item('core-dead-bugs', 3, '12 each', 40)],
      },
      {
        dayOfWeek: 'Thursday', title: '3D Delts, Rear Delts & Cuff', muscleGroups: ['Shoulders'],
        durationMinutes: 38, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'upper', category: 'individual_muscle', categoryLabel: 'Shoulders',
        exercises: [item('shd-arnold-press', 4, '10', 75), item('shd-rear-delt-fly', 4, '15', 45), item('shd-shrugs', 3, '12', 60), item('shd-external-rotations', 3, '12 each', 30)],
      },
      {
        dayOfWeek: 'Friday', title: 'Chest & Arm Finishers', muscleGroups: ['Chest', 'Arms'],
        durationMinutes: 38, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'upper', category: 'individual_muscle', categoryLabel: 'Shoulders',
        exercises: [item('str-chest-press', 3, '10', 75), item('cal-pushups', 3, '15', 60), item('str-tricep-ext', 3, '12', 60)],
      },
      {
        dayOfWeek: 'Saturday', title: 'Shoulder Mobility & Brisk Walk', muscleGroups: ['Mobility', 'Cardio'],
        durationMinutes: 30, difficulty: 'Beginner', isRecoveryDay: false, focus: 'upper', category: 'individual_muscle', categoryLabel: 'Shoulders',
        exercises: [item('flx-shoulder-mobility', 3, '45s', 15), item('car-walking', 1, '20 min', 20)],
      },
      {
        dayOfWeek: 'Sunday', title: 'Recovery Day', muscleGroups: ['Recovery'],
        durationMinutes: 20, difficulty: 'Beginner', isRecoveryDay: true, focus: 'upper', category: 'individual_muscle', categoryLabel: 'Shoulders',
        exercises: [],
      },
    ]),
  },
  {
    id: 'cat-ind-arms',
    categoryId: 'individual_muscle',
    categoryTitle: 'Individual Muscle Groups',
    name: 'Arms Complete (Biceps, Triceps & Forearms)',
    goalLabel: 'Muscle Focus · Biceps, Triceps & Forearms',
    description: 'Dedicated hypertrophy for biceps peaks, all three triceps heads, and forearm/grip strength.',
    difficulty: 'Intermediate',
    daysPerWeek: 5,
    imageUrl: IMG_MUSCLE,
    focusTags: ['Biceps', 'Triceps', 'Forearms'],
    days: makeDays([
      {
        dayOfWeek: 'Monday', title: 'Biceps & Forearms Peak Day', muscleGroups: ['Biceps', 'Forearms'],
        durationMinutes: 38, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'upper', category: 'individual_muscle', categoryLabel: 'Biceps & Forearms',
        exercises: [item('str-bicep-curls', 4, '10–12', 60), item('arm-incline-db-curls', 3, '10–12', 60), item('arm-hammer-curls', 3, '12', 60), item('arm-wrist-curls', 3, '15', 45), item('arm-reverse-wrist-curls', 3, '15', 45)],
      },
      {
        dayOfWeek: 'Tuesday', title: 'Triceps Mass & Lockout', muscleGroups: ['Triceps'],
        durationMinutes: 36, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'upper', category: 'individual_muscle', categoryLabel: 'Triceps',
        exercises: [item('arm-close-grip-bench', 4, '8–10', 90), item('arm-skull-crushers', 3, '10–12', 60), item('arm-triceps-pushdowns', 4, '12–15', 50), item('str-tricep-ext', 3, '12', 60)],
      },
      {
        dayOfWeek: 'Wednesday', title: 'Legs & Core Foundation', muscleGroups: ['Legs', 'Abs'],
        durationMinutes: 40, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'lower', category: 'individual_muscle', categoryLabel: 'Arms Balance',
        exercises: [item('str-barbell-back-squat', 4, '8', 120), item('str-rdl', 3, '10', 90), item('cal-planks', 3, '45s', 45)],
      },
      {
        dayOfWeek: 'Thursday', title: 'Chest & Back Compounds', muscleGroups: ['Chest', 'Back'],
        durationMinutes: 42, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'upper', category: 'individual_muscle', categoryLabel: 'Arms Balance',
        exercises: [item('chest-bench-press', 3, '8–10', 90), item('cal-chinups', 3, '8', 90), item('back-seated-cable-row', 3, '10', 75)],
      },
      {
        dayOfWeek: 'Friday', title: 'Full Arm & Grip Superset Pump', muscleGroups: ['Biceps', 'Triceps', 'Forearms'],
        durationMinutes: 40, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'upper', category: 'individual_muscle', categoryLabel: 'Biceps, Triceps & Forearms',
        exercises: [item('arm-preacher-curls', 3, '12', 60), item('cal-dips', 3, '12', 75), item('arm-reverse-curls', 3, '12', 45), item('arm-farmers-walks', 3, '40s', 60)],
      },
      {
        dayOfWeek: 'Saturday', title: 'Light Cardio & Mobility', muscleGroups: ['Cardio', 'Mobility'],
        durationMinutes: 30, difficulty: 'Beginner', isRecoveryDay: false, focus: 'full', category: 'individual_muscle', categoryLabel: 'Arms',
        exercises: [item('car-walking', 1, '20 min', 20), item('flx-full-body', 2, '60s', 15)],
      },
      {
        dayOfWeek: 'Sunday', title: 'Recovery Day', muscleGroups: ['Recovery'],
        durationMinutes: 20, difficulty: 'Beginner', isRecoveryDay: true, focus: 'upper', category: 'individual_muscle', categoryLabel: 'Arms',
        exercises: [],
      },
    ]),
  },
  {
    id: 'cat-ind-legs-glutes-calves',
    categoryId: 'individual_muscle',
    categoryTitle: 'Individual Muscle Groups',
    name: 'Legs, Glutes & Calves Complete Split',
    goalLabel: 'Muscle Focus · Legs, Glutes & Calves',
    description: 'Dedicated training for Quadriceps, Hamstrings, Glutes, and Standing/Seated Calf strength.',
    difficulty: 'Intermediate',
    daysPerWeek: 5,
    imageUrl: IMG_STRENGTH,
    focusTags: ['Legs', 'Glutes', 'Calves', 'Quadriceps', 'Hamstrings'],
    days: makeDays([
      {
        dayOfWeek: 'Monday', title: 'Quadriceps & Calves Strength', muscleGroups: ['Quadriceps', 'Calves'],
        durationMinutes: 45, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'lower', category: 'individual_muscle', categoryLabel: 'Legs & Calves',
        exercises: [item('str-barbell-back-squat', 4, '8–10', 120), item('leg-bulgarian-split-squats', 3, '10 each', 75), item('leg-extensions', 3, '15', 60), item('leg-standing-calf-raises', 4, '15', 45)],
      },
      {
        dayOfWeek: 'Tuesday', title: 'Upper Body Push/Pull Maintenance', muscleGroups: ['Chest', 'Back'],
        durationMinutes: 38, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'upper', category: 'individual_muscle', categoryLabel: 'Legs',
        exercises: [item('cal-pushups', 3, '15', 60), item('back-lat-pulldown', 3, '10', 75), item('str-shoulder-press', 3, '10', 75)],
      },
      {
        dayOfWeek: 'Wednesday', title: 'Glutes & Hip Stability Focus', muscleGroups: ['Glutes'],
        durationMinutes: 42, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'lower', category: 'individual_muscle', categoryLabel: 'Glutes',
        exercises: [item('leg-hip-thrusts', 4, '10–12', 90), item('leg-sumo-squats', 3, '12', 75), item('leg-cable-kickbacks', 3, '12 each', 45), item('leg-hip-abduction', 3, '15', 45)],
      },
      {
        dayOfWeek: 'Thursday', title: 'Hip & Hamstring Mobility Recovery', muscleGroups: ['Recovery'],
        durationMinutes: 20, difficulty: 'Beginner', isRecoveryDay: true, focus: 'lower', category: 'individual_muscle', categoryLabel: 'Legs',
        exercises: [],
      },
      {
        dayOfWeek: 'Friday', title: 'Hamstrings, Glutes & Seated Calves', muscleGroups: ['Hamstrings', 'Glutes', 'Calves'],
        durationMinutes: 45, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'lower', category: 'individual_muscle', categoryLabel: 'Legs, Glutes & Calves',
        exercises: [item('str-rdl', 4, '8–10', 90), item('leg-curls', 3, '12', 60), item('leg-glute-lunges', 3, '10 each', 60), item('leg-seated-calf-raises', 4, '15–20', 45)],
      },
      {
        dayOfWeek: 'Saturday', title: 'Stair Conditioning & Ankle Mobility', muscleGroups: ['Cardio', 'Calves', 'Mobility'],
        durationMinutes: 35, difficulty: 'Intermediate', isRecoveryDay: false, focus: 'lower', category: 'individual_muscle', categoryLabel: 'Calves & Conditioning',
        exercises: [item('car-stair-climbing', 3, '4 min', 45), item('leg-single-leg-calf-raises', 3, '15 each', 45), item('flx-ankle-mobility', 2, '12 each', 15)],
      },
      {
        dayOfWeek: 'Sunday', title: 'Active Recovery Day', muscleGroups: ['Recovery'],
        durationMinutes: 20, difficulty: 'Beginner', isRecoveryDay: true, focus: 'lower', category: 'individual_muscle', categoryLabel: 'Legs',
        exercises: [],
      },
    ]),
  },
];
