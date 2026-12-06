import { MajorMuscleCategory, MuscleId } from '../types/fitness';

export interface MuscleDefinition {
  id: MuscleId;
  name: string;
  majorGroup: MajorMuscleCategory;
  classification: 'Major' | 'Minor';
  bodySide: 'front' | 'back' | 'both';
  recoveryHours: number;
  description: string;
}

export const MUSCLE_TAXONOMY: MuscleDefinition[] = [
  // CHEST
  {
    id: 'upper_chest',
    name: 'Upper Chest (Clavicular Pecs)',
    majorGroup: 'Chest',
    classification: 'Minor',
    bodySide: 'front',
    recoveryHours: 48,
    description: 'Upper portion of the pectoralis major targeted by incline pressing and upward fly angles.',
  },
  {
    id: 'mid_chest',
    name: 'Middle Chest (Sternal Pecs)',
    majorGroup: 'Chest',
    classification: 'Major',
    bodySide: 'front',
    recoveryHours: 48,
    description: 'Primary horizontal pushing muscle mass of the chest.',
  },
  {
    id: 'lower_chest',
    name: 'Lower Chest',
    majorGroup: 'Chest',
    classification: 'Minor',
    bodySide: 'front',
    recoveryHours: 48,
    description: 'Lower costal fibers emphasized by chest dips, decline presses, and high-to-low crossovers.',
  },
  {
    id: 'inner_chest',
    name: 'Inner Chest Emphasis',
    majorGroup: 'Chest',
    classification: 'Minor',
    bodySide: 'front',
    recoveryHours: 48,
    description: 'Peak adduction tension across the sternum via close-grip presses, crossovers, and diamond push-ups.',
  },

  // BACK
  {
    id: 'lats',
    name: 'Lats (Latissimus Dorsi)',
    majorGroup: 'Back',
    classification: 'Major',
    bodySide: 'back',
    recoveryHours: 48,
    description: 'Broadest back muscles driving vertical pulling, pull-ups, and shoulder extension.',
  },
  {
    id: 'upper_back',
    name: 'Upper Back (Rhomboids & Rear Scapula)',
    majorGroup: 'Back',
    classification: 'Major',
    bodySide: 'back',
    recoveryHours: 48,
    description: 'Scapular retractors supporting posture, horizontal rows, and shoulder health.',
  },
  {
    id: 'mid_back',
    name: 'Middle Back',
    majorGroup: 'Back',
    classification: 'Major',
    bodySide: 'back',
    recoveryHours: 48,
    description: 'Mid-thoracic pulling musculature built through seated rows, T-bar rows, and chest-supported rows.',
  },
  {
    id: 'lower_back',
    name: 'Lower Back',
    majorGroup: 'Back',
    classification: 'Minor',
    bodySide: 'back',
    recoveryHours: 48,
    description: 'Lumbar stabilizers protecting the spine during hinges, squats, and back extensions.',
  },
  {
    id: 'spinal_erectors',
    name: 'Spinal Erectors (Erector Spinae)',
    majorGroup: 'Back',
    classification: 'Minor',
    bodySide: 'back',
    recoveryHours: 48,
    description: 'Deep paraspinal columns running along the spine for extension and upright posture.',
  },

  // SHOULDERS
  {
    id: 'front_delts',
    name: 'Front Deltoids',
    majorGroup: 'Shoulders',
    classification: 'Major',
    bodySide: 'front',
    recoveryHours: 48,
    description: 'Anterior shoulder heads assisting overhead pressing, front raises, and push-ups.',
  },
  {
    id: 'side_delts',
    name: 'Side (Lateral) Deltoids',
    majorGroup: 'Shoulders',
    classification: 'Minor',
    bodySide: 'front',
    recoveryHours: 36,
    description: 'Lateral shoulder cap creating shoulder width via lateral raises and upright rows.',
  },
  {
    id: 'rear_delts',
    name: 'Rear Deltoids',
    majorGroup: 'Shoulders',
    classification: 'Minor',
    bodySide: 'back',
    recoveryHours: 36,
    description: 'Posterior shoulder head balancing pressing volume and stabilizing shoulder rotation.',
  },
  {
    id: 'rotator_cuff',
    name: 'Rotator Cuff',
    majorGroup: 'Shoulders',
    classification: 'Minor',
    bodySide: 'back',
    recoveryHours: 24,
    description: 'Small stabilizing cuff muscles protecting the shoulder joint through external rotation and Y-T-W raises.',
  },
  {
    id: 'trapezius',
    name: 'Trapezius',
    majorGroup: 'Shoulders',
    classification: 'Major',
    bodySide: 'back',
    recoveryHours: 48,
    description: 'Upper, middle, and lower traps elevating and stabilizing the shoulder girdle.',
  },

  // ARMS
  {
    id: 'biceps',
    name: 'Biceps (Brachii & Brachialis)',
    majorGroup: 'Arms',
    classification: 'Major',
    bodySide: 'front',
    recoveryHours: 36,
    description: 'Elbow flexors and forearm supinators trained via curls and chin-ups.',
  },
  {
    id: 'triceps',
    name: 'Triceps Brachii',
    majorGroup: 'Arms',
    classification: 'Major',
    bodySide: 'back',
    recoveryHours: 36,
    description: 'Three-headed elbow extensor driving lockout strength on presses, dips, and extensions.',
  },
  {
    id: 'forearms',
    name: 'Forearms & Grip',
    majorGroup: 'Arms',
    classification: 'Minor',
    bodySide: 'both',
    recoveryHours: 24,
    description: 'Wrist flexors, extensors, brachioradialis, and finger grip endurance.',
  },

  // LEGS
  {
    id: 'quadriceps',
    name: 'Quadriceps',
    majorGroup: 'Legs',
    classification: 'Major',
    bodySide: 'front',
    recoveryHours: 48,
    description: 'Four-muscle anterior thigh group powering squats, lunges, and knee extension.',
  },
  {
    id: 'hamstrings',
    name: 'Hamstrings',
    majorGroup: 'Legs',
    classification: 'Major',
    bodySide: 'back',
    recoveryHours: 48,
    description: 'Posterior thigh muscles driving hip extension, hinges, and knee flexion.',
  },
  {
    id: 'glutes',
    name: 'Glutes (Maximus & Medius)',
    majorGroup: 'Legs',
    classification: 'Major',
    bodySide: 'back',
    recoveryHours: 48,
    description: 'Primary hip extensors and pelvic stabilizers powering hip thrusts, squats, and sprints.',
  },
  {
    id: 'calves',
    name: 'Calves (Gastrocnemius & Soleus)',
    majorGroup: 'Legs',
    classification: 'Minor',
    bodySide: 'back',
    recoveryHours: 24,
    description: 'Lower-leg plantar flexors supporting ankle stiffness, jumps, and running.',
  },
  {
    id: 'adductors',
    name: 'Hip Adductors (Inner Thigh)',
    majorGroup: 'Legs',
    classification: 'Minor',
    bodySide: 'front',
    recoveryHours: 36,
    description: 'Inner thigh stabilizers controlling squat depth and lateral hip stability.',
  },
  {
    id: 'abductors',
    name: 'Hip Abductors (Outer Hip)',
    majorGroup: 'Legs',
    classification: 'Minor',
    bodySide: 'both',
    recoveryHours: 36,
    description: 'Glute medius/minimus and outer hip muscles preventing knee valgus.',
  },

  // CORE & ABS
  {
    id: 'upper_abs',
    name: 'Upper Abs (Rectus Abdominis)',
    majorGroup: 'Core & Abs',
    classification: 'Major',
    bodySide: 'front',
    recoveryHours: 24,
    description: 'Upper abdominal wall emphasized by spinal flexion movements like crunches.',
  },
  {
    id: 'lower_abs',
    name: 'Lower Abs',
    majorGroup: 'Core & Abs',
    classification: 'Minor',
    bodySide: 'front',
    recoveryHours: 24,
    description: 'Lower abdominal control during leg raises, reverse crunches, and hollow holds.',
  },
  {
    id: 'obliques',
    name: 'Obliques',
    majorGroup: 'Core & Abs',
    classification: 'Minor',
    bodySide: 'front',
    recoveryHours: 24,
    description: 'Rotational and lateral core muscles stabilizing side planks, woodchoppers, and twists.',
  },
  {
    id: 'deep_core',
    name: 'Transverse Abdominis & Deep Core',
    majorGroup: 'Core & Abs',
    classification: 'Minor',
    bodySide: 'front',
    recoveryHours: 24,
    description: 'Deep corset core stabilizing the pelvis and spine during planks, dead bugs, and Pallof presses.',
  },

  // NECK
  {
    id: 'neck_flexors',
    name: 'Neck Flexors',
    majorGroup: 'Neck',
    classification: 'Minor',
    bodySide: 'front',
    recoveryHours: 24,
    description: 'Anterior cervical flexors trained gently with controlled isometric tension.',
  },
  {
    id: 'neck_extensors',
    name: 'Neck Extensors',
    majorGroup: 'Neck',
    classification: 'Minor',
    bodySide: 'back',
    recoveryHours: 24,
    description: 'Posterior cervical muscles supporting upright head alignment.',
  },
  {
    id: 'neck_lateral',
    name: 'Lateral Neck Flexors',
    majorGroup: 'Neck',
    classification: 'Minor',
    bodySide: 'front',
    recoveryHours: 24,
    description: 'Side cervical stabilizers trained with light manual isometric control.',
  },
  {
    id: 'neck_stability',
    name: 'Deep Neck Stabilizers',
    majorGroup: 'Neck',
    classification: 'Minor',
    bodySide: 'front',
    recoveryHours: 24,
    description: 'Postural cervical stabilizers maintaining healthy chin-tuck alignment.',
  },

  // CARDIO & MOBILITY
  {
    id: 'cardio_system',
    name: 'Cardiovascular Endurance',
    majorGroup: 'Cardio & Conditioning',
    classification: 'Major',
    bodySide: 'both',
    recoveryHours: 24,
    description: 'Heart, lungs, and aerobic/anaerobic energy systems.',
  },
  {
    id: 'full_body_mobility',
    name: 'Joint Mobility & Flexibility',
    majorGroup: 'Mobility & Flexibility',
    classification: 'Minor',
    bodySide: 'both',
    recoveryHours: 12,
    description: 'Active joint capsule range of motion across shoulders, hips, ankles, and spine.',
  },
];

export const MAJOR_MUSCLE_GROUPS: MajorMuscleCategory[] = [
  'Chest',
  'Back',
  'Shoulders',
  'Arms',
  'Legs',
  'Core & Abs',
  'Neck',
  'Cardio & Conditioning',
  'Mobility & Flexibility',
];

export function getMuscleDefinition(id: MuscleId): MuscleDefinition | undefined {
  return MUSCLE_TAXONOMY.find((m) => m.id === id);
}
