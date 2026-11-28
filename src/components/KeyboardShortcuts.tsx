'use client';

import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';
import { useA11y } from '@/components/AccessibilityProvider';
import { useDialog } from '@/lib/useDialog';

export const SHORTCUTS: { keys: string; action: string; description: string }[] = [
  { keys: '?', action: 'help', description: 'Show this list of shortcuts' },
  { keys: 'A', action: 'accessibility', description: 'Open accessibility settings' },
  { keys: 'R', action: 'read', description: 'Start or pause read aloud' },
  { keys: 'E', action: 'explain', description: 'Explain my material' },
  { keys: 'Q', action: 'quiz', description: 'Make a quiz' },
  { keys: 'F', action: 'focus', description: 'Turn focus mode on or off' },
  { keys: '/', action: 'question', description: 'Jump to the question box' },
  { keys: '1', action: 'tab-workspace', description: 'Go to Study workspace' },
  { keys: '2', action: 'tab-progress', description: 'Go to Progress' },
];

function isTyping(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
}

/**
 * Global single-key shortcuts. They never fire while typing, with a modifier
 * held, or when the student has switched them off in settings (WCAG 2.1.4).
 * Page-level actions are sent as `studybud:action` events.
 */
export default function KeyboardShortcuts() {
  const { settings, update, setPanelOpen, setHelpOpen, helpOpen, announce } = useA11y();
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useDialog(helpOpen, () => setHelpOpen(false), ref);

  useEffect(() => {
    if (!settings.shortcuts) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]') && e.key !== '?') return;
      const k = e.key.toLowerCase();
      const fire = (name: string) => window.dispatchEvent(new CustomEvent('studybud:action', { detail: name }));
      switch (k) {
        case '?':
          e.preventDefault();
          setHelpOpen(true);
          break;
        case 'a':
          e.preventDefault();
          setPanelOpen(true);
          break;
        case 'r':
          e.preventDefault();
          window.dispatchEvent(new Event('studybud:tts-toggle'));
          break;
        case 'f':
          e.preventDefault();
          update({ focusMode: !settings.focusMode });
          announce(settings.focusMode ? 'Focus mode off' : 'Focus mode on');
          break;
        case 'e':
          e.preventDefault();
          fire('explain');
          break;
        case 'q':
          e.preventDefault();
          fire('quiz');
          break;
        case '/':
          e.preventDefault();
          fire('question');
          break;
        case '1':
          fire('tab-workspace');
          break;
        case '2':
          fire('tab-progress');
          break;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [settings.shortcuts, settings.focusMode, update, setPanelOpen, setHelpOpen, announce]);

  if (!helpOpen) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 no-print" role="presentation">
      <div className="absolute inset-0 bg-black/60" onClick={() => setHelpOpen(false)} aria-hidden="true" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 border-4 border-indigo-600 p-6 space-y-4 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id={titleId} className="text-2xl font-bold">
            Keyboard shortcuts
          </h2>
          <button
            type="button"
            data-autofocus
            onClick={() => setHelpOpen(false)}
            className="p-2 rounded-xl border-2 border-stone-400 cursor-pointer hover:bg-stone-100 dark:hover:bg-stone-800"
            aria-label="Close shortcuts"
          >
            <X className="w-6 h-6" aria-hidden="true" />
          </button>
        </div>
        {!settings.shortcuts && (
          <p className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-400">
            Shortcuts are currently off. Turn them on in Accessibility settings.
          </p>
        )}
        <p className="text-stone-700 dark:text-stone-300">
          Press a single key when you are not typing in a box. Everything here is also available with buttons.
        </p>
        <dl className="divide-y divide-stone-200 dark:divide-stone-700">
          {SHORTCUTS.map((s) => (
            <div key={s.keys} className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-base">{s.description}</dt>
              <dd>
                <kbd className="font-mono font-bold px-3 py-1 rounded-lg border-2 border-stone-500 bg-stone-100 dark:bg-stone-800 min-w-10 inline-block text-center">
                  {s.keys}
                </kbd>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
