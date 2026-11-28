'use client';

import React, { useId, useRef } from 'react';
import { X, RotateCcw, Check } from 'lucide-react';
import { useA11y } from '@/components/AccessibilityProvider';
import { useDialog } from '@/lib/useDialog';
import { FontChoice, PRESETS, ThemeChoice } from '@/lib/a11ySettings';

const THEMES: { id: ThemeChoice; label: string; swatch: string; text: string }[] = [
  { id: 'system', label: 'Match my device', swatch: 'linear-gradient(90deg,#faf7f2 50%,#14121a 50%)', text: '#1e1b24' },
  { id: 'light', label: 'Light', swatch: '#faf7f2', text: '#1e1b24' },
  { id: 'dark', label: 'Dark', swatch: '#14121a', text: '#f6f4f8' },
  { id: 'sepia', label: 'Soft paper', swatch: '#f1e7d0', text: '#3b2f1e' },
  { id: 'contrast', label: 'High contrast', swatch: '#000000', text: '#ffe14d' },
];

const FONTS: { id: FontChoice; label: string; hint: string; family: string }[] = [
  { id: 'default', label: 'Standard', hint: 'Clean and modern', family: 'inherit' },
  { id: 'lexend', label: 'Lexend', hint: 'Designed to be easier to read', family: 'var(--font-lexend), sans-serif' },
  { id: 'atkinson', label: 'Atkinson Hyperlegible', hint: 'Made for low vision', family: 'var(--font-atkinson), sans-serif' },
  { id: 'dyslexic', label: 'OpenDyslexic', hint: 'Weighted letter bottoms', family: 'OpenDyslexic, sans-serif' },
];

function Switch({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <div className="min-w-0">
        <label htmlFor={id} className="font-semibold block cursor-pointer">
          {label}
        </label>
        <p id={`${id}-d`} className="text-sm text-stone-600 dark:text-stone-300">
          {description}
        </p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={`${id}-d`}
        onClick={() => onChange(!checked)}
        className={`relative shrink-0 inline-flex items-center w-16 h-9 rounded-full border-2 transition-colors cursor-pointer ${
          checked
            ? 'bg-indigo-600 border-indigo-700 dark:border-white'
            : 'bg-stone-200 border-stone-500 dark:bg-stone-800 dark:border-stone-400'
        }`}
      >
        <span
          className={`absolute top-1 w-6 h-6 rounded-full bg-white border border-stone-500 flex items-center justify-center transition-all ${
            checked ? 'left-8' : 'left-1'
          }`}
        >
          {checked && <Check className="w-4 h-4 text-indigo-700" aria-hidden="true" />}
        </span>
        <span className="sr-only">{checked ? 'On' : 'Off'}</span>
      </button>
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
  onReset,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (v: number) => void;
  onReset: () => void;
}) {
  const id = useId();
  return (
    <div className="py-2">
      <div className="flex items-center justify-between gap-2 mb-1">
        <label htmlFor={id} className="font-semibold">
          {label}
        </label>
        <div className="flex items-center gap-2">
          <output htmlFor={id} className="font-mono text-sm px-2 py-0.5 rounded-md bg-stone-100 dark:bg-stone-800 border border-stone-300 dark:border-stone-600">
            {display}
          </output>
          <button
            type="button"
            onClick={onReset}
            className="text-sm underline text-indigo-700 dark:text-indigo-300 cursor-pointer inline-link px-1"
            aria-label={`Reset ${label}`}
          >
            Reset
          </button>
        </div>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-8 accent-indigo-600 cursor-pointer"
      />
    </div>
  );
}

