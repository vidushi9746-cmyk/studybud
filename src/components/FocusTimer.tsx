'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Timer, Play, Pause, RotateCcw, Coffee } from 'lucide-react';
import { useA11y } from '@/components/AccessibilityProvider';

type Phase = 'focus' | 'break';

const FOCUS_OPTIONS = [10, 15, 25, 45];
const BREAK_MINUTES = 5;

function fmt(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/**
 * A gentle Pomodoro-style timer. No alarm sounds and no flashing: when time is up
 * it shows a kind message and tells screen readers. Students can pick short sessions.
 * The clock is not an aria-live region on purpose (it would chatter every second).
 */
export default function FocusTimer({ compact = false }: { compact?: boolean }) {
  const { announce } = useA11y();
  const [focusMinutes, setFocusMinutes] = useState(15);
  const [phase, setPhase] = useState<Phase>('focus');
  const [remaining, setRemaining] = useState(15 * 60);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState('');
  const endAt = useRef<number>(0);

  useEffect(() => {
    if (!running) return;
    endAt.current = Date.now() + remaining * 1000;
    const id = setInterval(() => {
      const left = Math.max(0, Math.round((endAt.current - Date.now()) / 1000));
      setRemaining(left);
      if (left <= 0) {
        clearInterval(id);
        setRunning(false);
        if (phase === 'focus') {
          setMessage('Nice work! Time for a short break. Stretch, sip some water, rest your eyes.');
          announce('Focus time finished. Time for a short break.', 'assertive');
          setPhase('break');
          setRemaining(BREAK_MINUTES * 60);
        } else {
          setMessage('Break is over. Ready for another round whenever you are.');
          announce('Break finished. Ready when you are.', 'assertive');
          setPhase('focus');
          setRemaining(focusMinutes * 60);
        }
      }
    }, 500);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, phase]);

  const total = (phase === 'focus' ? focusMinutes : BREAK_MINUTES) * 60;
  const pct = Math.round(((total - remaining) / total) * 100);

  return (
    <section
      aria-label="Study timer"
      className={`rounded-2xl border-2 border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-900 ${compact ? 'p-3' : 'p-4'} space-y-3 no-print`}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-bold flex items-center gap-2">
          {phase === 'focus' ? <Timer className="w-5 h-5" aria-hidden="true" /> : <Coffee className="w-5 h-5" aria-hidden="true" />}
          {phase === 'focus' ? 'Focus time' : 'Break time'}
        </h3>
        <span className="font-mono text-2xl font-bold tabular-nums" aria-label={`${fmt(remaining)} remaining`}>
          {fmt(remaining)}
        </span>
      </div>
      <progress
        className="w-full h-3"
        value={pct}
        max={100}
        aria-label={`${phase === 'focus' ? 'Focus' : 'Break'} progress`}
      />
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setMessage('');
            setRunning((r) => !r);
          }}
          className="px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          {running ? (
            <>
              <Pause className="w-4 h-4" aria-hidden="true" /> Pause
            </>
          ) : (
            <>
              <Play className="w-4 h-4" aria-hidden="true" /> {remaining < total ? 'Resume' : 'Start'}
            </>
          )}
        </button>
        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setPhase('focus');
            setRemaining(focusMinutes * 60);
            setMessage('');
          }}
          className="px-3 rounded-xl border-2 border-stone-400 dark:border-stone-500 font-semibold inline-flex items-center gap-2 cursor-pointer hover:bg-stone-100 dark:hover:bg-stone-800"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" /> Reset
        </button>
        <label className="flex items-center gap-2 text-sm font-semibold ml-auto">
          Session
          <select
            value={focusMinutes}
            onChange={(e) => {
              const m = Number(e.target.value);
              setFocusMinutes(m);
              if (!running && phase === 'focus') setRemaining(m * 60);
            }}
            className="rounded-xl border-2 border-stone-400 dark:border-stone-500 bg-white dark:bg-stone-800 px-2 py-1 cursor-pointer"
          >
            {FOCUS_OPTIONS.map((m) => (
              <option key={m} value={m}>
                {m} min
              </option>
            ))}
          </select>
        </label>
      </div>
      {message && <p className="text-base font-medium">{message}</p>}
    </section>
  );
}
