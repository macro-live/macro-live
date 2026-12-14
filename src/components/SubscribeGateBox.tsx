import React, { useState, useEffect, useRef } from 'react';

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
      return window.localStorage.getItem(STORAGE_KEY) === 'true' ? 'unlocked' : 'locked';
    } catch {
      return 'locked';
    }
  });
  const [warning, setWarning] = useState<string>('');
  const leftTimeRef = useRef<number | null>(null);
  const doneRef = useRef<boolean>(false);

  useEffect(() => {
    onStatusChange(status === 'unlocked');
  }, [status, onStatusChange]);

  useEffect(() => {
    const syncState = () => {
      try {
        if (window.localStorage.getItem(STORAGE_KEY) === 'true') {
          doneRef.current = true;
          leftTimeRef.current = null;
          setStatus('unlocked');
          setWarning('');
        }
      } catch {
        // Ignore storage restrictions
      }
    };

    window.addEventListener(SYNC_EVENT, syncState);
    window.addEventListener('storage', syncState);
    return () => {
      window.removeEventListener(SYNC_EVENT, syncState);
      window.removeEventListener('storage', syncState);
    };
  }, []);

  const unlockNow = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    leftTimeRef.current = null;
    try {
      window.localStorage.setItem(STORAGE_KEY, 'true');
    } catch {
      // Ignore storage restrictions
    }
    setStatus('unlocked');
    setWarning('');
    window.dispatchEvent(new Event(SYNC_EVENT));
  };

  useEffect(() => {
    if (status !== 'verifying') return;

    const handleReturn = () => {
      if (doneRef.current) return;

      if (document.hidden) {
        if (!leftTimeRef.current) {
          leftTimeRef.current = Date.now();
        }
        return;
      }

      if (leftTimeRef.current) {
        const elapsed = (Date.now() - leftTimeRef.current) / 1000;
        if (elapsed >= MIN_SECONDS_ON_YT) {
          unlockNow();
        } else {
          leftTimeRef.current = null;
          setStatus('locked');
          setWarning('Subscribe to @macro_amv on YouTube first, then click "I SUBSCRIBED".');
        }
      }
    };

    document.addEventListener('visibilitychange', handleReturn);
    window.addEventListener('focus', handleReturn);
    return () => {
      document.removeEventListener('visibilitychange', handleReturn);
      window.removeEventListener('focus', handleReturn);
    };
  }, [status]);

  const handleSubscribeClick = () => {
    if (status === 'unlocked') return;
    doneRef.current = false;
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
                  ? 'animate-ping bg-amber-400'
                  : 'bg-red-500'
              }`}
            />
            <p
              className={`text-xs font-bold uppercase tracking-wider ${
                isUnlocked ? 'text-emerald-400' : 'text-white'
              }`}
            >
              {isUnlocked
                ? '✓ YOUTUBE SUBSCRIBED — UNLOCKED'
                : isVerifying
                ? 'CLICK "I SUBSCRIBED" AFTER SUBSCRIBING'
                : 'SUBSCRIBE TO MACRO LIVE (@MACRO_AMV)'}
            </p>
          </div>
          <p className="text-[11px] text-zinc-400">
            {isUnlocked
              ? 'Verification complete. You can now submit your application.'
              : isVerifying
              ? 'Once you subscribe on YouTube, come back and click I SUBSCRIBED.'
              : subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href={CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleSubscribeClick}
            className={`rounded px-3.5 py-2 text-center text-xs font-extrabold uppercase tracking-wider transition-all ${
              isUnlocked
                ? 'bg-emerald-500 text-black hover:bg-emerald-400'
                : isVerifying
                ? 'bg-amber-500 text-black hover:bg-amber-400'
                : 'bg-red-600 text-white hover:bg-red-500'
            }`}
          >
            {isUnlocked
              ? 'SUBSCRIBED ✓'
              : isVerifying
              ? 'OPEN YOUTUBE ↗'
              : 'SUBSCRIBE NOW ↗'}
          </a>

          {!isUnlocked && (isVerifying || Boolean(warning)) && (
            <button
              type="button"
              onClick={unlockNow}
              className="rounded border border-emerald-400/70 bg-emerald-950/50 px-3 py-2 text-xs font-bold uppercase tracking-wider text-emerald-300 hover:bg-emerald-900/60 cursor-pointer"
            >
              I SUBSCRIBED
            </button>
          )}
        </div>
      </div>

      {warning && (
        <p className="mt-2.5 text-[11px] font-semibold tracking-wide text-red-400">
          {warning}
        </p>
      )}
    </div>
  );
};