export default function AccessibilityPanel() {
  const { settings, update, applyPreset, reset, panelOpen, setPanelOpen, announce } = useA11y();
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useDialog(panelOpen, () => setPanelOpen(false), ref);

  if (!panelOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] no-print" role="presentation">
      <div className="absolute inset-0 bg-black/50" onClick={() => setPanelOpen(false)} aria-hidden="true" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="absolute right-0 top-0 h-full w-full max-w-lg overflow-y-auto bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 border-l-4 border-indigo-600 shadow-2xl p-5 sm:p-7 space-y-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id={titleId} className="text-2xl font-bold">
              Make StudyBud work for you
            </h2>
            <p className="text-stone-600 dark:text-stone-300 mt-1">
              Changes apply instantly and are saved on this device only. Nobody else sees them.
            </p>
          </div>
          <button
            type="button"
            data-autofocus
            onClick={() => setPanelOpen(false)}
            className="shrink-0 p-2 rounded-xl border-2 border-stone-400 dark:border-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
            aria-label="Close accessibility settings"
          >
            <X className="w-6 h-6" aria-hidden="true" />
          </button>
        </div>

        {/* Presets */}
        <section aria-labelledby="presets-h" className="space-y-3">
          <h3 id="presets-h" className="text-lg font-bold">
            Quick setups
          </h3>
          <p className="text-stone-600 dark:text-stone-300">Pick the one that sounds closest, then fine-tune below.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-labelledby="presets-h">
            {PRESETS.map((p) => {
              const active = settings.preset === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    applyPreset(p.id);
                    announce(`${p.label} setup applied`);
                  }}
                  className={`text-left p-3 rounded-2xl border-2 cursor-pointer transition-colors ${
                    active
                      ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60'
                      : 'border-stone-300 dark:border-stone-600 hover:border-indigo-500'
                  }`}
                >
                  <span className="font-bold flex items-center gap-2">
                    {active && <Check className="w-5 h-5 text-indigo-700 dark:text-indigo-300" aria-hidden="true" />}
                    {p.label}
                  </span>
                  <span className="block text-sm text-stone-600 dark:text-stone-300 mt-0.5">{p.description}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Theme */}
        <fieldset className="space-y-3">
          <legend className="text-lg font-bold mb-1">Colours</legend>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {THEMES.map((t) => {
              const active = settings.theme === t.id;
              return (
                <label
                  key={t.id}
                  className={`cursor-pointer rounded-xl border-2 p-2 flex flex-col gap-1 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 ${
                    active ? 'border-indigo-600 ring-2 ring-indigo-600' : 'border-stone-300 dark:border-stone-600'
                  }`}
                >
                  <input
                    type="radio"
                    name="theme"
                    value={t.id}
                    checked={active}
                    onChange={() => update({ theme: t.id })}
                    className="sr-only"
                  />
                  <span
                    className="h-9 rounded-lg border border-stone-400 flex items-center justify-center font-bold"
                    style={{ background: t.swatch, color: t.text }}
                    aria-hidden="true"
                  >
                    Aa
                  </span>
                  <span className="text-sm font-semibold">
                    {t.label} {active && <span className="sr-only">(selected)</span>}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Text */}
        <section aria-labelledby="text-h" className="space-y-1">
          <h3 id="text-h" className="text-lg font-bold">
            Text
          </h3>
          <fieldset className="space-y-2 pb-2">
            <legend className="font-semibold mb-1">Reading font</legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {FONTS.map((f) => {
                const active = settings.font === f.id;
                return (
                  <label
                    key={f.id}
                    className={`cursor-pointer rounded-xl border-2 p-2.5 ${
                      active ? 'border-indigo-600 ring-2 ring-indigo-600' : 'border-stone-300 dark:border-stone-600'
                    }`}
                  >
                    <input
                      type="radio"
                      name="font"
                      value={f.id}
                      checked={active}
                      onChange={() => update({ font: f.id })}
                      className="sr-only"
                    />
                    <span className="block font-bold" style={{ fontFamily: f.family }}>
                      {f.label} {active && <span className="sr-only">(selected)</span>}
                    </span>
                    <span className="block text-sm text-stone-600 dark:text-stone-300">{f.hint}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <Slider
            label="Text size"
            value={settings.fontScale}
            min={0.9}
            max={2}
            step={0.05}
            display={`${Math.round(settings.fontScale * 100)}%`}
            onChange={(v) => update({ fontScale: v })}
            onReset={() => update({ fontScale: 1 })}
          />
          <Slider
            label="Line spacing"
            value={settings.lineHeight || 1.6}
            min={1.3}
            max={2.4}
            step={0.1}
            display={settings.lineHeight ? settings.lineHeight.toFixed(1) : 'Default'}
            onChange={(v) => update({ lineHeight: v })}
            onReset={() => update({ lineHeight: 0 })}
          />
          <Slider
            label="Letter spacing"
            value={settings.letterSpacing}
            min={0}
            max={0.2}
            step={0.01}
            display={settings.letterSpacing ? `${settings.letterSpacing.toFixed(2)}em` : 'Default'}
            onChange={(v) => update({ letterSpacing: v })}
            onReset={() => update({ letterSpacing: 0 })}
          />
          <Slider
            label="Word spacing"
            value={settings.wordSpacing}
            min={0}
            max={0.5}
            step={0.02}
            display={settings.wordSpacing ? `${settings.wordSpacing.toFixed(2)}em` : 'Default'}
            onChange={(v) => update({ wordSpacing: v })}
            onReset={() => update({ wordSpacing: 0 })}
          />

          <div
            className="mt-2 p-3 rounded-xl border-2 border-dashed border-stone-400 dark:border-stone-500"
            aria-label="Preview of your text settings"
          >
            <p className="text-sm font-semibold text-stone-600 dark:text-stone-300 mb-1">Preview</p>
            <p>
              Photosynthesis is how plants turn sunlight, water and air into food. Every leaf is a tiny kitchen.
            </p>
          </div>
        </section>

        {/* Toggles */}
        <section aria-labelledby="comfort-h" className="divide-y divide-stone-200 dark:divide-stone-700">
          <h3 id="comfort-h" className="text-lg font-bold pb-2">
            Comfort and control
          </h3>
          <Switch
            label="Reading ruler"
            description="Highlights the line you are on and dims the rest. Follows your mouse or keyboard focus."
            checked={settings.readingRuler}
            onChange={(v) => update({ readingRuler: v })}
          />
          <Switch
            label="Focus mode"
            description="Shows only the current step. Hides side panels and extras. Includes a study timer."
            checked={settings.focusMode}
            onChange={(v) => update({ focusMode: v })}
          />
          <Switch
            label="Calm mode"
            description="Muted colours, no shadows, no moving things."
            checked={settings.calmMode}
            onChange={(v) => update({ calmMode: v })}
          />
          <Switch
            label="Reduce motion"
            description="Turns off animations and smooth scrolling."
            checked={settings.reduceMotion}
            onChange={(v) => update({ reduceMotion: v })}
          />
          <Switch
            label="Extra large buttons"
            description="Bigger click and tap areas. Helpful for tremor, touch screens or switch devices."
            checked={settings.largeTargets}
            onChange={(v) => update({ largeTargets: v })}
          />
          <Switch
            label="Scroll to new results"
            description="Jumps to your explanation or quiz when it is ready. Turn off if movement is confusing."
            checked={settings.autoScroll}
            onChange={(v) => update({ autoScroll: v })}
          />
          <Switch
            label="Keyboard shortcuts"
            description="Single keys such as R to read aloud. Turn off if they clash with voice control or a screen reader."
            checked={settings.shortcuts}
            onChange={(v) => update({ shortcuts: v })}
          />
        </section>

        <div className="flex flex-wrap gap-3 pt-2 sticky bottom-0 bg-white dark:bg-stone-900 pb-1 border-t-2 border-stone-200 dark:border-stone-700">
          <button
            type="button"
            onClick={() => {
              reset();
              announce('All settings reset to default');
            }}
            className="px-4 py-2 rounded-xl border-2 border-stone-400 dark:border-stone-500 font-semibold flex items-center gap-2 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            Reset everything
          </button>
          <button
            type="button"
            onClick={() => setPanelOpen(false)}
            className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
