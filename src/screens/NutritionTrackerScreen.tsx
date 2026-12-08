import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Flame,
  Plus,
  Search,
  Settings2,
  Trash2,
  Utensils,
} from 'lucide-react';
import { useFitness } from '../context/FitnessContext';
import { OFFLINE_FOOD_CATALOG } from '../data/foodCatalog';
import { MealType } from '../types/fitness';
import { energyFromKcal, toLocalDateKey } from '../utils/fitnessMath';
import { estimateMifflinStJeorTargets } from '../utils/progressionEngine';

const MEAL_TYPES: MealType[] = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

export const NutritionTrackerScreen: React.FC = () => {
  const {
    profile,
    settings,
    nutritionLogs,
    completedWorkouts,
    cardioRecords,
    dailySteps,
    addNutritionEntry,
    deleteNutritionEntry,
    updateSettings,
    navigateTab,
  } = useFitness();

  const todayKey = toLocalDateKey(new Date());
  const [selectedMeal, setSelectedMeal] = useState<MealType>('Breakfast');
  const [searchQuery, setSearchQuery] = useState('');
  const [showTargetEditor, setShowTargetEditor] = useState(false);

  const defaultTargets = useMemo(() => estimateMifflinStJeorTargets(profile), [profile]);
  const targets = settings.nutritionTargets || defaultTargets;

  const [targetCalInput, setTargetCalInput] = useState(String(targets.dailyCalories));
  const [targetProInput, setTargetProInput] = useState(String(targets.proteinG));
  const [targetCarbInput, setTargetCarbInput] = useState(String(targets.carbsG));
  const [targetFatInput, setTargetFatInput] = useState(String(targets.fatG));

  // Custom entry fields
  const [customName, setCustomName] = useState('');
  const [customServing, setCustomServing] = useState('1 serving');
  const [customCalories, setCustomCalories] = useState('');
  const [customProtein, setCustomProtein] = useState('');
  const [customCarbs, setCustomCarbs] = useState('');
  const [customFat, setCustomFat] = useState('');

  const todayLogs = useMemo(
    () => nutritionLogs.filter((n) => n.dateKey === todayKey),
    [nutritionLogs, todayKey]
  );

  const totals = useMemo(() => {
    return todayLogs.reduce(
      (acc, n) => ({
        calories: acc.calories + n.calories,
        proteinG: acc.proteinG + n.proteinG,
        carbsG: acc.carbsG + n.carbsG,
        fatG: acc.fatG + n.fatG,
      }),
      { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 }
    );
  }, [todayLogs]);

  // Estimated exercise + walking expenditure today
  const estimatedExerciseCalories = useMemo(() => {
    const wk = completedWorkouts
      .filter((w) => toLocalDateKey(w.date) === todayKey)
      .reduce((s, w) => s + w.caloriesBurned, 0);
    const car = cardioRecords
      .filter((c) => toLocalDateKey(c.date) === todayKey)
      .reduce((s, c) => s + c.caloriesBurned, 0);
    const stepsCal = dailySteps.find((d) => d.dateKey === todayKey)?.estimatedCalories || 0;
    return wk + car + stepsCal;
  }, [completedWorkouts, cardioRecords, dailySteps, todayKey]);

  const filteredFoods = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return OFFLINE_FOOD_CATALOG.slice(0, 12);
    return OFFLINE_FOOD_CATALOG.filter(
      (f) => f.name.toLowerCase().includes(q) || f.category.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const handleSaveTargets = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSettings({
      nutritionTargets: {
        dailyCalories: Math.max(1000, Number(targetCalInput) || targets.dailyCalories),
        proteinG: Math.max(30, Number(targetProInput) || targets.proteinG),
        carbsG: Math.max(20, Number(targetCarbInput) || targets.carbsG),
        fatG: Math.max(15, Number(targetFatInput) || targets.fatG),
      },
    });
    setShowTargetEditor(false);
  };

  const handleQuickAddFood = async (item: (typeof OFFLINE_FOOD_CATALOG)[number]) => {
    await addNutritionEntry({
      date: new Date().toISOString(),
      dateKey: todayKey,
      mealType: selectedMeal,
      name: item.name,
      calories: item.calories,
      proteinG: item.proteinG,
      carbsG: item.carbsG,
      fatG: item.fatG,
      serving: item.serving,
    });
  };

  const handleAddCustomFood = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim() || !customCalories) return;
    await addNutritionEntry({
      date: new Date().toISOString(),
      dateKey: todayKey,
      mealType: selectedMeal,
      name: customName.trim(),
      calories: Math.max(0, Math.round(Number(customCalories) || 0)),
      proteinG: Math.max(0, Math.round(Number(customProtein) || 0)),
      carbsG: Math.max(0, Math.round(Number(customCarbs) || 0)),
      fatG: Math.max(0, Math.round(Number(customFat) || 0)),
      serving: customServing.trim() || '1 serving',
    });
    setCustomName('');
    setCustomCalories('');
    setCustomProtein('');
    setCustomCarbs('');
    setCustomFat('');
  };

  const calPct = Math.min(100, Math.round((totals.calories / Math.max(1, targets.dailyCalories)) * 100));
  const remainingCalories = targets.dailyCalories - totals.calories;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigateTab('progress')}
            aria-label="Back to progress"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <p className="text-xs font-semibold text-[#1769FF]">Offline Food & Macro Log</p>
            <h1 className="font-display text-3xl font-bold text-[#101828] dark:text-white">
              Calorie & Nutrition Tracker
            </h1>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowTargetEditor((v) => !v)}
          className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold flex items-center gap-1.5"
        >
          <Settings2 className="w-4 h-4 text-[#1769FF]" />
          <span>Edit Targets</span>
        </button>
      </div>

      {/* Target Editor */}
      {showTargetEditor && (
        <form
          onSubmit={handleSaveTargets}
          className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4"
        >
          <h2 className="font-semibold text-sm">Customize Daily Calorie & Macro Targets</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <label className="block">
              <span className="text-xs text-slate-500">Calories (kcal)</span>
              <input
                type="number"
                value={targetCalInput}
                onChange={(e) => setTargetCalInput(e.target.value)}
                className="mt-1 w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm font-mono-num"
              />
            </label>
            <label className="block">
              <span className="text-xs text-slate-500">Protein (g)</span>
              <input
                type="number"
                value={targetProInput}
                onChange={(e) => setTargetProInput(e.target.value)}
                className="mt-1 w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm font-mono-num"
              />
            </label>
            <label className="block">
              <span className="text-xs text-slate-500">Carbs (g)</span>
              <input
                type="number"
                value={targetCarbInput}
                onChange={(e) => setTargetCarbInput(e.target.value)}
                className="mt-1 w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm font-mono-num"
              />
            </label>
            <label className="block">
              <span className="text-xs text-slate-500">Fat (g)</span>
              <input
                type="number"
                value={targetFatInput}
                onChange={(e) => setTargetFatInput(e.target.value)}
                className="mt-1 w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm font-mono-num"
              />
            </label>
          </div>
          <button
            type="submit"
            className="min-h-[44px] px-5 rounded-xl bg-[#1769FF] text-white text-xs font-semibold"
          >
            Save Nutrition Targets
          </button>
        </form>
      )}

      {/* Daily Summary: Logged Food Intake vs Estimated Expenditure */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <span className="text-xs text-slate-500">Logged Food Intake</span>
            <div className="mt-1 font-mono-num text-3xl font-bold text-[#101828] dark:text-white">
              {energyFromKcal(totals.calories, settings.energyUnit).toLocaleString()}{' '}
              <span className="text-xs font-sans font-normal text-slate-500">
                / {energyFromKcal(targets.dailyCalories, settings.energyUnit).toLocaleString()} {settings.energyUnit}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 font-mono-num">
              {remainingCalories >= 0
                ? `${energyFromKcal(remainingCalories, settings.energyUnit)} ${settings.energyUnit} remaining`
                : `${energyFromKcal(Math.abs(remainingCalories), settings.energyUnit)} ${settings.energyUnit} over target`}
            </p>
          </div>

          <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <Flame className="w-3.5 h-3.5 text-[#16A34A]" />
              <span>Est. Activity Expenditure</span>
            </div>
            <div className="mt-1 font-mono-num text-2xl font-bold text-[#16A34A]">
              ~{energyFromKcal(estimatedExerciseCalories, settings.energyUnit).toLocaleString()} {settings.energyUnit}
            </div>
            <p className="text-[11px] text-slate-500">
              Estimated from logged workouts, cardio & steps
            </p>
          </div>

          <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3.5">
            <span className="text-xs text-slate-500 block">Net Food − Est. Burn</span>
            <div className="mt-1 font-mono-num text-2xl font-bold text-[#1769FF]">
              {energyFromKcal(totals.calories - estimatedExerciseCalories, settings.energyUnit).toLocaleString()}{' '}
              {settings.energyUnit}
            </div>
            <p className="text-[11px] text-slate-500">
              Target auto-calibrated to goal ({calPct}% of goal logged)
            </p>
          </div>
        </div>

        <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-[#1769FF] transition-all duration-300"
            style={{ width: `${calPct}%` }}
          />
        </div>

        {/* Macros */}
        <div className="grid grid-cols-3 gap-3 pt-1">
          {[
            { label: 'Protein', val: totals.proteinG, target: targets.proteinG, color: 'bg-[#1769FF]' },
            { label: 'Carbs', val: totals.carbsG, target: targets.carbsG, color: 'bg-[#16A34A]' },
            { label: 'Fat', val: totals.fatG, target: targets.fatG, color: 'bg-amber-500' },
          ].map((m) => (
            <div key={m.label} className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-600 dark:text-slate-300">{m.label}</span>
                <span className="font-mono-num font-bold">
                  {m.val}g / {m.target}g
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full ${m.color}`}
                  style={{ width: `${Math.min(100, Math.round((m.val / Math.max(1, m.target)) * 100))}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Food: Meal Selector + Offline Search + Custom */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-semibold text-base flex items-center gap-2">
              <Utensils className="w-4 h-4 text-[#1769FF]" />
              <span>Quick Add Food (Offline Catalog)</span>
            </h2>
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {MEAL_TYPES.map((meal) => (
              <button
                key={meal}
                type="button"
                onClick={() => setSelectedMeal(meal)}
                className={`min-h-[38px] rounded-xl text-xs font-semibold border ${
                  selectedMeal === meal
                    ? 'bg-[#1769FF] text-white border-[#1769FF]'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {meal}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chicken, oats, eggs, salmon..."
              className="w-full min-h-[42px] pl-9 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
            />
          </div>

          <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {filteredFoods.map((item) => (
              <div key={item.id} className="py-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-semibold text-sm text-[#101828] dark:text-white truncate">
                    {item.name}
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono-num">
                    {item.serving} · {item.calories} kcal · P {item.proteinG}g · C {item.carbsG}g · F {item.fatG}g
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleQuickAddFood(item)}
                  className="min-h-[36px] px-3 rounded-xl bg-[#1769FF] text-white text-xs font-semibold flex items-center gap-1 shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{selectedMeal}</span>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Custom Food Logger */}
        <form
          onSubmit={handleAddCustomFood}
          className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4"
        >
          <h2 className="font-semibold text-base">Log Custom Food ({selectedMeal})</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs text-slate-500">Food Name</span>
              <input
                type="text"
                required
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="e.g., Homemade Tuna Pasta"
                className="mt-1 w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm"
              />
            </label>
            <label className="block">
              <span className="text-xs text-slate-500">Serving Size</span>
              <input
                type="text"
                value={customServing}
                onChange={(e) => setCustomServing(e.target.value)}
                placeholder="1 bowl"
                className="mt-1 w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm"
              />
            </label>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <label className="block">
              <span className="text-xs text-slate-500">Calories</span>
              <input
                type="number"
                required
                min="0"
                value={customCalories}
                onChange={(e) => setCustomCalories(e.target.value)}
                placeholder="420"
                className="mt-1 w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 text-sm font-mono-num"
              />
            </label>
            <label className="block">
              <span className="text-xs text-slate-500">Protein (g)</span>
              <input
                type="number"
                min="0"
                value={customProtein}
                onChange={(e) => setCustomProtein(e.target.value)}
                placeholder="32"
                className="mt-1 w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 text-sm font-mono-num"
              />
            </label>
            <label className="block">
              <span className="text-xs text-slate-500">Carbs (g)</span>
              <input
                type="number"
                min="0"
                value={customCarbs}
                onChange={(e) => setCustomCarbs(e.target.value)}
                placeholder="45"
                className="mt-1 w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 text-sm font-mono-num"
              />
            </label>
            <label className="block">
              <span className="text-xs text-slate-500">Fat (g)</span>
              <input
                type="number"
                min="0"
                value={customFat}
                onChange={(e) => setCustomFat(e.target.value)}
                placeholder="10"
                className="mt-1 w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 text-sm font-mono-num"
              />
            </label>
          </div>
          <button
            type="submit"
            className="w-full min-h-[46px] rounded-xl bg-[#101828] dark:bg-white text-white dark:text-[#101828] text-sm font-semibold"
          >
            Add Entry to {selectedMeal}
          </button>
        </form>
      </div>

      {/* Today's Meals Breakdown */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <h2 className="font-semibold text-base">Today&apos;s Logged Meals</h2>
        {todayLogs.length === 0 ? (
          <p className="text-sm text-slate-500">
            No food logged today yet. Select a meal above or add a custom item.
          </p>
        ) : (
          <div className="space-y-4">
            {MEAL_TYPES.map((meal) => {
              const mealItems = todayLogs.filter((l) => l.mealType === meal);
              if (mealItems.length === 0) return null;
              const mealCals = mealItems.reduce((s, i) => s + i.calories, 0);
              return (
                <div key={meal} className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#1769FF]">
                    <span>{meal}</span>
                    <span className="font-mono-num">{mealCals} kcal</span>
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-2xl border border-slate-100 dark:border-slate-800 px-3">
                    {mealItems.map((entry) => (
                      <div key={entry.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                        <div>
                          <div className="font-medium text-[#101828] dark:text-white">
                            {entry.name}
                          </div>
                          <div className="text-xs text-slate-500 font-mono-num">
                            {entry.serving} · P {entry.proteinG}g · C {entry.carbsG}g · F {entry.fatG}g
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono-num font-semibold">{entry.calories} kcal</span>
                          <button
                            type="button"
                            onClick={() => void deleteNutritionEntry(entry.id)}
                            aria-label={`Delete ${entry.name}`}
                            className="min-h-[36px] min-w-[36px] flex items-center justify-center text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
