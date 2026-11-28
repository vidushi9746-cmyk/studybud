'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Volume2, Play, Pause, Square, SkipBack, SkipForward, AlertCircle } from 'lucide-react';
import { SupportedLanguage } from '@/types/study';
import { cleanTextForSpeech } from '@/lib/speechCleaner';

interface TextToSpeechProps {
  text: string;
  language?: SupportedLanguage;
  label?: string;
}

const LANGUAGE_LOCALES: Record<SupportedLanguage, string[]> = {
  English: ['en-IN', 'en-US', 'en-GB', 'en'],
  Hindi: ['hi-IN', 'hi'],
  Kannada: ['kn-IN', 'kn'],
  Hinglish: ['en-IN', 'hi-IN', 'en'],
};

const RATES = [0.6, 0.8, 1, 1.25, 1.5, 2];

/** Splits clean speech text into sentences (handles Latin and Devanagari/Kannada full stops). */
function splitSentences(text: string): string[] {
  const parts = text.match(/[^.!?।\n]+[.!?।]*\s*/g) ?? [text];
  return parts.map((p) => p.trim()).filter(Boolean);
}

export default function TextToSpeech({ text, language = 'English', label = 'Read aloud' }: TextToSpeechProps) {
  const [supported, setSupported] = useState(false);
  const [state, setState] = useState<'idle' | 'playing' | 'paused'>('idle');
  const [rate, setRate] = useState(1);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceURI, setVoiceURI] = useState<string>('auto');
  const [index, setIndex] = useState(0);
  const [wordRange, setWordRange] = useState<[number, number] | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  // Refs let utterance callbacks see the latest values without re-binding
  const indexRef = useRef(0);
  const stateRef = useRef<'idle' | 'playing' | 'paused'>('idle');
  const rateRef = useRef(1);
  const runId = useRef(0);

  const sentences = useMemo(() => splitSentences(cleanTextForSpeech(text)), [text]);
  const sentencesRef = useRef<string[]>(sentences);
  sentencesRef.current = sentences;

  const setPlayState = (s: 'idle' | 'playing' | 'paused') => {
    stateRef.current = s;
    setState(s);
  };

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    setSupported(true);
    const update = () => setVoices(window.speechSynthesis.getVoices());
    update();
    window.speechSynthesis.addEventListener?.('voiceschanged', update);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', update);
      window.speechSynthesis.cancel();
    };
  }, []);

  const languageVoices = useMemo(() => {
    const locales = LANGUAGE_LOCALES[language] ?? ['en'];
    const matches = voices.filter((v) => locales.some((l) => v.lang.toLowerCase().startsWith(l.toLowerCase().slice(0, 2))));
    // Hinglish is Latin script, so English voices are the right choice
    return matches;
  }, [voices, language]);

  const pickVoice = useCallback((): SpeechSynthesisVoice | null => {
    if (voiceURI !== 'auto') {
      const chosen = voices.find((v) => v.voiceURI === voiceURI);
      if (chosen) return chosen;
    }
    const locales = LANGUAGE_LOCALES[language] ?? ['en'];
    for (const l of locales) {
      const m = voices.find((v) => v.lang.toLowerCase() === l.toLowerCase()) ??
        voices.find((v) => v.lang.toLowerCase().startsWith(l.toLowerCase()));
      if (m) return m;
    }
    return null;
  }, [voices, voiceURI, language]);

  const noMatchingVoice = supported && voices.length > 0 && language !== 'English' && languageVoices.length === 0;

  const stop = useCallback(() => {
    runId.current += 1;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    indexRef.current = 0;
    setIndex(0);
    setWordRange(null);
    setPlayState('idle');
  }, []);

  const speakFrom = useCallback(
    (i: number) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      const list = sentencesRef.current;
      if (i < 0 || i >= list.length) {
        stop();
        return;
      }
      runId.current += 1;
      const myRun = runId.current;
      window.speechSynthesis.cancel();
      indexRef.current = i;
      setIndex(i);
      setWordRange(null);
      const sentence = list[i];
      const u = new SpeechSynthesisUtterance(sentence);
      u.rate = rateRef.current;
      const v = pickVoice();
      if (v) {
        u.voice = v;
        u.lang = v.lang;
      }
      u.onboundary = (e) => {
        if (runId.current !== myRun) return;
        const start = e.charIndex;
        let end = start + (e.charLength || 0);
        if (!e.charLength) {
          const rest = sentence.slice(start);
          const m = rest.match(/^\S+/);
          end = start + (m ? m[0].length : 1);
        }
        setWordRange([start, end]);
      };
      u.onend = () => {
        if (runId.current !== myRun) return;
        if (stateRef.current === 'playing') speakFrom(indexRef.current + 1);
      };
      u.onerror = () => {
        if (runId.current !== myRun) return;
        // 'canceled' / 'interrupted' are expected when skipping; anything else ends playback
        if (stateRef.current === 'playing') setPlayState('idle');
      };
      setPlayState('playing');
      window.speechSynthesis.speak(u);
    },
    [pickVoice, stop]
  );

  // Stop when the text changes
  useEffect(() => {
    stop();
  }, [text, stop]);

  const play = useCallback(() => {
    if (stateRef.current === 'paused') {
      window.speechSynthesis.resume();
      setPlayState('playing');
      return;
    }
    speakFrom(0);
  }, [speakFrom]);

  const pause = useCallback(() => {
    window.speechSynthesis.pause();
    setPlayState('paused');
  }, []);

  const toggle = useCallback(() => {
    if (stateRef.current === 'playing') pause();
    else play();
  }, [pause, play]);

  const changeRate = (r: number) => {
    setRate(r);
    rateRef.current = r;
    // Restart the current sentence at the new speed
    if (stateRef.current !== 'idle') speakFrom(indexRef.current);
  };

  // R key (from the shortcuts handler) toggles the reader that is most visible on screen
  useEffect(() => {
    const onToggle = () => {
      const roots = Array.from(document.querySelectorAll<HTMLElement>('[data-tts-root]'));
      if (roots.length === 0 || !rootRef.current) return;
      const mid = window.innerHeight / 2;
      let best = roots[0];
      let bestDist = Infinity;
      for (const r of roots) {
        const b = r.getBoundingClientRect();
        const d = Math.abs((b.top + b.bottom) / 2 - mid);
        if (d < bestDist) {
          bestDist = d;
          best = r;
        }
      }
      if (best === rootRef.current) toggle();
    };
    window.addEventListener('studybud:tts-toggle', onToggle);
    return () => window.removeEventListener('studybud:tts-toggle', onToggle);
  }, [toggle]);

  if (!supported) {
    return (
      <p className="text-sm text-stone-600 dark:text-stone-300" role="note">
        Read-aloud is not available in this browser. Try Chrome, Edge or Safari.
      </p>
    );
  }

  const active = state !== 'idle';
  const current = sentences[index] ?? '';
  const btn =
    'inline-flex items-center justify-center gap-2 rounded-xl border-2 border-indigo-700 dark:border-indigo-300 font-semibold cursor-pointer px-3 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors';

  return (
    <div ref={rootRef} data-tts-root className="no-print" role="group" aria-label="Read aloud controls">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={toggle}
          className={`${btn} ${state === 'playing' ? 'bg-indigo-700 text-white hover:bg-indigo-800 dark:bg-indigo-600' : 'text-indigo-900 dark:text-indigo-100'}`}
          aria-pressed={state === 'playing'}
        >
          {state === 'playing' ? (
            <>
              <Pause className="w-4 h-4" aria-hidden="true" /> Pause
            </>
          ) : state === 'paused' ? (
            <>
              <Play className="w-4 h-4" aria-hidden="true" /> Resume
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4" aria-hidden="true" /> {label}
            </>
          )}
        </button>
        {active && (
          <button type="button" onClick={stop} className={`${btn} text-indigo-900 dark:text-indigo-100`}>
            <Square className="w-4 h-4" aria-hidden="true" /> Stop
          </button>
        )}
        <label className="flex items-center gap-2 text-sm font-semibold">
          <span>Speed</span>
          <select
            value={rate}
            onChange={(e) => changeRate(Number(e.target.value))}
            className="rounded-xl border-2 border-stone-400 dark:border-stone-500 bg-white dark:bg-stone-800 px-2 py-1 cursor-pointer"
          >
            {RATES.map((r) => (
              <option key={r} value={r}>
                {r === 1 ? 'Normal' : `${r}x`}
              </option>
            ))}
          </select>
        </label>
        {languageVoices.length > 1 && (
          <label className="flex items-center gap-2 text-sm font-semibold">
            <span>Voice</span>
            <select
              value={voiceURI}
              onChange={(e) => {
                setVoiceURI(e.target.value);
                if (stateRef.current !== 'idle') stop();
              }}
              className="max-w-[12rem] rounded-xl border-2 border-stone-400 dark:border-stone-500 bg-white dark:bg-stone-800 px-2 py-1 cursor-pointer"
            >
              <option value="auto">Automatic</option>
              {languageVoices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {noMatchingVoice && (
        <p className="mt-2 text-sm flex items-start gap-2 text-amber-900 dark:text-amber-200" role="note">
          <AlertCircle className="w-4 h-4 mt-1 shrink-0" aria-hidden="true" />
          <span>
            Your device has no {language} voice installed, so it may read this with an English voice. You can add one in
            your device&apos;s speech or language settings.
          </span>
        </p>
      )}

      {/* "Now reading" dock: always visible while audio plays, so the student never loses their place */}
      {active && (
        <div
          className="fixed bottom-3 left-1/2 -translate-x-1/2 z-[80] w-[min(46rem,calc(100vw-1.5rem))] rounded-2xl border-4 border-indigo-700 dark:border-yellow-300 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-2xl p-4 space-y-3 no-print"
          role="region"
          aria-label="Now reading"
        >
          <div className="flex items-center justify-between gap-2 text-sm font-semibold text-stone-600 dark:text-stone-300">
            <span>
              Sentence {Math.min(index + 1, sentences.length)} of {sentences.length}
              {state === 'paused' ? ' (paused)' : ''}
            </span>
            <progress
              className="w-32 h-2"
              value={index + 1}
              max={sentences.length}
              aria-label="Reading progress"
            />
          </div>
          {/* Visual caption only. Screen reader users already have the full text on the page. */}
          <p className="text-lg leading-relaxed font-medium" aria-hidden="true">
            {wordRange ? (
              <>
                {current.slice(0, wordRange[0])}
                <mark className="tts-word">{current.slice(wordRange[0], wordRange[1])}</mark>
                {current.slice(wordRange[1])}
              </>
            ) : (
              current
            )}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => speakFrom(Math.max(0, indexRef.current - 1))}
              className={`${btn} text-indigo-900 dark:text-indigo-100`}
              aria-label="Previous sentence"
            >
              <SkipBack className="w-4 h-4" aria-hidden="true" /> Back
            </button>
            <button
              type="button"
              onClick={toggle}
              className={`${btn} bg-indigo-700 text-white hover:bg-indigo-800 dark:bg-indigo-600`}
            >
              {state === 'playing' ? (
                <>
                  <Pause className="w-4 h-4" aria-hidden="true" /> Pause
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" aria-hidden="true" /> Resume
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => speakFrom(indexRef.current + 1)}
              className={`${btn} text-indigo-900 dark:text-indigo-100`}
              aria-label="Next sentence"
            >
              Next <SkipForward className="w-4 h-4" aria-hidden="true" />
            </button>
            <button type="button" onClick={stop} className={`${btn} text-indigo-900 dark:text-indigo-100 ml-auto`}>
              <Square className="w-4 h-4" aria-hidden="true" /> Stop
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
