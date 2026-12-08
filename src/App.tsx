import React from 'react';
import { AppShell } from './components/AppShell';
import { FitnessProvider, useFitness } from './context/FitnessContext';
import { ActiveWorkoutScreen, StandaloneRestTimerScreen } from './screens/ActiveWorkoutScreen';
import { AICoachScreen, AIGeneratorScreen } from './screens/AICoachScreen';
import {
  CardioTrackerScreen,
  ChinUpTrainerScreen,
  PlankTrainerScreen,
  PushUpTrainerScreen,
} from './screens/CalisthenicsTrainers';
import { CalorieAnalyticsScreen } from './screens/CalorieAnalyticsScreen';
import { DailyWorkoutScreen } from './screens/DailyWorkoutScreen';
import { ExerciseProgressScreen } from './screens/ExerciseProgressScreen';
import { FitnessTestsScreen } from './screens/FitnessTestsScreen';
import { GymMachinesHubScreen } from './screens/GymMachinesHubScreen';
import { HomeScreen } from './screens/HomeScreen';
import { LiveTrainingScreen } from './screens/LiveTrainingScreen';
import { MachineDetailScreen } from './screens/MachineDetailScreen';
import { MuscleCoverageScreen } from './screens/MuscleCoverageScreen';
import { NutritionTrackerScreen } from './screens/NutritionTrackerScreen';
import { OnboardingScreen, ProfileSetupScreen, SplashScreen } from './screens/OnboardingFlow';
import { PedometerScreen } from './screens/PedometerScreen';
import { PlanGeneratorScreen } from './screens/PlanGeneratorScreen';
import {
  ProfileScreen,
  RemindersScreen,
  SettingsBackupScreen,
} from './screens/ProfileAndSettings';
import {
  MeasurementsTrackerScreen,
  MilestonesScreen,
  ProgressDashboardScreen,
  ProgressPhotosScreen,
  WeightTrackerScreen,
} from './screens/ProgressHubScreen';
import { RecoveryTrackerScreen } from './screens/RecoveryTrackerScreen';
import { SmartWorkoutBuilderScreen } from './screens/SmartWorkoutBuilderScreen';
import { UnitConverterScreen } from './screens/UnitConverterScreen';
import { WorkoutHistoryScreen } from './screens/WorkoutHistoryScreen';
import {
  ExerciseDetailScreen,
  ExerciseLibraryScreen,
  WorkoutDetailScreen,
  WorkoutProgramsScreen,
  WorkoutsCalendarScreen,
} from './screens/WorkoutsHubScreen';

const ScreenRouter: React.FC = () => {
  const { screen, profile } = useFitness();

  if (screen.type === 'splash') {
    return <SplashScreen />;
  }
  if (screen.type === 'onboarding') {
    return <OnboardingScreen />;
  }
  if (screen.type === 'profile_setup') {
    return <ProfileSetupScreen isEditing={Boolean(profile?.onboardingCompleted)} />;
  }

  const renderInner = () => {
    switch (screen.type) {
      case 'tab':
        switch (screen.tab) {
          case 'home':
            return <HomeScreen />;
          case 'workouts':
            return <WorkoutsCalendarScreen />;
          case 'progress':
            return <ProgressDashboardScreen />;
          case 'coach':
            return <AICoachScreen />;
          case 'profile':
            return <ProfileScreen />;
        }
        break;
      case 'daily_workout':
        return <DailyWorkoutScreen dayOfWeek={screen.dayOfWeek} />;
      case 'workout_programs':
        return <WorkoutProgramsScreen />;
      case 'workout_detail':
        return <WorkoutDetailScreen dayOfWeek={screen.dayOfWeek} />;
      case 'exercise_library':
        return (
          <ExerciseLibraryScreen
            selectForDay={screen.selectForDay}
            replaceInstanceId={screen.replaceInstanceId}
            initialGroup={screen.initialGroup}
          />
        );
      case 'exercise_detail':
        return (
          <ExerciseDetailScreen
            exerciseId={screen.exerciseId}
            fromScreen={screen.fromScreen}
          />
        );
      case 'machine_hub':
        return (
          <GymMachinesHubScreen
            initialSection={screen.initialSection}
            initialCategory={screen.initialCategory}
          />
        );
      case 'machine_detail':
        return (
          <MachineDetailScreen
            machineId={screen.machineId}
            fromScreen={screen.fromScreen}
          />
        );
      case 'smart_builder':
        return (
          <SmartWorkoutBuilderScreen
            dayOfWeek={screen.dayOfWeek}
            editCustomId={screen.editCustomId}
            initialMuscles={screen.initialMuscles}
          />
        );
      case 'plan_generator':
        return <PlanGeneratorScreen />;
      case 'muscle_coverage':
        return <MuscleCoverageScreen initialMuscleId={screen.initialMuscleId} />;
      case 'active_workout':
        return <ActiveWorkoutScreen dayOfWeek={screen.dayOfWeek} />;
      case 'rest_timer':
        return (
          <StandaloneRestTimerScreen seconds={screen.seconds} returnTo={screen.returnTo} />
        );
      case 'chinup_trainer':
        return <ChinUpTrainerScreen />;
      case 'pushup_trainer':
        return <PushUpTrainerScreen />;
      case 'plank_trainer':
        return <PlankTrainerScreen />;
      case 'cardio_tracker':
        return <CardioTrackerScreen />;
      case 'pedometer':
        return <PedometerScreen />;
      case 'nutrition_tracker':
        return <NutritionTrackerScreen />;
      case 'fitness_tests':
        return <FitnessTestsScreen />;
      case 'recovery_tracker':
        return <RecoveryTrackerScreen />;
      case 'weight_tracker':
        return <WeightTrackerScreen />;
      case 'measurements_tracker':
        return <MeasurementsTrackerScreen />;
      case 'progress_photos':
        return <ProgressPhotosScreen />;
      case 'milestones':
        return <MilestonesScreen />;
      case 'ai_generator':
        return <AIGeneratorScreen />;
      case 'reminders':
        return <RemindersScreen />;
      case 'settings_backup':
        return <SettingsBackupScreen />;
      case 'unit_converter':
        return <UnitConverterScreen />;
      case 'calorie_analytics':
        return <CalorieAnalyticsScreen />;
      case 'exercise_progress':
        return <ExerciseProgressScreen initialExerciseId={screen.initialExerciseId} />;
      case 'workout_history':
        return <WorkoutHistoryScreen />;
      case 'live_training':
        return (
          <LiveTrainingScreen
            exerciseId={screen.exerciseId}
            targetSets={screen.targetSets}
            targetReps={screen.targetReps}
            restSeconds={screen.restSeconds}
            fromScreen={screen.fromScreen}
          />
        );
      default:
        return <HomeScreen />;
    }
  };

  return <AppShell>{renderInner()}</AppShell>;
};

export default function App() {
  return (
    <FitnessProvider>
      <ScreenRouter />
    </FitnessProvider>
  );
}
