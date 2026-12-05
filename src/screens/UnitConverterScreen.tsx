import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  Check,
  Copy,
  Droplets,
  Flame,
  Gauge,
  Ruler,
  Scale,
} from 'lucide-react';
import { useFitness } from '../context/FitnessContext';
import { cmToFeetInches } from '../utils/fitnessMath';

type ConverterCategory = 'weight' | 'length' | 'distance' | 'energy' | 'hydration';

interface UnitDef {
  id: string;
  label: string;
  short: string;
  toBase: (val: number) => number;
  fromBase: (base: number) => number;
}

const CATEGORIES: {
  id: ConverterCategory;
  label: string;
  icon: React.FC<{ className?: string }>;
  defaultValue: string;
  defaultFrom: string;
  defaultTo: string;
  units: UnitDef[];
}[] = [
  {
    id: 'weight',
    label: 'Weight',
    icon: Scale,
    defaultValue: '75',
    defaultFrom: 'kg',
    defaultTo: 'lbs',
    units: [
      { id: 'kg', label: 'Kilograms', short: 'kg', toBase: (v) => v, fromBase: (b) => b },
      {
        id: 'lbs',
        label: 'Pounds',
        short: 'lbs',
        toBase: (v) => v / 2.20462262,
        fromBase: (b) => b * 2.20462262,
      },
      {
        id: 'st',
        label: 'Stone',
        short: 'st',
        toBase: (v) => v / 0.15747304,
        fromBase: (b) => b * 0.15747304,
      },
      {
        id: 'g',
        label: 'Grams',
        short: 'g',
        toBase: (v) => v / 1000,
        fromBase: (b) => b * 1000,
      },
      {
        id: 'oz',
        label: 'Ounces',
        short: 'oz',
        toBase: (v) => v / 35.2739619,
        fromBase: (b) => b * 35.2739619,
      },
    ],
  },
  {
    id: 'length',
    label: 'Height & Body',
    icon: Ruler,
    defaultValue: '175',
    defaultFrom: 'cm',
    defaultTo: 'in',
    units: [
      { id: 'cm', label: 'Centimeters', short: 'cm', toBase: (v) => v, fromBase: (b) => b },
      {
        id: 'in',
        label: 'Inches',
        short: 'in',
        toBase: (v) => v * 2.54,
        fromBase: (b) => b / 2.54,
      },
      {
        id: 'ft',
        label: 'Feet (decimal)',
        short: 'ft',
        toBase: (v) => v * 30.48,
        fromBase: (b) => b / 30.48,
      },
      {
        id: 'm',
        label: 'Meters',
        short: 'm',
        toBase: (v) => v * 100,
        fromBase: (b) => b / 100,
      },
    ],
  },
  {
    id: 'distance',
    label: 'Distance & Speed',
    icon: Gauge,
    defaultValue: '5',
    defaultFrom: 'km',
    defaultTo: 'mi',
    units: [
      { id: 'km', label: 'Kilometers', short: 'km', toBase: (v) => v, fromBase: (b) => b },
      {
        id: 'mi',
        label: 'Miles',
        short: 'mi',
        toBase: (v) => v / 0.62137119,
        fromBase: (b) => b * 0.62137119,
      },
      {
        id: 'm',
        label: 'Meters',
        short: 'm',
        toBase: (v) => v / 1000,
        fromBase: (b) => b * 1000,
      },
      {
        id: 'yd',
        label: 'Yards',
        short: 'yd',
        toBase: (v) => v / 1093.6133,
        fromBase: (b) => b * 1093.6133,
      },
    ],
  },
  {
    id: 'energy',
    label: 'Energy',
    icon: Flame,
    defaultValue: '450',
    defaultFrom: 'kcal',
    defaultTo: 'kJ',
    units: [
      { id: 'kcal', label: 'Kilocalories', short: 'kcal', toBase: (v) => v, fromBase: (b) => b },
      {
        id: 'kJ',
        label: 'Kilojoules',
        short: 'kJ',
        toBase: (v) => v / 4.184,
        fromBase: (b) => b * 4.184,
      },
      {
        id: 'Wh',
        label: 'Watt-hours',
        short: 'Wh',
        toBase: (v) => v * 0.860421,
        fromBase: (b) => b / 0.860421,
      },
    ],
  },
  {
    id: 'hydration',
    label: 'Hydration',
    icon: Droplets,
    defaultValue: '500',
    defaultFrom: 'ml',
    defaultTo: 'oz',
    units: [
      { id: 'ml', label: 'Milliliters', short: 'mL', toBase: (v) => v, fromBase: (b) => b },
      {
        id: 'l',
        label: 'Liters',
        short: 'L',
        toBase: (v) => v * 1000,
        fromBase: (b) => b / 1000,
      },
      {
        id: 'oz',
        label: 'Fluid Ounces (US)',
        short: 'fl oz',
        toBase: (v) => v * 29.5735296,
        fromBase: (b) => b / 29.5735296,
      },
      {
        id: 'cup',
        label: 'Cups (US)',
        short: 'cups',
        toBase: (v) => v * 236.588236,
        fromBase: (b) => b / 236.588236,
      },
    ],
  },
];

