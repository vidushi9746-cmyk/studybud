'use client';
import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import TextToSpeech from '@/components/TextToSpeech';
import { useA11y } from '@/components/AccessibilityProvider';
import { SupportedLanguage } from '@/types/study';

interface ImageDescriptionProps {
  previewUrl: string;
  altText: string;
  fullDescription: string;
  language: SupportedLanguage;
  onAltTextChange: (value: string) => void;
}

/**
 * Shows an uploaded image together with the AI-written description, so a blind or
 * low-vision student can "see" the picture: a short alt text (editable), the full
 * description (readable and read-aloud), and a copy button for use in other tools.
 */
export default function ImageDescription({ previewUrl, altText, fullDescription, language, onAltTextChange }: ImageDescriptionProps) {
  const { announce } = useA11y();
  const [copied, setCopied] = useState(false);
  const shortAlt = altText || 'Uploaded study image (no short description was generated)';
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${shortAlt}\n\n${fullDescription}`);
      setCopied(true);
      announce('Image description copied');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      announce('Could not copy. Select the text and copy it manually.');
    }
  };
  return (
    <section
      aria-labelledby="image-desc-heading"
      className="mt-4 text-left rounded-2xl border-2 border-indigo-200 dark:border-indigo-800 bg-white dark:bg-stone-900 p-4 space-y-3"
    >
      <h4 id="image-desc-heading" className="font-bold text-stone-900 dark:text-stone-100">
        What is in this image
      </h4>
      <div className="flex flex-col sm:flex-row gap-4">
        {/* The alt text is the real accessible name of the picture */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={previewUrl} alt={shortAlt} className="max-h-40 max-w-full self-start rounded-xl border border-stone-300 dark:border-stone-700" />
        <div className="flex-1 min-w-0 space-y-2">
          <label htmlFor="image-alt-text" className="block font-semibold text-stone-800 dark:text-stone-200">
            Short description (you can edit it)
          </label>
          <textarea
            id="image-alt-text"
            rows={2}
            maxLength={200}
            value={altText}
            onChange={(e) => onAltTextChange(e.target.value)}
            className="w-full rounded-xl border-2 border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 p-2"
          />
        </div>
      </div>
      <details className="rounded-xl border border-stone-300 dark:border-stone-700 p-3" open>
        <summary className="font-semibold cursor-pointer text-stone-900 dark:text-stone-100">Full description, labels and key ideas</summary>
        <div className="mt-2 whitespace-pre-wrap text-stone-800 dark:text-stone-200 max-w-[70ch]" lang={language === 'English' ? 'en' : undefined}>
          {fullDescription}
        </div>
      </details>
      <div className="flex flex-wrap items-start gap-3">
        <TextToSpeech text={`${shortAlt}. ${fullDescription}`} language={language} label="Read description aloud" />
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-2 px-4 rounded-xl border-2 border-stone-400 dark:border-stone-500 font-semibold text-stone-900 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy description'}
        </button>
      </div>
    </section>
  );
}
