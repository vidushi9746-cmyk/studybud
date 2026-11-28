'use client';
import React, { useMemo, useState } from 'react';
import { Share2, Copy, Download, Printer, Link as LinkIcon } from 'lucide-react';
import { useA11y } from '@/components/AccessibilityProvider';
import { buildReportData, encodeReport, reportToText, ShareOptions } from '@/lib/progressReport';
import type { QuizHistoryItem, StudySessionItem, WeakConceptEntry } from '@/types/study';

interface Props {
  quizHistory: QuizHistoryItem[];
  studyHistory: StudySessionItem[];
  weakConcepts: WeakConceptEntry[];
}

/**
 * Lets the student share a short progress summary with a parent, carer or teacher.
 * The student chooses exactly what is included. Nothing is uploaded: they copy, download,
 * print, or send it themselves.
 */
export default function ShareProgress({ quizHistory, studyHistory, weakConcepts }: Props) {
  const { announce } = useA11y();
  const [opts, setOpts] = useState<ShareOptions>({ name: '', days: true, scores: true, topics: false, concepts: true });
  const report = useMemo(() => buildReportData(opts, quizHistory, studyHistory, weakConcepts), [opts, quizHistory, studyHistory, weakConcepts]);
  const text = reportToText(report);
  const link = () => `${window.location.origin}/shared#${encodeReport(report)}`;
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const copy = async (what: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      announce(`${what} copied`);
    } catch {
      announce('Could not copy. Select the text and copy it by hand.');
    }
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'studybud-progress.txt';
    a.click();
    URL.revokeObjectURL(url);
    announce('Summary downloaded');
  };
  const share = async () => {
    try {
      await navigator.share({ title: 'My StudyBud progress', text, url: link() });
    } catch {
      /* the student closed the share sheet: nothing to do */
    }
  };
  const btn = 'inline-flex items-center gap-2 px-4 rounded-xl border-2 border-stone-500 dark:border-stone-400 font-semibold text-stone-900 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer';
  const tick = (key: keyof Omit<ShareOptions, 'name'>, label: string) => (
    <label className="flex items-center gap-3 cursor-pointer">
      <input type="checkbox" checked={opts[key]} onChange={(e) => setOpts((o) => ({ ...o, [key]: e.target.checked }))} className="w-5 h-5" />
      <span>{label}</span>
    </label>
  );

  return (
    <section aria-labelledby="share-heading" className="rounded-2xl border-2 border-indigo-300 dark:border-indigo-700 bg-indigo-50/50 dark:bg-indigo-950/20 p-4 space-y-4">
      <div>
        <h4 id="share-heading" className="font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
          <Share2 className="w-4 h-4" aria-hidden="true" /> Share your progress with a parent, carer or teacher
        </h4>
        <p className="text-stone-700 dark:text-stone-300 mt-1">
          You choose what is included. Nothing is sent anywhere until you copy or share it yourself. Your notes and answers are never included.
        </p>
      </div>
      <fieldset className="space-y-2">
        <legend className="font-semibold text-stone-900 dark:text-stone-100">Include</legend>
        {tick('days', 'Days I studied this week')}
        {tick('scores', 'My recent quiz scores')}
        {tick('concepts', 'Ideas I am practising')}
        {tick('topics', 'Topics I studied')}
      </fieldset>
      <div>
        <label htmlFor="share-name" className="block font-semibold text-stone-900 dark:text-stone-100">Name on the summary (optional)</label>
        <input
          id="share-name"
          type="text"
          maxLength={40}
          value={opts.name}
          onChange={(e) => setOpts((o) => ({ ...o, name: e.target.value }))}
          className="mt-1 w-full max-w-sm rounded-xl border-2 border-stone-400 dark:border-stone-500 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 p-2"
        />
      </div>
      <div>
        <h5 className="font-semibold text-stone-900 dark:text-stone-100">Preview</h5>
        <pre tabIndex={0} aria-label="Preview of the summary you will share" className="mt-1 whitespace-pre-wrap font-sans rounded-xl border-2 border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 p-3 max-h-64 overflow-auto">{text}</pre>
      </div>
      <div className="flex flex-wrap gap-2">
        {canShare && <button type="button" onClick={share} className={btn}><Share2 className="w-4 h-4" aria-hidden="true" /> Share</button>}
        <button type="button" onClick={() => copy('Summary', text)} className={btn}><Copy className="w-4 h-4" aria-hidden="true" /> Copy summary</button>
        <button type="button" onClick={() => copy('Link', link())} className={btn}><LinkIcon className="w-4 h-4" aria-hidden="true" /> Copy private link</button>
        <button type="button" onClick={download} className={btn}><Download className="w-4 h-4" aria-hidden="true" /> Download .txt</button>
        <a href={`/shared#${encodeReport(report)}`} target="_blank" rel="noopener" className={btn}><Printer className="w-4 h-4" aria-hidden="true" /> Open printable page<span className="sr-only"> (opens in a new tab)</span></a>
      </div>
      <p className="text-stone-700 dark:text-stone-300">
        The private link holds the summary inside the link itself, so anyone who has the link can read it. Only send it to people you trust.
      </p>
    </section>
  );
}
