'use client';

import { useState, useEffect, useCallback } from 'react';

interface CountdownResult {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
  formatted: string;
}

export function useCountdown(targetDate?: string | null): CountdownResult {
  const calculate = useCallback((): CountdownResult => {
    if (!targetDate) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: false, formatted: '' };
    }
    const diff = new Date(targetDate).getTime() - Date.now();
    if (diff <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true, formatted: 'Expired' };
    }
    const days    = Math.floor(diff / 86_400_000);
    const hours   = Math.floor((diff % 86_400_000) / 3_600_000);
    const minutes = Math.floor((diff % 3_600_000) / 60_000);
    const seconds = Math.floor((diff % 60_000) / 1_000);
    const parts = [];
    if (days)    parts.push(`${days}d`);
    if (hours)   parts.push(`${hours}h`);
    if (minutes) parts.push(`${minutes}m`);
    parts.push(`${seconds}s`);
    return { days, hours, minutes, seconds, isExpired: false, formatted: parts.join(' ') };
  }, [targetDate]);

  const [state, setState] = useState<CountdownResult>(calculate);

  useEffect(() => {
    if (!targetDate) return;
    setState(calculate());
    const id = setInterval(() => setState(calculate()), 1_000);
    return () => clearInterval(id);
  }, [targetDate, calculate]);

  return state;
}
