'use client';
import { useEffect, useRef } from 'react';
import { WifiOff } from 'lucide-react';
import { useA11y } from '@/components/AccessibilityProvider';
import { useOnlineStatus } from '@/lib/useOnlineStatus';

/**
 * Registers the service worker (so StudyBud opens without internet after the first visit)
 * and shows a calm banner when the connection drops. Screen readers are told once, politely.
 */
export default function OfflineSupport() {
  const online = useOnlineStatus();
  const { announce } = useA11y();
  const first = useRef(true);

  useEffect(() => {
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      if (online) return;
    }
    announce(online ? 'You are back online.' : 'You are offline. Saved lessons, quizzes and read aloud still work.');
  }, [online, announce]);

  if (online) return null;
  return (
    <div
      role="status"
      className="no-print w-full border-b-2 border-amber-600 bg-amber-100 text-amber-950 dark:bg-amber-950 dark:text-amber-100 px-4 py-2 flex items-start gap-2"
      data-testid="offline-banner"
    >
      <WifiOff className="w-5 h-5 mt-1 shrink-0" aria-hidden="true" />
      <p>
        <strong>You are offline.</strong> You can still read your saved lesson, take its quiz, use hints and read aloud. Making a new explanation or quiz needs internet.
      </p>
    </div>
  );
}
