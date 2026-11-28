/**
 * Accessibility settings model for StudyBud.
 * Stored only in the browser (localStorage). Nothing here is ever sent to a
 * server, and the app never asks a student to say whether they have a disability:
 * presets are named after *how you like to read/learn*, not after a diagnosis.
 */

export type ThemeChoice = 'system' | 'light' | 'dark' | 'sepia' | 'contrast';
export type FontChoice = 'default' | 'lexend' | 'atkinson' | 'dyslexic';
export type PresetId =
  | 'standard'
  | 'easy-reading'
  | 'low-vision'
  | 'focus'
  | 'calm'
  | 'motor'
  | 'custom';

export interface A11ySettings {
  theme: ThemeChoice;
  /** Root text scale, 1 = 100% */
  fontScale: number;
  font: FontChoice;
  /** Line height multiplier; 0 = use the app default */
  lineHeight: number;
  /** em */
  letterSpacing: number;
  /** em */
  wordSpacing: number;
  reduceMotion: boolean;
  calmMode: boolean;
  largeTargets: boolean;
  readingRuler: boolean;
  focusMode: boolean;
  shortcuts: boolean;
  /** Scroll to new results automatically */
  autoScroll: boolean;
  preset: PresetId;
  onboarded: boolean;
}

export const DEFAULT_A11Y: A11ySettings = {
  theme: 'system',
  fontScale: 1,
  font: 'default',
  lineHeight: 0,
  letterSpacing: 0,
  wordSpacing: 0,
  reduceMotion: false,
  calmMode: false,
  largeTargets: false,
  readingRuler: false,
  focusMode: false,
  shortcuts: true,
  autoScroll: true,
  preset: 'standard',
  onboarded: false,
};

export interface PresetDef {
  id: Exclude<PresetId, 'custom'>;
  label: string;
  description: string;
  settings: Partial<A11ySettings>;
}

/** Presets are phrased around reading and learning styles, never diagnoses. */
export const PRESETS: PresetDef[] = [
  {
    id: 'standard',
    label: 'Standard',
    description: 'The default look. Good for most people.',
    settings: { ...DEFAULT_A11Y, onboarded: true, preset: 'standard' },
  },
  {
    id: 'easy-reading',
    label: 'Easy reading',
    description: 'Friendly letter shapes, wider spacing, warm low-glare paper colours and a reading ruler.',
    settings: {
      theme: 'sepia',
      font: 'lexend',
      fontScale: 1.15,
      lineHeight: 1.9,
      letterSpacing: 0.05,
      wordSpacing: 0.12,
      readingRuler: true,
      preset: 'easy-reading',
    },
  },
  {
    id: 'low-vision',
    label: 'Large and clear',
    description: 'Big text, maximum contrast, big buttons and a very visible focus outline.',
    settings: {
      theme: 'contrast',
      font: 'atkinson',
      fontScale: 1.5,
      lineHeight: 1.8,
      letterSpacing: 0.03,
      largeTargets: true,
      preset: 'low-vision',
    },
  },
  {
    id: 'focus',
    label: 'Focus helper',
    description: 'Hides everything except the current step, adds a gentle study timer and a reading ruler.',
    settings: {
      theme: 'light',
      font: 'lexend',
      fontScale: 1.1,
      lineHeight: 1.8,
      focusMode: true,
      readingRuler: true,
      reduceMotion: true,
      preset: 'focus',
    },
  },
  {
    id: 'calm',
    label: 'Calm and quiet',
    description: 'Muted colours, no animation or decoration, predictable layout and no surprises.',
    settings: {
      theme: 'sepia',
      calmMode: true,
      reduceMotion: true,
      lineHeight: 1.7,
      autoScroll: false,
      preset: 'calm',
    },
  },
  {
    id: 'motor',
    label: 'Easy to tap and type',
    description: 'Extra large buttons, keyboard shortcuts on, and voice input is always one click away.',
    settings: {
      largeTargets: true,
      fontScale: 1.15,
      shortcuts: true,
      preset: 'motor',
    },
  },
];

const KEY = 'studybud_a11y_v2';
const LEGACY_PREFS_KEY = 'studybud_preferences_v1';

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function sanitizeA11y(input: Partial<A11ySettings>): A11ySettings {
  const s = { ...DEFAULT_A11Y, ...input };
  s.fontScale = clamp(Number(s.fontScale) || 1, 0.9, 2);
  s.lineHeight = s.lineHeight === 0 ? 0 : clamp(Number(s.lineHeight) || 0, 1.2, 2.6);
  s.letterSpacing = clamp(Number(s.letterSpacing) || 0, 0, 0.2);
  s.wordSpacing = clamp(Number(s.wordSpacing) || 0, 0, 0.5);
  if (!['system', 'light', 'dark', 'sepia', 'contrast'].includes(s.theme)) s.theme = 'system';
  if (!['default', 'lexend', 'atkinson', 'dyslexic'].includes(s.font)) s.font = 'default';
  return s;
}

