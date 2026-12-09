import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, Timer } from 'lucide-react';

interface InlineRestTimerProps {
  defaultSeconds?: number;
  label?: string;
  compact?: boolean;
}

export const InlineRestTimer: React.FC<InlineRestTimerProps> = ({
  defaultSeconds = 60,
  label = 'Rest Timer Between Sets',
  compact = false,
}) => {
  const safeDefault = Math.max(10, Math.round(defaultSeconds || 60));
  const [targetSeconds, setTargetSeconds] = useState<number>(safeDefault);
  const [remaining, setRemaining] = useState<number>(safeDefault);
  const [running, setRunning] = useState<boolean>(false);

  useEffect(() => {
    setTargetSeconds(safeDefault);
    setRemaining(safeDefault);
    setRunning(false);
  }, [safeDefault]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const adjustTime = (delta: number) => {
    setRemaining((prev) => {
      const next = Math.max(10, Math.min(300, prev + delta));
      if (!running) {
        setTargetSeconds(next);
      }
      return next;
    });
  };

  const resetTimer = () => {
    setRunning(false);
    setRemaining(targetSeconds);
  };

  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const formatted = `${mins}:${String(secs).padStart(2, '0')}`;
  const pct = targetSeconds > 0 ? Math.max(0, Math.min(100, (remaining / targetSeconds) * 100)) : 0;

  return (
    <div
      className={`rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 ${
        compact ? 'p-3' : 'p-3.5 sm:p-4'
      } space-y-2.5`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-[#1769FF]/10 text-[#1769FF] flex items-center justify-center shrink-0">
            <Timer className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
              {label}
            </div>
            <div className="font-mono-num font-bold text-lg text-[#101828] dark:text-white leading-tight">
              {remaining === 0 ? '0:00 · Ready!' : formatted}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => adjustTime(-15)}
            className="min-h-[44px] px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap hover:border-[#1769FF]"
          >
            -15s
          </button>
          <button
            type="button"
            onClick={() => adjustTime(15)}
            className="min-h-[44px] px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap hover:border-[#1769FF]"
          >
            +15s
          </button>
          <button
            type="button"
            onClick={() => {
              if (remaining === 0) setRemaining(targetSeconds);
              setRunning((prev) => !prev);
            }}
            className="min-h-[44px] px-3.5 rounded-xl bg-[#1769FF] text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap hover:bg-[#1255D6] transition"
          >
            {running ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{remaining === 0 ? 'Restart' : 'Start Rest'}</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={resetTimer}
            aria-label="Reset rest timer"
            className="min-h-[44px] px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1 whitespace-nowrap hover:border-[#1769FF]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${
            remaining === 0 ? 'bg-[#16A34A]' : 'bg-[#1769FF]'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};
