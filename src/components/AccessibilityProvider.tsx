'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  A11ySettings,
  DEFAULT_A11Y,
  PRESETS,
  PresetId,
  applyA11yToDocument,
  loadA11y,
  sanitizeA11y,
  saveA11y,
} from '@/lib/a11ySettings';

interface A11yContextValue {
  settings: A11ySettings;
  update: (patch: Partial<A11ySettings>) => void;
  applyPreset: (id: Exclude<PresetId, 'custom'>) => void;
  reset: () => void;
  /** Speak a status message to screen readers (polite by default). */
  announce: (message: string, priority?: 'polite' | 'assertive') => void;
  panelOpen: boolean;
  setPanelOpen: (open: boolean) => void;
  helpOpen: boolean;
  setHelpOpen: (open: boolean) => void;
  /** 'auto' when the student asked for reduced motion */
  scrollBehavior: ScrollBehavior;
}

const A11yContext = createContext<A11yContextValue | null>(null);

export function useA11y(): A11yContextValue {
  const ctx = useContext(A11yContext);
  if (!ctx) throw new Error('useA11y must be used inside <AccessibilityProvider>');
  return ctx;
}

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<A11ySettings>(DEFAULT_A11Y);
  const [loaded, setLoaded] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [polite, setPolite] = useState('');
  const [assertive, setAssertive] = useState('');
  const clearTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load saved settings once on the client
  useEffect(() => {
    const stored = loadA11y();
    setSettings(stored);
    applyA11yToDocument(stored);
    setLoaded(true);
  }, []);

  // Follow the OS theme while the student is on "system"
  useEffect(() => {
    if (settings.theme !== 'system' || typeof window === 'undefined') return;
    const mqs = [
      window.matchMedia('(prefers-color-scheme: dark)'),
      window.matchMedia('(prefers-contrast: more)'),
    ];
    const handler = () => applyA11yToDocument(settings);
    mqs.forEach((m) => m.addEventListener?.('change', handler));
    return () => mqs.forEach((m) => m.removeEventListener?.('change', handler));
  }, [settings]);

  // If the OS asks for reduced motion and the student never chose, honour it
  useEffect(() => {
    if (!loaded || typeof window === 'undefined') return;
    const raw = localStorage.getItem('studybud_a11y_v2');
    if (!raw && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setSettings((s) => ({ ...s, reduceMotion: true }));
    }
  }, [loaded]);

  useEffect(() => {
    if (!loaded) return;
    applyA11yToDocument(settings);
    saveA11y(settings);
  }, [settings, loaded]);

  const update = useCallback((patch: Partial<A11ySettings>) => {
    setSettings((prev) => {
      const touchesLook = Object.keys(patch).some((k) => k !== 'preset' && k !== 'onboarded' && k !== 'focusMode');
      return sanitizeA11y({
        ...prev,
        ...patch,
        preset: patch.preset ?? (touchesLook ? 'custom' : prev.preset),
      });
    });
  }, []);

  const applyPreset = useCallback((id: Exclude<PresetId, 'custom'>) => {
    const def = PRESETS.find((p) => p.id === id);
    if (!def) return;
    // Presets start from the defaults so they never stack on top of each other
    setSettings(sanitizeA11y({ ...DEFAULT_A11Y, ...def.settings, onboarded: true }));
  }, []);

  const reset = useCallback(() => {
    setSettings({ ...DEFAULT_A11Y, onboarded: true });
  }, []);

  const announce = useCallback((message: string, priority: 'polite' | 'assertive' = 'polite') => {
    // Clear first so repeated identical messages are re-announced
    if (priority === 'assertive') {
      setAssertive('');
      setTimeout(() => setAssertive(message), 30);
    } else {
      setPolite('');
      setTimeout(() => setPolite(message), 30);
    }
    if (clearTimer.current) clearTimeout(clearTimer.current);
    clearTimer.current = setTimeout(() => {
      setPolite('');
      setAssertive('');
    }, 8000);
  }, []);

  const value = useMemo<A11yContextValue>(
    () => ({
      settings,
      update,
      applyPreset,
      reset,
      announce,
      panelOpen,
      setPanelOpen,
      helpOpen,
      setHelpOpen,
      scrollBehavior: settings.reduceMotion ? 'auto' : 'smooth',
    }),
    [settings, update, applyPreset, reset, announce, panelOpen, helpOpen]
  );

  return (
    <A11yContext.Provider value={value}>
      {children}
      {/* Global live regions for screen readers */}
      <div className="sr-only-live" role="status" aria-live="polite" aria-atomic="true">
        {polite}
      </div>
      <div className="sr-only-live" role="alert" aria-live="assertive" aria-atomic="true">
        {assertive}
      </div>
      {settings.readingRuler && <ReadingRuler />}
    </A11yContext.Provider>
  );
}

/** A highlighted band that follows the pointer or the keyboard focus, dimming the rest of the page. */
function ReadingRuler() {
  const [y, setY] = useState<number>(200);
  const [vh, setVh] = useState(800);
  const bandRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setVh(window.innerHeight);
    const onMove = (e: MouseEvent) => setY(e.clientY);
    const onFocus = (e: FocusEvent) => {
      const el = e.target as HTMLElement | null;
      if (el?.getBoundingClientRect) {
        const r = el.getBoundingClientRect();
        setY(r.top + r.height / 2);
      }
    };
    const onResize = () => setVh(window.innerHeight);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('focusin', onFocus);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('focusin', onFocus);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const bandHeight = 56;
  const top = Math.max(0, y - bandHeight / 2);
  return (
    <div aria-hidden="true" className="no-print">
      <div className="reading-ruler-shade" style={{ top: 0, height: top }} />
      <div ref={bandRef} className="reading-ruler-band" style={{ top, height: bandHeight }} />
      <div
        className="reading-ruler-shade"
        style={{ top: top + bandHeight, height: Math.max(0, vh - top - bandHeight) }}
      />
    </div>
  );
}
