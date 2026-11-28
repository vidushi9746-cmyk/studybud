'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { useA11y } from '@/components/AccessibilityProvider';
import { PRESETS } from '@/lib/a11ySettings';
import { useDialog } from '@/lib/useDialog';
import { Check, Sparkles } from 'lucide-react';

/**
 * First-run "How do you like to read and learn?" dialog.
 * Choices are about preferences, never about disability, and everything can be
 * changed later from the Accessibility button.
 */
export default function Onboarding() {
  const { settings, update, applyPreset, announce, setPanelOpen } = useA11y();
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<string>(settings.preset === 'custom' ? 'standard' : settings.preset);
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    // Wait a beat so saved settings have loaded
    const t = setTimeout(() => {
      try {
        const raw = localStorage.getItem('studybud_a11y_v2');
        const parsed = raw ? JSON.parse(raw) : null;
        if (!parsed || !parsed.onboarded) setOpen(true);
      } catch {
        /* ignore */
      }
    }, 250);
    return () => clearTimeout(t);
  }, []);

  const finish = (openPanel = false) => {
    update({ onboarded: true });
    setOpen(false);
    if (openPanel) setTimeout(() => setPanelOpen(true), 60);
  };

  useDialog(open, () => finish(), ref);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 no-print" role="presentation">
      <div className="absolute inset-0 bg-black/60" aria-hidden="true" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 border-4 border-indigo-600 p-6 sm:p-8 space-y-5 shadow-2xl"
      >
        <div className="space-y-2">
          <p className="flex items-center gap-2 font-semibold text-indigo-700 dark:text-indigo-300">
            <Sparkles className="w-5 h-5" aria-hidden="true" /> Welcome to StudyBud
          </p>
          <h2 id={titleId} className="text-2xl sm:text-3xl font-bold">
            How do you like to read and learn?
          </h2>
          <p className="text-stone-700 dark:text-stone-300">
            Pick a setup that feels comfortable. You do not need to tell us anything about yourself. You can change
            everything later with the <strong>Accessibility</strong> button at the top of every page.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Choose a setup">
          {PRESETS.map((p, i) => {
            const active = picked === p.id;
            return (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={active}
                data-autofocus={i === 0 ? '' : undefined}
                onClick={() => {
                  setPicked(p.id);
                  applyPreset(p.id);
                  announce(`${p.label} previewed`);
                }}
                className={`text-left p-4 rounded-2xl border-2 cursor-pointer ${
                  active
                    ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60'
                    : 'border-stone-300 dark:border-stone-600 hover:border-indigo-500'
                }`}
              >
                <span className="font-bold flex items-center gap-2">
                  {active && <Check className="w-5 h-5" aria-hidden="true" />}
                  {p.label}
                </span>
                <span className="block text-sm text-stone-700 dark:text-stone-300 mt-1">{p.description}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-3 justify-end pt-2">
          <button
            type="button"
            onClick={() => finish(true)}
            className="px-4 py-2 rounded-xl border-2 border-stone-400 dark:border-stone-500 font-semibold cursor-pointer hover:bg-stone-100 dark:hover:bg-stone-800"
          >
            Fine-tune more settings
          </button>
          <button
            type="button"
            onClick={() => finish()}
            className="px-6 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer"
          >
            Start studying
          </button>
        </div>
      </div>
    </div>
  );
}