function formatConverted(num: number): string {
  if (!Number.isFinite(num)) return '0';
  if (Math.abs(num) >= 1000) return num.toLocaleString(undefined, { maximumFractionDigits: 2 });
  if (Math.abs(num) >= 10) return Number(num.toFixed(2)).toString();
  return Number(num.toFixed(3)).toString();
}

export const UnitConverterScreen: React.FC = () => {
  const { navigateTab, profile } = useFitness();
  const [categoryId, setCategoryId] = useState<ConverterCategory>('weight');
  const currentCat = CATEGORIES.find((c) => c.id === categoryId) || CATEGORIES[0];

  const [inputVal, setInputVal] = useState<string>(
    profile?.weightKg ? String(profile.weightKg) : currentCat.defaultValue
  );
  const [fromUnitId, setFromUnitId] = useState<string>(currentCat.defaultFrom);
  const [toUnitId, setToUnitId] = useState<string>(currentCat.defaultTo);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Optional Running Pace Converter state (min/km <-> min/mi)
  const [paceMin, setPaceMin] = useState('5');
  const [paceSec, setPaceSec] = useState('30');
  const [paceMode, setPaceMode] = useState<'min_km' | 'min_mi'>('min_km');

  const handleSelectCategory = (nextCatId: ConverterCategory) => {
    const next = CATEGORIES.find((c) => c.id === nextCatId)!;
    setCategoryId(nextCatId);
    setFromUnitId(next.defaultFrom);
    setToUnitId(next.defaultTo);
    if (nextCatId === 'weight' && profile?.weightKg) {
      setInputVal(String(profile.weightKg));
    } else if (nextCatId === 'length' && profile?.heightCm) {
      setInputVal(String(profile.heightCm));
    } else {
      setInputVal(next.defaultValue);
    }
  };

  const handleSwap = () => {
    setFromUnitId(toUnitId);
    setToUnitId(fromUnitId);
  };

  const numericInput = Number(inputVal);
  const validInput = Number.isFinite(numericInput) && inputVal.trim() !== '';

  const fromUnit = currentCat.units.find((u) => u.id === fromUnitId) || currentCat.units[0];
  const toUnit = currentCat.units.find((u) => u.id === toUnitId) || currentCat.units[1];

  const baseValue = validInput ? fromUnit.toBase(numericInput) : 0;
  const convertedValue = validInput ? toUnit.fromBase(baseValue) : 0;

  const extraBreakdown = useMemo(() => {
    if (!validInput) return null;
    if (categoryId === 'weight') {
      const totalLbs = baseValue * 2.20462262;
      const stones = Math.floor(totalLbs / 14);
      const remLbs = (totalLbs % 14).toFixed(1);
      return `${stones} st ${remLbs} lb`;
    }
    if (categoryId === 'length') {
      const { feet, inches } = cmToFeetInches(baseValue);
      return `${feet} ft ${inches} in`;
    }
    return null;
  }, [categoryId, baseValue, validInput]);

  const paceStats = useMemo(() => {
    const m = Math.max(0, Number(paceMin) || 0);
    const s = Math.max(0, Math.min(59, Number(paceSec) || 0));
    const totalSec = m * 60 + s;
    if (totalSec <= 0) {
      return { perKm: '0:00', perMi: '0:00', kmh: '0.0', mph: '0.0' };
    }
    const secPerKm = paceMode === 'min_km' ? totalSec : totalSec / 1.609344;
    const secPerMi = secPerKm * 1.609344;
    const fmt = (sec: number) => {
      const mm = Math.floor(sec / 60);
      const ss = Math.round(sec % 60);
      return `${mm}:${String(ss === 60 ? 0 : ss).padStart(2, '0')}`;
    };
    const kmh = 3600 / secPerKm;
    const mph = kmh * 0.62137119;
    return {
      perKm: fmt(secPerKm),
      perMi: fmt(secPerMi),
      kmh: kmh.toFixed(1),
      mph: mph.toFixed(1),
    };
  }, [paceMin, paceSec, paceMode]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard?.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigateTab('profile')}
          aria-label="Back to profile"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <p className="text-xs font-semibold text-[#1769FF]">Multi-Unit Utility</p>
          <h1 className="font-display text-3xl font-bold text-[#101828] dark:text-white">
            Fitness Unit Converter
          </h1>
        </div>
      </div>

      {/* Category Switcher */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const active = cat.id === categoryId;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleSelectCategory(cat.id)}
              className={`min-h-[44px] px-4 rounded-xl text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 border transition ${
                active
                  ? 'bg-[#1769FF] text-white border-[#1769FF]'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Primary Converter Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 md:p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 items-end">
          <div className="space-y-2">
            <label className="block">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                From Value
              </span>
              <input
                type="number"
                step="any"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                className="mt-1 w-full min-h-[48px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-lg font-mono-num font-bold text-[#101828] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1769FF]"
              />
            </label>
            <select
              aria-label="From unit"
              value={fromUnitId}
              onChange={(e) => setFromUnitId(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm font-medium"
            >
              {currentCat.units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label} ({u.short})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleSwap}
            aria-label="Swap units"
            className="min-h-[48px] min-w-[48px] self-center md:self-end rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-[#1769FF] hover:bg-[#1769FF] hover:text-white transition"
          >
            <ArrowLeftRight className="w-5 h-5" />
          </button>

          <div className="space-y-2">
            <div>
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Converted Result
              </span>
              <div className="mt-1 w-full min-h-[48px] rounded-xl border border-[#1769FF]/40 bg-[#1769FF]/5 dark:bg-[#1769FF]/10 px-3.5 flex items-center justify-between">
                <span className="text-lg font-mono-num font-bold text-[#1769FF]">
                  {validInput ? `${formatConverted(convertedValue)} ${toUnit.short}` : '—'}
                </span>
                {validInput && (
                  <button
                    type="button"
                    onClick={() => handleCopy('primary', `${formatConverted(convertedValue)} ${toUnit.short}`)}
                    aria-label="Copy converted value"
                    className="min-h-[36px] min-w-[36px] flex items-center justify-center text-[#1769FF]"
                  >
                    {copiedId === 'primary' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                )}
              </div>
            </div>
            <select
              aria-label="To unit"
              value={toUnitId}
              onChange={(e) => setToUnitId(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm font-medium"
            >
              {currentCat.units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label} ({u.short})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* All Equivalent Units Breakdown */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
            All Equivalent {currentCat.label} Units
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {currentCat.units.map((u) => {
              const val = validInput ? formatConverted(u.fromBase(baseValue)) : '—';
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => validInput && handleCopy(u.id, `${val} ${u.short}`)}
                  className="text-left rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-3 hover:border-[#1769FF] transition"
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>{u.label}</span>
                    {copiedId === u.id && <Check className="w-3.5 h-3.5 text-[#16A34A]" />}
                  </div>
                  <div className="mt-1 font-mono-num text-base font-bold text-[#101828] dark:text-white">
                    {val} <span className="text-xs font-normal text-slate-500">{u.short}</span>
                  </div>
                </button>
              );
            })}

            {extraBreakdown && (
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-3">
                <div className="text-[11px] text-slate-500">
                  {categoryId === 'weight' ? 'Stone & Pounds' : 'Feet & Inches'}
                </div>
                <div className="mt-1 font-mono-num text-base font-bold text-[#1769FF]">
                  {extraBreakdown}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Running Pace & Speed Converter */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-semibold text-base text-[#101828] dark:text-white">
              Running Pace & Speed Converter
            </h2>
            <p className="text-xs text-slate-500">
              Convert between min/km, min/mi, km/h, and mph
            </p>
          </div>
          <div className="flex gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 self-start">
            <button
              type="button"
              onClick={() => setPaceMode('min_km')}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold ${
                paceMode === 'min_km'
                  ? 'bg-white dark:bg-slate-900 text-[#1769FF] shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              min/km
            </button>
            <button
              type="button"
              onClick={() => setPaceMode('min_mi')}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold ${
                paceMode === 'min_mi'
                  ? 'bg-white dark:bg-slate-900 text-[#1769FF] shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              min/mi
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end">
          <label className="block">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Minutes
            </span>
            <input
              type="number"
              min={0}
              value={paceMin}
              onChange={(e) => setPaceMin(e.target.value)}
              className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm font-mono-num"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Seconds
            </span>
            <input
              type="number"
              min={0}
              max={59}
              value={paceSec}
              onChange={(e) => setPaceSec(e.target.value)}
              className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm font-mono-num"
            />
          </label>
          <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
            <div className="text-[11px] text-slate-500">Pace Equivalent</div>
            <div className="font-mono-num font-bold text-sm mt-0.5">
              {paceStats.perKm} /km · {paceStats.perMi} /mi
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
            <div className="text-[11px] text-slate-500">Speed Equivalent</div>
            <div className="font-mono-num font-bold text-sm mt-0.5">
              {paceStats.kmh} km/h · {paceStats.mph} mph
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
