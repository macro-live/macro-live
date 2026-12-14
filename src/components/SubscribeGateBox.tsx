import React, { useState, useEffect, useRef, useCallback } from 'react';

interface SubscribeGateBoxProps {
  subtitle: string;
  onStatusChange: (isUnlocked: boolean) => void;
}

const STORAGE_KEY = 'macro_live_yt_verified';
const SYNC_EVENT = 'macro-live-yt-sync';
const CHANNEL_URL = 'https://www.youtube.com/@macro_amv?sub_confirmation=1';
const MIN_SECONDS_ON_YT = 2;

export const SubscribeGateBox: React.FC<SubscribeGateBoxProps> = ({
  subtitle,
  onStatusChange,
}) => {
  const [status, setStatus] = useState<'locked' | 'verifying' | 'unlocked'>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'true' ? 'unlocked' : 'locked';
    } catch {
      return 'locked';
    }
  });
  const [warning, setWarning] = useState<string>('');
  const leftTimeRef = useRef<number | null>(null);
  const unlockProcessedRef = useRef<boolean>(false);

  const markUnlocked = useCallback(() => {
    if (unlockProcessedRef.current) return;
    unlockProcessedRef.current = true;
    leftTimeRef.current = null;

    try {
      localStorage.setItem(STORAGE_KEY, 'true');
    } catch {
      // Ignore storage errors in restricted browsing modes
    }

    setStatus('unlocked');
    setWarning('');
    window.dispatchEvent(new Event(SYNC_EVENT));
  }, []);

  useEffect(() => {
    onStatusChange(status === 'unlocked');
  }, [status, onStatusChange]);

  useEffect(() => {
    const handleSync = () => {
      try {
        if (localStorage.getItem(STORAGE_KEY) === 'true') {
          unlockProcessedRef.current = true;
          leftTimeRef.current = null;
          setStatus('unlocked');
          setWarning('');
        }
      } catch {
        // Ignore storage errors
      }
    };

    window.addEventListener(SYNC_EVENT, handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener(SYNC_EVENT, handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  useEffect(() => {
    if (status !== 'verifying') return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (!leftTimeRef.current) {
          leftTimeRef.current = Date.now();
        }
        return;
      }

      if (leftTimeRef.current && !unlockProcessedRef.current) {
        const elapsedSeconds = (Date.now() - leftTimeRef.current) / 1000;
        if (elapsedSeconds >= MIN_SECONDS_ON_YT) {
          markUnlocked();
        } else {
          leftTimeRef.current = null;
          setStatus('locked');
          setWarning(
            'Subscribe to @macro_amv on YouTube first, then click "I SUBSCRIBED" to unlock.'
          );
        }
      }
    };

    const handleWindowFocus = () => {
      if (document.hidden || unlockProcessedRef.current) return;
      if (leftTimeRef.current) {
        const elapsedSeconds = (Date.now() - leftTimeRef.current) / 1000;
        if (elapsedSeconds >= MIN_SECONDS_ON_YT) {
          markUnlocked();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleWindowFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleWindowFocus);
    };
  }, [status, markUnlocked]);

  const handleLinkClick = () => {
    if (status === 'unlocked') return;
    unlockProcessedRef.current = false;
    setWarning('');
    setStatus('verifying');
    leftTimeRef.current = Date.now();
  };

  const isUnlocked = status === 'unlocked';
  const isVerifying = status === 'verifying';

  return (
    <div
      className={`rounded-md border p-4 font-mono transition-all duration-300 ${
        isUnlocked
          ? 'border-emerald-400 bg-emerald-950/35 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
          : isVerifying
          ? 'border-amber-400 bg-amber-950/20'
          : 'border-zinc-700 bg-zinc-950/70'
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span
              className={`inline-block h-2.5 w-2.5 rounded-sm ${
                isUnlocked
                  ? 'bg-emerald-400'
                  : isVerifying
                  ? 'animate-ping bg-amber-4
