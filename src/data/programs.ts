import { DayOfWeek, WorkoutDaySchedule, WorkoutProgram } from '../types/fitness';

export const DAYS_OF_WEEK: DayOfWeek[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

function mkEx(exerciseId: string, sets: number, reps: string, restSeconds = 60) {
  return {
    instanceId: `${exerciseId}-${Math.random().toString(36).slice(2, 8)}`,
    exerciseId,
    sets,
    reps,
    restSeconds,
  };
}

export const WORKOUT_PROGRAMS: WorkoutProgram[] = [
  {
    id: 'prog-7day-split',
    name: '7-Day Classic Split',
    goalLabel: 'Muscle, Strength & Recovery',
    description:
      'Structured 7-day training rotation balancing Chest, Back, Legs, Shoulders, Arms, Core, and Active Recovery across barbells, dumbbells, cables, machines, and calisthenics.',
    difficulty: 'Intermediate',
    daysPerWeek: 6,
    imageUrl: '/src/assets/images/hero_athletic_training_1796400097708.jpg',
    days: [
      {
        dayOfWeek: 'Monday',
        title: 'Chest + Triceps',
        muscleGroups: ['Chest', 'Triceps', 'Upper Chest'],
        durationMinutes: 50,
        difficulty: 'Intermediate',
        isRecoveryDay: false,
        exercises: [
          mkEx('chest-bench-press', 4, '8-10', 90),
          mkEx('chest-incline-db-press', 3, '10-12', 75),
          mkEx('chest-cable-crossover', 3, '12-15', 60),
          mkEx('cal-dips', 3, '8-12', 75),
          mkEx('arm-triceps-pushdowns', 3, '12-15', 60),
          mkEx('str-tricep-ext', 3, '10-12', 60),
        ],
      },
      {
        dayOfWeek: 'Tuesday',
        title: 'Back + Biceps',
        muscleGroups: ['Back', 'Lats', 'Biceps'],
        durationMinutes: 50,
        difficulty: 'Intermediate',
        isRecoveryDay: false,
        exercises: [
          mkEx('cal-pullups', 4, '6-10', 90),
          mkEx('back-lat-pulldown', 3, '10-12', 75),
          mkEx('back-seated-cable-row', 3, '10-12', 75),
          mkEx('str-db-row', 3, '10-12', 60),
          mkEx('str-bicep-curls', 3, '10-12', 60),
          mkEx('arm-hammer-curls', 3, '12', 60),
        ],
      },
      {
        dayOfWeek: 'Wednesday',
        title: 'Legs + Abs',
        muscleGroups: ['Quadriceps', 'Hamstrings', 'Calves', 'Abs'],
        durationMinutes: 55,
        difficulty: 'Intermediate',
        isRecoveryDay: false,
        exercises: [
          mkEx('cal-squats', 4, '10-12', 90),
          mkEx('str-rdl', 3, '10', 90),
          mkEx('mach-leg-press', 3, '12', 75),
          mkEx('leg-extensions', 3, '12-15', 60),
          mkEx('leg-standing-calf-raises', 4, '15', 45),
          mkEx('cal-leg-raises', 3, '12-15', 45),
          mkEx('cal-planks', 3, '60s', 45),
        ],
      },
      {
        dayOfWeek: 'Thursday',
        title: 'Shoulders + Traps',
        muscleGroups: ['Shoulders', 'Front Delts', 'Side Delts', 'Trapezius'],
        durationMinutes: 45,
        difficulty: 'Intermediate',
        isRecoveryDay: false,
        exercises: [
          mkEx('str-shoulder-press', 4, '8-10', 90),
          mkEx('shd-lateral-raises', 4, '12-15', 60),
          mkEx('shd-face-pulls', 3, '15', 60),
          mkEx('mach-rear-delt-fly', 3, '12-15', 60),
          mkEx('shd-shrugs', 4, '12-15', 60),
        ],
      },
      {
        dayOfWeek: 'Friday',
        title: 'Chest + Back',
        muscleGroups: ['Chest', 'Back', 'Upper Back'],
        durationMinutes: 50,
        difficulty: 'Intermediate',
        isRecoveryDay: false,
        exercises: [
          mkEx('mach-chest-press', 3, '10-12', 75),
          mkEx('back-barbell-row', 4, '8-10', 90),
          mkEx('chest-fly', 3, '12-15', 60),
          mkEx('back-close-grip-pulldown', 3, '10-12', 75),
          mkEx('cal-pushups', 3, '15', 60),
        ],
      },
      {
        dayOfWeek: 'Saturday',
        title: 'Arms + Core',
        muscleGroups: ['Biceps', 'Triceps', 'Forearms', 'Core'],
        durationMinutes: 45,
        difficulty: 'Intermediate',
        isRecoveryDay: false,
        exercises: [
          mkEx('arm-close-grip-bench', 3, '8-10', 75),
          mkEx('arm-incline-db-curls', 3, '10-12', 60),
          mkEx('arm-skull-crushers', 3, '10-12', 60),
          mkEx('arm-cable-curls', 3, '12-15', 60),
          mkEx('core-crunches', 3, '15-20', 45),
          mkEx('str-russian-twists', 3, '20', 45),
        ],
      },
      {
        dayOfWeek: 'Sunday',
        title: 'Active Recovery',
        muscleGroups: ['Recovery', 'Mobility', 'Light Cardio'],
        durationMinutes: 25,
        difficulty: 'Beginner',
        isRecoveryDay: true,
        exercises: [
          mkEx('car-walking', 1, '20 min', 0),
          mkEx('flx-full-body', 2, '45s', 15),
        ],
      },
    ],
  },
  {
    id: 'prog-beginner',
    name: 'Beginner Fitness Foundation',
    goalLabel: 'General Fitness & Habit',
    description:
      'Balanced 3-day full-body foundation paired with brisk walking and guided mobility recovery.',
    difficulty: 'Beginner',
    daysPerWeek: 4,
    imageUrl: '/src/assets/images/hero_athletic_training_1796400097708.jpg',
    days: [
      {
        dayOfWeek: 'Monday',
        title: 'Full-Body Foundation A',
        muscleGroups: ['Legs', 'Chest', 'Core'],
        durationMinutes: 30,
        difficulty: 'Beginner',
        isRecoveryDay: false,
        exercises: [
          mkEx('cal-squats', 3, '12', 60),
          mkEx('cal-pushups', 3, '8', 60),
          mkEx('str-db-row', 3, '10', 60),
          mkEx('cal-planks', 3, '30s', 45),
        ],
      },
      {
        dayOfWeek: 'Tuesday',
        title: 'Active Walk & Mobility',
        muscleGroups: ['Cardio', 'Hips'],
        durationMinutes: 25,
        difficulty: 'Beginner',
        isRecoveryDay: false,
        exercises: [
          mkEx('car-walking', 1, '20 min', 0),
          mkEx('flx-hip-mobility', 2, '45s', 15),
        ],
      },
      {
        dayOfWeek: 'Wednesday',
        title: 'Recovery & Rest',
        muscleGroups: ['Recovery'],
        durationMinutes: 15,
        difficulty: 'Beginner',
        isRecoveryDay: true,
        exercises: [],
      },
      {
        dayOfWeek: 'Thursday',
        title: 'Full-Body Foundation B',
        muscleGroups: ['Legs', 'Shoulders', 'Core'],
        durationMinutes: 30,
        difficulty: 'Beginner',
        isRecoveryDay: false,
        exercises: [
          mkEx('cal-lunges', 3, '10 each', 60),
          mkEx('str-shoulder-press', 3, '10', 60),
          mkEx('cal-leg-raises', 3, '10', 45),
          mkEx('flx-lower-back', 2, '60s', 15),
        ],
      },
      {
        dayOfWeek: 'Friday',
        title: 'Recovery & Stretching',
        muscleGroups: ['Flexibility'],
        durationMinutes: 20,
        difficulty: 'Beginner',
        isRecoveryDay: true,
        exercises: [mkEx('flx-full-body', 2, '45s', 15)],
      },
      {
        dayOfWeek: 'Saturday',
        title: 'Weekend Strength & Core',
        muscleGroups: ['Full Body'],
        durationMinutes: 35,
        difficulty: 'Beginner',
        isRecoveryDay: false,
        exercises: [
          mkEx('cal-squats', 3, '15', 60),
          mkEx('cal-pushups', 3, '10', 60),
          mkEx('str-russian-twists', 3, '16', 45),
        ],
      },
      {
        dayOfWeek: 'Sunday',
        title: 'Full Rest Day',
        muscleGroups: ['Recovery'],
        durationMinutes: 0,
        difficulty: 'Beginner',
        isRecoveryDay: true,
        exercises: [],
      },
    ],
  },
  {
    id: 'prog-fat-loss',
    name: 'Metabolic Fat Loss',
    goalLabel: 'Fat Loss & Conditioning',
    description:
      'High-output bodyweight circuits combined with steady-state cardio to maximize calorie burn while preserving lean muscle.',
    difficulty: 'Intermediate',
    daysPerWeek: 5,
    imageUrl: '/src/assets/images/program_cardio_1796400097705.jpg',
    days: [
      {
        dayOfWeek: 'Monday',
        title: 'Metabolic Circuit A',
        muscleGroups: ['Full Body', 'Cardio'],
        durationMinutes: 35,
        difficulty: 'Intermediate',
        isRecoveryDay: false,
        exercises: [
          mkEx('cal-squats', 4, '15', 45),
          mkEx('cal-pushups', 4, '12', 45),
          mkEx('car-mountain-climbers', 4, '40s', 35),
          mkEx('cal-burpees', 3, '10', 60),
        ],
      },
      {
        dayOfWeek: 'Tuesday',
        title: 'Endurance Cardio',
        muscleGroups: ['Cardio'],
        durationMinutes: 30,
        difficulty: 'Intermediate',
        isRecoveryDay: false,
        exercises: [
          mkEx('car-running', 1, '25 min', 0),
          mkEx('flx-hip-mobility', 2, '45s', 15),
        ],
      },
      {
        dayOfWeek: 'Wednesday',
        title: 'Upper & Core Burn',
        muscleGroups: ['Chest', 'Back', 'Core'],
        durationMinutes: 35,
        difficulty: 'Intermediate',
        isRecoveryDay: false,
        exercises: [
          mkEx('cal-chinups', 3, '6', 75),
          mkEx('cal-dips', 3, '10', 60),
          mkEx('cal-planks', 3, '60s', 40),
          mkEx('cal-leg-raises', 3, '12', 40),
        ],
      },
      {
        dayOfWeek: 'Thursday',
        title: 'Active Recovery Walk',
        muscleGroups: ['Recovery'],
        durationMinutes: 25,
        difficulty: 'Beginner',
        isRecoveryDay: true,
        exercises: [
          mkEx('car-walking', 1, '20 min', 0),
          mkEx('flx-full-body', 1, '45s', 15),
        ],
      },
      {
        dayOfWeek: 'Friday',
        title: 'Jump Rope & Lower Body',
        muscleGroups: ['Legs', 'Conditioning'],
        durationMinutes: 35,
        difficulty: 'Intermediate',
        isRecoveryDay: false,
        exercises: [
          mkEx('car-jump-rope', 4, '60s', 40),
          mkEx('cal-lunges', 3, '12 each', 50),
          mkEx('str-rdl', 3, '12', 60),
          mkEx('str-russian-twists', 3, '20', 40),
        ],
      },
      {
        dayOfWeek: 'Saturday',
        title: 'Cycling Flush',
        muscleGroups: ['Cardio'],
        durationMinutes: 30,
        difficulty: 'Beginner',
        isRecoveryDay: false,
        exercises: [mkEx('car-cycling', 1, '30 min', 0)],
      },
      {
        dayOfWeek: 'Sunday',
        title: 'Rest & Mobility',
        muscleGroups: ['Recovery'],
        durationMinutes: 15,
        difficulty: 'Beginner',
        isRecoveryDay: true,
        exercises: [mkEx('flx-lower-back', 2, '60s', 15)],
      },
    ],
  },
  {
    id: 'prog-muscle',
    name: 'Hypertrophy Muscle Builder',
    goalLabel: 'Build Muscle',
    description:
      'Upper/Lower split targeting progressive volume across chest, back, shoulders, arms, and legs.',
    difficulty: 'Intermediate',
    daysPerWeek: 4,
    imageUrl: '/src/assets/images/program_strength_1796400097797.jpg',
    days: [
      {
        dayOfWeek: 'Monday',
        title: 'Upper Body Push & Pull',
        muscleGroups: ['Chest', 'Back', 'Shoulders'],
        durationMinutes: 45,
        difficulty: 'Intermediate',
        isRecoveryDay: false,
        exercises: [
          mkEx('str-chest-press', 4, '10', 75),
          mkEx('str-db-row', 4, '12', 75),
          mkEx('str-shoulder-press', 3, '10', 75),
          mkEx('cal-dips', 3, '10', 75),
        ],
      },
      {
        dayOfWeek: 'Tuesday',
        title: 'Lower Body Strength',
        muscleGroups: ['Legs', 'Core'],
        durationMinutes: 40,
        difficulty: 'Intermediate',
        isRecoveryDay: false,
        exercises: [
          mkEx('cal-squats', 4, '15', 75),
          mkEx('str-rdl', 4, '10', 90),
          mkEx('cal-lunges', 3, '12 each', 60),
          mkEx('cal-leg-raises', 3, '15', 45),
        ],
      },
      {
        dayOfWeek: 'Wednesday',
        title: 'Recovery & Mobility',
        muscleGroups: ['Flexibility'],
        durationMinutes: 20,
        difficulty: 'Beginner',
        isRecoveryDay: true,
        exercises: [
          mkEx('flx-shoulder-mobility', 2, '10', 20),
          mkEx('flx-hip-mobility', 2, '45s', 15),
        ],
      },
      {
        dayOfWeek: 'Thursday',
        title: 'Arms, Back & Shoulders',
        muscleGroups: ['Back', 'Biceps', 'Triceps'],
        durationMinutes: 45,
        difficulty: 'Intermediate',
        isRecoveryDay: false,
        exercises: [
          mkEx('cal-chinups', 4, '8', 90),
          mkEx('str-shoulder-press', 3, '12', 60),
          mkEx('str-bicep-curls', 3, '12', 60),
          mkEx('str-tricep-ext', 3, '12', 60),
        ],
      },
      {
        dayOfWeek: 'Friday',
        title: 'Lower & Core Hypertrophy',
        muscleGroups: ['Legs', 'Core'],
        durationMinutes: 40,
        difficulty: 'Intermediate',
        isRecoveryDay: false,
        exercises: [
          mkEx('cal-lunges', 4, '12 each', 60),
          mkEx('str-rdl', 3, '12', 75),
          mkEx('cal-planks', 3, '60s', 45),
          mkEx('str-russian-twists', 3, '20', 45),
        ],
      },
      {
        dayOfWeek: 'Saturday',
        title: 'Light Cardio Walk',
        muscleGroups: ['Cardio'],
        durationMinutes: 30,
        difficulty: 'Beginner',
        isRecoveryDay: true,
        exercises: [mkEx('car-walking', 1, '30 min', 0)],
      },
      {
        dayOfWeek: 'Sunday',
        title: 'Complete Rest',
        muscleGroups: ['Recovery'],
        durationMinutes: 0,
        difficulty: 'Beginner',
        isRecoveryDay: true,
        exercises: [],
      },
    ],
  },
  {
    id: 'prog-calisthenics',
    name: 'Calisthenics Mastery',
    goalLabel: 'Master Calisthenics',
    description:
      'Skill-focused bodyweight progression building strict pull-ups, chin-ups, dips, push-ups, and core control.',
    difficulty: 'Intermediate',
    daysPerWeek: 5,
    imageUrl: '/src/assets/images/program_calisthenics_1796400096666.jpg',
    days: [
      {
        dayOfWeek: 'Monday',
        title: 'Upper Push & Core',
        muscleGroups: ['Chest', 'Triceps', 'Core'],
        durationMinutes: 40,
        difficulty: 'Intermediate',
        isRecoveryDay: false,
        exercises: [
          mkEx('cal-pushups', 4, '15', 60),
          mkEx('cal-dips', 4, '8', 90),
          mkEx('cal-planks', 3, '60s', 45),
          mkEx('cal-leg-raises', 3, '12', 45),
        ],
      },
      {
        dayOfWeek: 'Tuesday',
        title: 'Upper Pull Focus',
        muscleGroups: ['Back', 'Biceps'],
        durationMinutes: 40,
        difficulty: 'Intermediate',
        isRecoveryDay: false,
        exercises: [
          mkEx('cal-pullups', 4, '6', 90),
          mkEx('cal-chinups', 3, '8', 90),
          mkEx('flx-shoulder-mobility', 2, '10', 20),
        ],
      },
      {
        dayOfWeek: 'Wednesday',
        title: 'Mobility & Recovery',
        muscleGroups: ['Flexibility'],
        durationMinutes: 20,
        difficulty: 'Beginner',
        isRecoveryDay: true,
        exercises: [
          mkEx('flx-full-body', 2, '45s', 15),
          mkEx('flx-lower-back', 2, '60s', 15),
        ],
      },
      {
        dayOfWeek: 'Thursday',
        title: 'Legs & Explosiveness',
        muscleGroups: ['Legs', 'Conditioning'],
        durationMinutes: 35,
        difficulty: 'Intermediate',
        isRecoveryDay: false,
        exercises: [
          mkEx('cal-squats', 4, '20', 60),
          mkEx('cal-lunges', 4, '12 each', 60),
          mkEx('cal-burpees', 3, '12', 60),
        ],
      },
      {
        dayOfWeek: 'Friday',
        title: 'Full Calisthenics Flow',
        muscleGroups: ['Full Body'],
        durationMinutes: 45,
        difficulty: 'Advanced',
        isRecoveryDay: false,
        exercises: [
          mkEx('cal-chinups', 4, '8', 90),
          mkEx('cal-dips', 4, '10', 75),
          mkEx('cal-pushups', 3, '15', 60),
          mkEx('cal-planks', 3, '90s', 45),
        ],
      },
      {
        dayOfWeek: 'Saturday',
        title: 'Jump Rope & Hip Flow',
        muscleGroups: ['Cardio', 'Hips'],
        durationMinutes: 25,
        difficulty: 'Beginner',
        isRecoveryDay: false,
        exercises: [
          mkEx('car-jump-rope', 4, '60s', 45),
          mkEx('flx-hip-mobility', 2, '45s', 15),
        ],
      },
      {
        dayOfWeek: 'Sunday',
        title: 'Rest Day',
        muscleGroups: ['Recovery'],
        durationMinutes: 0,
        difficulty: 'Beginner',
        isRecoveryDay: true,
        exercises: [],
      },
    ],
  },
  {
    id: 'prog-strength',
    name: 'Full-Body Strength',
    goalLabel: 'Improve Strength',
    description:
      'Compound multi-joint training 3–4 days weekly focused on progressive force production and posture stability.',
    difficulty: 'Intermediate',
    daysPerWeek: 4,
    imageUrl: '/src/assets/images/program_strength_1796400097797.jpg',
    days: [
      {
        dayOfWeek: 'Monday',
        title: 'Compound Strength A',
        muscleGroups: ['Legs', 'Chest', 'Back'],
        durationMinutes: 45,
        difficulty: 'Intermediate',
        isRecoveryDay: false,
        exercises: [
          mkEx('cal-squats', 4, '12', 75),
          mkEx('str-chest-press', 4, '8', 90),
          mkEx('str-db-row', 4, '10', 75),
          mkEx('cal-planks', 3, '60s', 45),
        ],
      },
      {
        dayOfWeek: 'Tuesday',
        title: 'Mobility & Recovery',
        muscleGroups: ['Flexibility'],
        durationMinutes: 20,
        difficulty: 'Beginner',
        isRecoveryDay: true,
        exercises: [mkEx('flx-hip-mobility', 2, '45s', 15)],
      },
      {
        dayOfWeek: 'Wednesday',
        title: 'Compound Strength B',
        muscleGroups: ['Hamstrings', 'Shoulders', 'Back'],
        durationMinutes: 45,
        difficulty: 'Intermediate',
        isRecoveryDay: false,
        exercises: [
          mkEx('str-rdl', 4, '8', 90),
          mkEx('str-shoulder-press', 4, '8', 90),
          mkEx('cal-pullups', 3, '6', 90),
          mkEx('cal-leg-raises', 3, '12', 45),
        ],
      },
      {
        dayOfWeek: 'Thursday',
        title: 'Recovery Walk',
        muscleGroups: ['Recovery'],
        durationMinutes: 25,
        difficulty: 'Beginner',
        isRecoveryDay: true,
        exercises: [mkEx('car-walking', 1, '25 min', 0)],
      },
      {
        dayOfWeek: 'Friday',
        title: 'Compound Strength C',
        muscleGroups: ['Full Body'],
        durationMinutes: 45,
        difficulty: 'Intermediate',
        isRecoveryDay: false,
        exercises: [
          mkEx('cal-lunges', 3, '12 each', 75),
          mkEx('cal-dips', 3, '10', 75),
          mkEx('cal-chinups', 3, '8', 90),
          mkEx('str-bicep-curls', 3, '10', 60),
        ],
      },
      {
        dayOfWeek: 'Saturday',
        title: 'Aerobic & Mobility',
        muscleGroups: ['Cardio', 'Flexibility'],
        durationMinutes: 30,
        difficulty: 'Beginner',
        isRecoveryDay: false,
        exercises: [
          mkEx('car-cycling', 1, '20 min', 0),
          mkEx('flx-full-body', 2, '45s', 15),
        ],
      },
      {
        dayOfWeek: 'Sunday',
        title: 'Rest Day',
        muscleGroups: ['Recovery'],
        durationMinutes: 0,
        difficulty: 'Beginner',
        isRecoveryDay: true,
        exercises: [],
      },
    ],
  },
  {
    id: 'prog-cardio',
    name: 'Cardio & Endurance',
    goalLabel: 'Cardiovascular Endurance',
    description:
      'Structured aerobic base building, interval conditioning, and lower-body resilience.',
    difficulty: 'Beginner',
    daysPerWeek: 5,
    imageUrl: '/src/assets/images/program_mobility_1796400098260.jpg',
    days: [
      {
        dayOfWeek: 'Monday',
        title: 'Steady Aerobic Run',
        muscleGroups: ['Cardio'],
        durationMinutes: 30,
        difficulty: 'Intermediate',
        isRecoveryDay: false,
        exercises: [
          mkEx('car-running', 1, '25 min', 0),
          mkEx('flx-hip-mobility', 2, '45s', 15),
        ],
      },
      {
        dayOfWeek: 'Tuesday',
        title: 'Core & Bodyweight Conditioning',
        muscleGroups: ['Core', 'Full Body'],
        durationMinutes: 30,
        difficulty: 'Beginner',
        isRecoveryDay: false,
        exercises: [
          mkEx('car-mountain-climbers', 3, '40s', 40),
          mkEx('cal-squats', 3, '15', 45),
          mkEx('cal-planks', 3, '45s', 40),
        ],
      },
      {
        dayOfWeek: 'Wednesday',
        title: 'Cycling Endurance',
        muscleGroups: ['Cardio', 'Legs'],
        durationMinutes: 35,
        difficulty: 'Beginner',
        isRecoveryDay: false,
        exercises: [mkEx('car-cycling', 1, '35 min', 0)],
      },
      {
        dayOfWeek: 'Thursday',
        title: 'Recovery & Stretching',
        muscleGroups: ['Recovery'],
        durationMinutes: 20,
        difficulty: 'Beginner',
        isRecoveryDay: true,
        exercises: [
          mkEx('flx-full-body', 2, '45s', 15),
          mkEx('flx-lower-back', 2, '60s', 15),
        ],
      },
      {
        dayOfWeek: 'Friday',
        title: 'Jump Rope Intervals',
        muscleGroups: ['Cardio', 'Conditioning'],
        durationMinutes: 25,
        difficulty: 'Intermediate',
        isRecoveryDay: false,
        exercises: [
          mkEx('car-jump-rope', 5, '60s', 45),
          mkEx('cal-burpees', 3, '10', 60),
        ],
      },
      {
        dayOfWeek: 'Saturday',
        title: 'Long Brisk Walk',
        muscleGroups: ['Cardio'],
        durationMinutes: 40,
        difficulty: 'Beginner',
        isRecoveryDay: false,
        exercises: [mkEx('car-walking', 1, '40 min', 0)],
      },
      {
        dayOfWeek: 'Sunday',
        title: 'Rest Day',
        muscleGroups: ['Recovery'],
        durationMinutes: 0,
        difficulty: 'Beginner',
        isRecoveryDay: true,
        exercises: [],
      },
    ],
  },
];

export function scaleProgramForDifficulty(
  program: WorkoutProgram,
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
): WorkoutProgram {
  if (program.difficulty === difficulty) return program;
  const setDelta = difficulty === 'Beginner' ? -1 : difficulty === 'Advanced' ? 1 : 0;
  const restDelta = difficulty === 'Beginner' ? 15 : difficulty === 'Advanced' ? -10 : 0;

  return {
    ...program,
    id: `${program.id}-${difficulty.toLowerCase()}`,
    difficulty,
    days: program.days.map((d) => ({
      ...d,
      difficulty,
      durationMinutes: d.isRecoveryDay
        ? d.durationMinutes
        : Math.max(20, d.durationMinutes + (difficulty === 'Beginner' ? -8 : 8)),
      exercises: d.exercises.map((ex) => ({
        ...ex,
        sets: Math.max(2, Math.min(6, ex.sets + setDelta)),
        restSeconds: ex.restSeconds > 0 ? Math.max(25, ex.restSeconds + restDelta) : 0,
      })),
    })),
  };
}

export function buildInitialScheduleFromProgram(program: WorkoutProgram): WorkoutDaySchedule[] {
  const now = new Date().toISOString();
  return program.days.map((d) => {
    const defaultWarmup = d.isRecoveryDay
      ? []
      : [
          mkEx(
            d.muscleGroups.some((m) =>
              ['Legs', 'Quadriceps', 'Hamstrings', 'Glutes', 'Calves'].includes(m)
            )
              ? 'flx-hip-mobility'
              : 'flx-shoulder-mobility',
            1,
            '45s flow',
            10
          ),
        ];
    const defaultCooldown = [
      mkEx(d.isRecoveryDay ? 'flx-yoga-mobility-flow' : 'flx-full-body', 1, '60s flow', 10),
    ];

    return {
      ...d,
      id: d.dayOfWeek,
      warmupExercises: (d.warmupExercises ?? defaultWarmup).map((ex) => ({
        ...ex,
        phase: 'warmup',
        instanceId: `${ex.exerciseId}-wu-${Math.random().toString(36).slice(2, 8)}`,
      })),
      exercises: d.exercises.map((ex) => ({
        ...ex,
        phase: 'main',
        instanceId: `${ex.exerciseId}-${Math.random().toString(36).slice(2, 8)}`,
      })),
      cooldownExercises: (d.cooldownExercises ?? defaultCooldown).map((ex) => ({
        ...ex,
        phase: 'cooldown',
        instanceId: `${ex.exerciseId}-cd-${Math.random().toString(36).slice(2, 8)}`,
      })),
      updatedAt: now,
    };
  });
}
