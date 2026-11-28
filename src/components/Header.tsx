'use client';

import React from 'react';
import { Accessibility, Keyboard, Focus } from 'lucide-react';
import { useA11y } from '@/components/AccessibilityProvider';

/**
 * Simple, uncluttered header: brand on the left, three clearly labelled actions on the right.
 * (The AI model status badge moved to the footer: students don't need it while studying.)
 */
export default function Header() {
  const { settings, update, setPanelOpen, setHelpOpen, announce } = useA11y();

  const action =
    'inline-flex items-center gap-2 px-3 sm:px-4 rounded-xl border-2 font-semibold cursor-pointer transition-colors max-w-full w-full sm:w-auto justify-center';

  return (
    <header className="border-b-2 border-stone-200 dark:border-stone-800 bg-[#FAF7F2] dark:bg-[#14121a] lg:sticky lg:top-0 z-40 no-print">
      <div className="max-w-6xl mx-auto px-2 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <a href="/" className="flex flex-wrap items-center gap-x-3 rounded-xl" aria-label="StudyBud home">
          <span
            className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-2xl bg-indigo-600 flex items-center justify-center text-xl sm:text-2xl select-none"
            aria-hidden="true"
          >
            🌱
          </span>
          <span className="text-xl font-bold tracking-tight text-stone-900 dark:text-stone-50 break-normal">StudyBud</span>
        </a>

        <nav aria-label="Display and accessibility" className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => {
              update({ focusMode: !settings.focusMode });
              announce(settings.focusMode ? 'Focus mode off' : 'Focus mode on');
            }}
            aria-pressed={settings.focusMode}
            className={`${action} ${
              settings.focusMode
                ? 'bg-stone-900 text-white border-stone-900 dark:bg-yellow-300 dark:text-black dark:border-yellow-300'
                : 'border-stone-400 dark:border-stone-500 text-stone-900 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800'
            }`}
          >
            <Focus className="w-5 h-5" aria-hidden="true" />
            <span className="min-w-0 [overflow-wrap:anywhere]">Focus mode</span>
          </button>
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className={`${action} border-stone-400 dark:border-stone-500 text-stone-900 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800`}
            aria-label="Keyboard shortcuts"
          >
            <Keyboard className="w-5 h-5" aria-hidden="true" />
            <span className="hidden sm:inline">Shortcuts</span>
          </button>
          <button
            type="button"
            onClick={() => setPanelOpen(true)}
            aria-haspopup="dialog"
            className={`${action} bg-indigo-600 border-indigo-700 text-white hover:bg-indigo-700 dark:border-white`}
          >
            <Accessibility className="w-5 h-5" aria-hidden="true" />
            <span className="min-w-0 [overflow-wrap:anywhere]">Accessibility</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
