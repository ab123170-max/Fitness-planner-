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
import { HomeScreen } from './screens/HomeScreen';
import { OnboardingScreen, ProfileSetupScreen, SplashScreen } from './screens/OnboardingFlow';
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
import {
  ExerciseDetailScreen,
  ExerciseLibraryScreen,
  WorkoutDetailScreen,
  WorkoutProgramsScreen,
  WorkoutsCalendarScreen,
} from './screens/WorkoutsHubScreen';
import { UnitConverterScreen } from './screens/UnitConverterScreen';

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
      case 'workout_programs':
        return <WorkoutProgramsScreen />;
      case 'workout_detail':
        return <WorkoutDetailScreen dayOfWeek={screen.dayOfWeek} />;
      case 'exercise_library':
        return (
          <ExerciseLibraryScreen
            selectForDay={screen.selectForDay}
            replaceInstanceId={screen.replaceInstanceId}
          />
        );
      case 'exercise_detail':
        return (
          <ExerciseDetailScreen
            exerciseId={screen.exerciseId}
            fromScreen={screen.fromScreen}
          />
        );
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