export function loadA11y(): A11ySettings {
  if (typeof window === 'undefined') return DEFAULT_A11Y;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return sanitizeA11y(JSON.parse(raw));
    // Migrate the older 3 toggles (font size / high contrast / dyslexic font)
    const legacyRaw = localStorage.getItem(LEGACY_PREFS_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw);
      const migrated: Partial<A11ySettings> = {};
      if (legacy.fontSize === 'large') migrated.fontScale = 1.2;
      if (legacy.fontSize === 'xlarge') migrated.fontScale = 1.4;
      if (legacy.highContrast) migrated.theme = 'contrast';
      if (legacy.dyslexicFont) {
        migrated.font = 'lexend';
        migrated.letterSpacing = 0.04;
        migrated.wordSpacing = 0.08;
        migrated.lineHeight = 1.75;
      }
      if (Object.keys(migrated).length > 0) {
        return sanitizeA11y({ ...migrated, onboarded: true, preset: 'custom' });
      }
    }
  } catch {
    /* ignore corrupted storage */
  }
  return DEFAULT_A11Y;
}

export function saveA11y(settings: A11ySettings): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    /* private mode / quota */
  }
}

export function resolveTheme(theme: ThemeChoice): 'light' | 'dark' | 'sepia' | 'contrast' {
  if (theme !== 'system') return theme;
  if (typeof window === 'undefined') return 'light';
  if (window.matchMedia?.('(prefers-contrast: more)').matches) return 'contrast';
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** Writes the settings onto <html> as data attributes + CSS variables. */
export function applyA11yToDocument(s: A11ySettings): void {
  const root = document.documentElement;
  root.setAttribute('data-theme', resolveTheme(s.theme));
  root.setAttribute('data-font', s.font);
  root.style.setProperty('--a11y-font-scale', String(s.fontScale));
  const custom = s.lineHeight > 0 || s.letterSpacing > 0 || s.wordSpacing > 0;
  if (custom) root.setAttribute('data-spacing', 'custom');
  else root.removeAttribute('data-spacing');
  root.style.setProperty('--a11y-line-height', String(s.lineHeight || 1.6));
  root.style.setProperty('--a11y-letter-spacing', `${s.letterSpacing}em`);
  root.style.setProperty('--a11y-word-spacing', `${s.wordSpacing}em`);
  if (s.reduceMotion) root.setAttribute('data-motion', 'reduce');
  else root.removeAttribute('data-motion');
  root.setAttribute('data-calm', String(s.calmMode));
  if (s.largeTargets) root.setAttribute('data-targets', 'large');
  else root.removeAttribute('data-targets');
}

/**
 * Tiny script injected in <head> so the saved theme, font and text size are
 * applied before first paint (no flash of the wrong theme for light-sensitive
 * students). Mirrors applyA11yToDocument for the most visible settings.
 */
export const A11Y_BOOT_SCRIPT = `(function(){try{
var d=document.documentElement,r=localStorage.getItem('${KEY}'),s=r?JSON.parse(r):{};
var t=s.theme||'system';
if(t==='system'){var m=window.matchMedia;t=m&&m('(prefers-contrast: more)').matches?'contrast':(m&&m('(prefers-color-scheme: dark)').matches?'dark':'light');}
d.setAttribute('data-theme',t);
d.setAttribute('data-font',s.font||'default');
if(s.fontScale)d.style.setProperty('--a11y-font-scale',s.fontScale);
if(s.reduceMotion)d.setAttribute('data-motion','reduce');
if(s.calmMode)d.setAttribute('data-calm','true');
if(s.largeTargets)d.setAttribute('data-targets','large');
if(s.lineHeight||s.letterSpacing||s.wordSpacing){d.setAttribute('data-spacing','custom');
d.style.setProperty('--a11y-line-height',s.lineHeight||1.6);
d.style.setProperty('--a11y-letter-spacing',(s.letterSpacing||0)+'em');
d.style.setProperty('--a11y-word-spacing',(s.wordSpacing||0)+'em');}
}catch(e){document.documentElement.setAttribute('data-theme','light');}})();`;
