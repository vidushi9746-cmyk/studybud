'use client';

import React, { useEffect, useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Scissors, Baby, List, Network, ListOrdered, Undo2, Download, Printer, Copy, Check } from 'lucide-react';
import TextToSpeech from '@/components/TextToSpeech';
import { useA11y } from '@/components/AccessibilityProvider';
import { formatExplanationForDisplay } from '@/lib/explanationFormatter';
import { SupportedLanguage } from '@/types/study';

type Mode = 'original' | 'shorter' | 'simpler' | 'bullets' | 'mindmap' | 'steps';

const MODES: { id: Exclude<Mode, 'original'>; label: string; Icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' }> }[] = [
  { id: 'shorter', label: 'Make it shorter', Icon: Scissors },
  { id: 'simpler', label: 'Use simpler words', Icon: Baby },
  { id: 'bullets', label: 'Bullet points', Icon: List },
  { id: 'steps', label: 'Step by step', Icon: ListOrdered },
  { id: 'mindmap', label: 'Mind map', Icon: Network },
];

const LANG_CODE: Record<SupportedLanguage, string> = {
  English: 'en',
  Hindi: 'hi',
  Kannada: 'kn',
  Hinglish: 'en-IN',
};

/** Strips Markdown so exported .txt files and braille displays get clean text. */
function toPlainText(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, '')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/^\s*[-*]\s+/gm, '• ')
    .replace(/`/g, '')
    .trim();
}

export default function ExplanationView({
  explanation,
  language,
  title = 'StudyBud explanation',
}: {
  explanation: string;
  language: SupportedLanguage;
  title?: string;
}) {
  const { announce } = useA11y();
  const [versions, setVersions] = useState<Partial<Record<Mode, string>>>({ original: explanation });
  const [mode, setMode] = useState<Mode>('original');
  const [loading, setLoading] = useState<Mode | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // A brand new explanation resets everything
  useEffect(() => {
    setVersions({ original: explanation });
    setMode('original');
    setError(null);
  }, [explanation]);

  const shown = versions[mode] ?? explanation;
  const display = useMemo(() => formatExplanationForDisplay(shown), [shown]);

  const choose = async (next: Mode) => {
    setError(null);
    if (versions[next]) {
      setMode(next);
      announce(next === 'original' ? 'Showing the original explanation' : 'Showing your new version');
      return;
    }
    setLoading(next);
    announce('Rewriting, one moment');
    try {
      const res = await fetch('/api/study', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'transform', mode: next, material: versions.original ?? explanation, language }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.details || data.error || 'Could not rewrite the text');
      setVersions((v) => ({ ...v, [next]: data.explanation }));
      setMode(next);
      announce('New version ready');
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Something went wrong. Please try again.';
      setError(msg);
      announce(msg, 'assertive');
    } finally {
      setLoading(null);
    }
  };

  const download = () => {
    const blob = new Blob([`${title}\n\n${toPlainText(shown)}\n`], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'studybud-explanation.txt';
    a.click();
    URL.revokeObjectURL(url);
    announce('Text file downloaded');
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(toPlainText(shown));
      setCopied(true);
      announce('Copied to clipboard');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      announce('Copy is not available in this browser', 'assertive');
    }
  };

  const chip =
    'inline-flex items-center gap-2 px-3 rounded-xl border-2 text-base font-semibold cursor-pointer transition-colors disabled:opacity-60 disabled:cursor-wait';

  return (
    <div className="space-y-4">
      <TextToSpeech text={shown} language={language} label="Read aloud" />

      <section aria-label="Change how this is written" className="no-print space-y-2">
        <p className="font-semibold">Change how this is written</p>
        <div className="flex flex-wrap gap-2">
          {MODES.map(({ id, label, Icon }) => {
            const active = mode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => choose(id)}
                disabled={loading !== null}
                aria-pressed={active}
                className={`${chip} ${
                  active
                    ? 'bg-indigo-700 text-white border-indigo-700 dark:bg-yellow-300 dark:text-black dark:border-yellow-300'
                    : 'border-stone-400 dark:border-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                {loading === id ? 'Working…' : label}
              </button>
            );
          })}
          {mode !== 'original' && (
            <button
              type="button"
              onClick={() => choose('original')}
              className={`${chip} border-stone-400 dark:border-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800`}
            >
              <Undo2 className="w-4 h-4" aria-hidden="true" /> Back to original
            </button>
          )}
        </div>
        {error && (
          <p role="alert" className="text-base p-3 rounded-xl border-2 border-rose-600 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100">
            {error}
          </p>
        )}
      </section>

      <div
        className="print-area prose prose-base dark:prose-invert text-stone-900 dark:text-stone-100 leading-relaxed space-y-4"
        lang={LANG_CODE[language]}
        tabIndex={0}
        aria-label={`${title}${mode !== 'original' ? `, ${MODES.find((m) => m.id === mode)?.label.toLowerCase()} version` : ''}`}
      >
        <ReactMarkdown>{display}</ReactMarkdown>
      </div>

      <section aria-label="Save or share" className="no-print flex flex-wrap items-center gap-2 pt-2 border-t-2 border-stone-200 dark:border-stone-700">
        <span className="font-semibold mr-1">Take it with you:</span>
        <button type="button" onClick={download} className={`${chip} border-stone-400 dark:border-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800`}>
          <Download className="w-4 h-4" aria-hidden="true" /> Plain text (.txt)
        </button>
        <button type="button" onClick={() => window.print()} className={`${chip} border-stone-400 dark:border-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800`}>
          <Printer className="w-4 h-4" aria-hidden="true" /> Large-print / PDF
        </button>
        <button type="button" onClick={copy} className={`${chip} border-stone-400 dark:border-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800`}>
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </section>
    </div>
  );
}
