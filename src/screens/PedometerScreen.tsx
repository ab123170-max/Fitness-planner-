import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Footprints,
  Pause,
  Play,
  Plus,
  Settings2,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFitness } from '../context/FitnessContext';
import { energyFromKcal, formatDistance, toLocalDateKey } from '../utils/fitnessMath';
import {
  getMotionSensorSupport,
  requestMotionSensorPermission,
  startLiveStepDetector,
} from '../utils/pedometerService';
import {
  getNativeHardwareStepsToday,
  isAndroidWebViewBridge,
  startNativeStepCounterService,
  stopNativeStepCounterService,
} from '../utils/androidNativeBridge';

export const PedometerScreen: React.FC = () => {
  const {
    dailySteps,
    profile,
    settings,
    recordDailySteps,
    updateSettings,
    setScreen,
    navigateTab,
  } = useFitness();

  const todayKey = toLocalDateKey(new Date());
  const todayRecord = dailySteps.find((d) => d.dateKey === todayKey);
  const goalSteps = todayRecord?.goalSteps || settings.dailyStepGoal || 8000;

  const [sensorActive, setSensorActive] = useState(false);
  const [sensorStatusMsg, setSensorStatusMsg] = useState<string>('');
  const [sensorSignalConfirmed, setSensorSignalConfirmed] = useState(false);

  const [manualWalkSteps, setManualWalkSteps] = useState('');
  const [manualWalkMinutes, setManualWalkMinutes] = useState('');
  const [goalInput, setGoalInput] = useState(String(goalSteps));
  const [showGoalEditor, setShowGoalEditor] = useState(false);

  const supportStatus = useMemo(() => getMotionSensorSupport(), []);
  const hasAndroidStepBridge = useMemo(() => isAndroidWebViewBridge(), []);

  // Poll native Android hardware STEP_COUNTER when running inside the FitPlanner APK
  useEffect(() => {
    if (!hasAndroidStepBridge) return;
    const syncNativeSteps = () => {
      const hwSteps = getNativeHardwareStepsToday();
      if (hwSteps !== null && hwSteps > 0) {
        setSensorSignalConfirmed(true);
        void recordDailySteps({
          dateKey: todayKey,
          absoluteSensorHighWater: hwSteps,
          goalSteps,
        });
      }
    };
    syncNativeSteps();
    const timer = window.setInterval(syncNativeSteps, 4000);
    return () => window.clearInterval(timer);
  }, [hasAndroidStepBridge, todayKey, goalSteps, recordDailySteps]);

  // Attach live accelerometer listener when user activates live tracking
  useEffect(() => {
    if (!sensorActive) return;
    let buffered = 0;
    const stop = startLiveStepDetector(
      () => {
        buffered += 1;
      },
      (hasReading) => {
        if (hasReading) setSensorSignalConfirmed(true);
      }
    );

    const flushTimer = window.setInterval(() => {
      if (buffered > 0) {
        const delta = buffered;
        buffered = 0;
        void recordDailySteps({ dateKey: todayKey, sensorDelta: delta, goalSteps });
      }
    }, 1500);

    return () => {
      stop();
      window.clearInterval(flushTimer);
      if (buffered > 0) {
        void recordDailySteps({ dateKey: todayKey, sensorDelta: buffered, goalSteps });
      }
    };
  }, [sensorActive, todayKey, goalSteps, recordDailySteps]);

  const handleToggleSensor = async () => {
    if (sensorActive) {
      setSensorActive(false);
      if (hasAndroidStepBridge) stopNativeStepCounterService();
      setSensorStatusMsg('Live step sensor paused.');
      return;
    }
    if (hasAndroidStepBridge && startNativeStepCounterService()) {
      setSensorActive(true);
      setSensorStatusMsg('Android hardware step counter service active.');
      return;
    }
    if (supportStatus === 'unavailable') {
      setSensorStatusMsg(
        'Accelerometer motion sensor is unavailable on this browser. Log your walk steps manually below.'
      );
      return;
    }
    if (supportStatus === 'needs_permission') {
      const granted = await requestMotionSensorPermission();
      if (!granted) {
        setSensorStatusMsg('Motion sensor permission was declined. Log steps manually below.');
        return;
      }
    }
    setSensorActive(true);
    setSensorStatusMsg('Listening to device motion accelerometer for walking cadence.');
  };

  const handleAddManualWalk = async (e: React.FormEvent) => {
    e.preventDefault();
    const stepsNum = Math.round(Number(manualWalkSteps) || 0);
    const minsNum = Math.round(Number(manualWalkMinutes) || 0);
    // Estimate ~105 steps/min only if user entered walk duration without exact steps
    const resolvedSteps = stepsNum > 0 ? stepsNum : minsNum > 0 ? minsNum * 105 : 0;
    if (resolvedSteps <= 0) return;

    await recordDailySteps({
      dateKey: todayKey,
      manualDelta: resolvedSteps,
      goalSteps,
    });
    setManualWalkSteps('');
    setManualWalkMinutes('');
  };

  const handleSaveGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextGoal = Math.max(1000, Math.round(Number(goalInput) || 8000));
    await updateSettings({ dailyStepGoal: nextGoal });
    await recordDailySteps({ dateKey: todayKey, goalSteps: nextGoal });
    setShowGoalEditor(false);
  };

  const totalSteps = todayRecord?.totalSteps || 0;
  const pct = Math.min(100, Math.round((totalSteps / Math.max(1, goalSteps)) * 100));

  // Build 7-day walking history chart
  const weeklyChartData = useMemo(() => {
    const days: { label: string; steps: number; goal: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = toLocalDateKey(d);
      const rec = dailySteps.find((x) => x.dateKey === key);
      days.push({
        label: d.toLocaleDateString(undefined, { weekday: 'short' }),
        steps: rec?.totalSteps || 0,
        goal: rec?.goalSteps || goalSteps,
      });
    }
    return days;
  }, [dailySteps, goalSteps]);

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
            <p className="text-xs font-semibold text-[#1769FF]">Walking & Daily Activity</p>
            <h1 className="font-display text-3xl font-bold text-[#101828] dark:text-white">
              Pedometer & Step Tracker
            </h1>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowGoalEditor((v) => !v)}
          className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold flex items-center gap-1.5"
        >
          <Settings2 className="w-4 h-4 text-[#1769FF]" />
          <span>Step Goal</span>
        </button>
      </div>

      {showGoalEditor && (
        <form
          onSubmit={handleSaveGoal}
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-end gap-3"
        >
          <label className="flex-1 block">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Daily Step Goal
            </span>
            <input
              type="number"
              min={1000}
              step={500}
              value={goalInput}
              onChange={(e) => setGoalInput(e.target.value)}
              className="mt-1 w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm font-mono-num"
            />
          </label>
          <button
            type="submit"
            className="min-h-[42px] px-5 rounded-xl bg-[#1769FF] text-white text-xs font-semibold"
          >
            Update Goal
          </button>
        </form>
      )}

      {/* Main Step Summary Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1769FF]">
              <Footprints className="w-4 h-4" />
              <span>Today&apos;s Steps</span>
            </div>
            <div className="mt-1 font-mono-num text-4xl sm:text-5xl font-bold text-[#101828] dark:text-white">
              {totalSteps.toLocaleString()}
              <span className="text-base font-normal text-slate-500 ml-2">
                / {goalSteps.toLocaleString()}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500 font-mono-num">
              {pct}% of goal · Sensor: {(todayRecord?.sensorSteps || 0).toLocaleString()} · Logged walks:{' '}
              {(todayRecord?.manualSteps || 0).toLocaleString()}
            </p>
          </div>

          <button
            type="button"
            onClick={() => void handleToggleSensor()}
            className={`min-h-[48px] px-5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition shrink-0 ${
              sensorActive
                ? 'bg-amber-500 text-white'
                : 'bg-[#1769FF] text-white hover:bg-[#1255D6]'
            }`}
          >
            {sensorActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
            <span>{sensorActive ? 'Pause Step Sensor' : 'Start Live Step Sensor'}</span>
          </button>
        </div>

        <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-[#16A34A] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        {sensorStatusMsg && (
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {sensorStatusMsg}
            {sensorActive && !sensorSignalConfirmed ? ' (Waiting for accelerometer motion...)' : ''}
          </p>
        )}

        <div className="grid grid-cols-3 gap-3 pt-1">
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3.5">
            <span className="text-xs text-slate-500 block">Walking Distance</span>
            <span className="font-mono-num text-lg font-bold text-[#101828] dark:text-white">
              {todayRecord?.distanceKm
                ? formatDistance(todayRecord.distanceKm, settings.distanceUnit)
                : `0 ${settings.distanceUnit}`}
            </span>
          </div>
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3.5">
            <span className="text-xs text-slate-500 block">Active Duration</span>
            <span className="font-mono-num text-lg font-bold text-[#101828] dark:text-white">
              {todayRecord?.activeMinutes || 0} min
            </span>
          </div>
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3.5">
            <span className="text-xs text-slate-500 block">Est. Calories Burned</span>
            <span className="font-mono-num text-lg font-bold text-[#16A34A]">
              ~{energyFromKcal(todayRecord?.estimatedCalories || 0, settings.energyUnit)} {settings.energyUnit}
            </span>
          </div>
        </div>
      </div>

      {/* Log Walk / Manual Steps (Deduplicated) */}
      <div className="grid lg:grid-cols-2 gap-4">
        <form
          onSubmit={handleAddManualWalk}
          className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4"
        >
          <div>
            <h2 className="font-semibold text-base">Log Walk / Add Steps Manually</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Stored separately from device sensor counts so steps are never double-counted.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs text-slate-500">Steps (optional if minutes set)</span>
              <input
                type="number"
                min="0"
                step="100"
                value={manualWalkSteps}
                onChange={(e) => setManualWalkSteps(e.target.value)}
                placeholder="e.g., 2500"
                className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm font-mono-num"
              />
            </label>
            <label className="block">
              <span className="text-xs text-slate-500">Or Walk Minutes</span>
              <input
                type="number"
                min="0"
                step="5"
                value={manualWalkMinutes}
                onChange={(e) => setManualWalkMinutes(e.target.value)}
                placeholder="e.g., 20"
                className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm font-mono-num"
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            {[1000, 2500, 5000].map((quick) => (
              <button
                key={quick}
                type="button"
                onClick={() =>
                  void recordDailySteps({
                    dateKey: todayKey,
                    manualDelta: quick,
                    goalSteps,
                  })
                }
                className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold font-mono-num"
              >
                +{quick.toLocaleString()} steps
              </button>
            ))}
          </div>

          <button
            type="submit"
            className="w-full min-h-[46px] rounded-xl bg-[#101828] dark:bg-white text-white dark:text-[#101828] text-sm font-semibold flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Walk to Today&apos;s Total</span>
          </button>
        </form>

        {/* Weekly Walking History Chart */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-base">Weekly Walking History</h2>
            <button
              type="button"
              onClick={() => setScreen({ type: 'cardio_tracker' })}
              className="text-xs font-semibold text-[#1769FF] flex items-center gap-1"
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Cardio Log</span>
            </button>
          </div>
          <div className="h-52 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="steps" fill="#1769FF" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">
            Estimated stride length calibrated from height ({profile?.heightCm || 172} cm) and weight ({profile?.weightKg || 70} kg).
          </p>
        </div>
      </div>
    </div>
  );
};
