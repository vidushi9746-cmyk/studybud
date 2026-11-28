'use client';

import React from 'react';
import { ArrowRight, BookOpen, Sparkles, HelpCircle, RefreshCw, PartyPopper } from 'lucide-react';

interface NextStepCardProps {
  hasMaterial: boolean;
  hasExplanation: boolean;
  hasQuiz: boolean;
  hasRevision: boolean;
  busy: boolean;
  onLoadSample: () => void;
  onExplain: () => void;
  onQuiz: () => void;
  onJumpToQuiz: () => void;
}

/**
 * One clear "what do I do now?" card. Reduces overwhelm by showing a single
 * primary action, with a plain "Step X of 4" progress indicator.
 */
export default function NextStepCard({
  hasMaterial,
  hasExplanation,
  hasQuiz,
  hasRevision,
  busy,
  onLoadSample,
  onExplain,
  onQuiz,
  onJumpToQuiz,
}: NextStepCardProps) {
  let step = 1;
  let title = 'Add your study material';
  let body = 'Paste notes, upload a PDF or photo, or add a video or audio transcript below. Or try a sample lesson.';
  let action: { label: string; onClick: () => void; Icon: typeof ArrowRight } | null = {
    label: 'Try a sample lesson',
    onClick: onLoadSample,
    Icon: BookOpen,
  };

  if (hasMaterial) {
    step = 2;
    title = 'Get your explanation';
    body = 'Your material is ready. StudyBud will explain it clearly, in your language.';
    action = { label: 'Explain my material', onClick: onExplain, Icon: Sparkles };
  }
  if (hasExplanation) {
    step = 3;
    title = 'Check what you learned';
    body = 'Take a short, no-pressure quiz. There is no timer, and mistakes help StudyBud help you.';
    action = { label: 'Make my quiz', onClick: onQuiz, Icon: HelpCircle };
  }
  if (hasQuiz) {
    step = 3;
    title = 'Answer the quiz questions';
    body = 'Take your time. You can change your answer before you submit.';
    action = { label: 'Go to the quiz', onClick: onJumpToQuiz, Icon: ArrowRight };
  }
  if (hasRevision) {
    step = 4;
    title = 'Review and try again';
    body = 'Great effort. Read the revision, then retake the quiz whenever you feel ready.';
    action = { label: 'Make a fresh quiz', onClick: onQuiz, Icon: RefreshCw };
  }

  return (
    <section
      aria-labelledby="next-step-h"
      className="rounded-3xl border-4 border-indigo-600 dark:border-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 p-5 space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="font-bold text-indigo-900 dark:text-indigo-200 flex flex-wrap items-center gap-2">
          <PartyPopper className="w-5 h-5" aria-hidden="true" />
          Step {step} of 4
        </p>
        <progress value={step} max={4} className="w-24 h-2" aria-label={`Step ${step} of 4`} />
      </div>
      <h2 id="next-step-h" className="text-xl font-bold text-stone-900 dark:text-stone-50">
        {title}
      </h2>
      <p className="text-stone-800 dark:text-stone-200">{body}</p>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          disabled={busy}
          className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-indigo-700 hover:bg-indigo-800 text-white text-lg font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-wait cursor-pointer"
        >
          <action.Icon className="w-5 h-5" aria-hidden="true" />
          {busy ? 'Working on it…' : action.label}
        </button>
      )}
    </section>
  );
}
