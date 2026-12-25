import React, { useEffect, useState } from 'react';
import { ClockIcon } from '@heroicons/react/24/outline';

const calculateTimeLeft = (targetDate) => {
  if (!targetDate) return null;
  const diff = new Date(targetDate).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { expired: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  return {
    expired: false,
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
};

const pad = (n) => String(n).padStart(2, '0');

const CountdownTimer = ({ targetDate, label = 'Time remaining', compact = false }) => {
  const [timeLeft, setTimeLeft] = useState(() => calculateTimeLeft(targetDate));

  useEffect(() => {
    setTimeLeft(calculateTimeLeft(targetDate));
    if (!targetDate) return;
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(targetDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  if (!targetDate || !timeLeft) return null;

  if (timeLeft.expired) {
    return (
      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 px-3 py-1.5 rounded-full">
        <ClockIcon className="h-3.5 w-3.5" />
        Scheduled window ended
      </div>
    );
  }

  if (compact) {
    return (
      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-900 dark:text-slate-100 bg-white/80 dark:bg-slate-800 border border-[#E8EEF5] dark:border-slate-700 px-3 py-1.5 rounded-full tabular-nums">
        <ClockIcon className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
        <span>{label}:</span>
        <span className="font-bold">
          {timeLeft.days > 0 ? `${timeLeft.days}d ` : ''}
          {pad(timeLeft.hours)}h {pad(timeLeft.minutes)}m {pad(timeLeft.seconds)}s
        </span>
      </div>
    );
  }

  const blocks = [
    { value: pad(timeLeft.days), unit: 'Days' },
    { value: pad(timeLeft.hours), unit: 'Hours' },
    { value: pad(timeLeft.minutes), unit: 'Mins' },
    { value: pad(timeLeft.seconds), unit: 'Secs' },
  ];

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-muted dark:text-slate-400 mb-2 flex items-center gap-1.5">
        <ClockIcon className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
        {label}
      </p>
      <div className="grid grid-cols-4 gap-2">
        {blocks.map((b) => (
          <div
            key={b.unit}
            className="bg-[#F5F7FB] dark:bg-slate-800 border border-[#E8EEF5] dark:border-slate-700 rounded-lg py-2 px-2 text-center"
          >
            <div className="text-lg sm:text-xl font-bold text-navy-900 dark:text-white tabular-nums leading-tight">
              {b.value}
            </div>
            <div className="text-[11px] font-medium text-muted dark:text-slate-400 mt-0.5">
              {b.unit}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CountdownTimer;
