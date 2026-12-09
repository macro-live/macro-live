import React, { useState, useEffect, useRef } from 'react';

interface SubscribeGateBoxProps {
  subtitle: string;
  onStatusChange: (isUnlocked: boolean) => void;
}

const STORAGE_KEY = 'macro_live_yt_verified';
const SYNC_EVENT = 'macro-live-yt-sync';
const CHANNEL_URL = 'https://www.youtube.com/@macro_amv?sub_confirmation=1';

export const SubscribeGateBox: React.FC<SubscribeGateBoxProps> = ({
  subtitle,
  onStatusChange,
}) => {
  const [status, setStatus] = useState<'locked' | 'verifying' | 'unlocked'>(() =>
    localStorage.getItem(STORAGE_KEY) === 'true' ? 'unlocked' : 'locked'
  );
  const [warning, setWarning] = useState<string>('');
  const leftTimeRef = useRef<number | null>(null);

  useEffect(() => {
    onStatusChange(status === 'unlocked');
  }, [status, onStatusChange]);

  useEffect(() => {
    const handleSync = () => {
      if (localStorage.getItem(STORAGE_KEY) === 'true') {
        setStatus('unlocked');
        setWarning('');
      }
    };
    window.addEventListener(SYNC_EVENT, handleSync);
    return () => window.removeEventListener(SYNC_EVENT, handleSync);
  }, []);

  useEffect(() => {
    if (status !== 'verifying') return;

    const checkReturn = () => {
      if (document.hidden) {
        leftTimeRef.current = Date.now();
        return;
      }

      if (leftTimeRef.current) {
        const elapsedSeconds = (Date.now() - leftTimeRef.current) / 1000;
        if (elapsedSeconds >= 4) {
          localStorage.setItem(STORAGE_KEY, 'true');
          setStatus('unlocked');
          setWarning('');
          window.dispatchEvent(new Event(SYNC_EVENT));
        } else {
          setStatus('locked');
          setWarning('OPEN YOUTUBE & TAP SUBSCRIBE FIRST — DO NOT INSTANTLY CLOSE.');
        }
        leftTimeRef.current = null;
      }
    };

    document.addEventListener('visibilitychange', checkReturn);
    window.addEventListener('focus', checkReturn);
    return () => {
      document.removeEventListener('visibilitychange', checkReturn);
      window.removeEventListener('focus', checkReturn);
    };
  }, [status]);

  const handleLinkClick = () => {
    if (status === 'unlocked') return;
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
                ? 'WAITING FOR YOUTUBE SUBSCRIPTION...'
                : 'SUBSCRIBE TO MACRO LIVE (@MACRO_AMV)'}
            </p>
          </div>
          <p className="text-[11px] text-zinc-400">
            {isUnlocked
              ? 'Verification complete. You can now submit your application.'
              : subtitle}
          </p>
        </div>

        <a
          href={CHANNEL_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleLinkClick}
          className={`shrink-0 rounded px-3.5 py-2 text-center text-xs font-extrabold uppercase tracking-wider transition-all ${
            isUnlocked
              ? 'bg-emerald-500 text-black hover:bg-emerald-400'
              : isVerifying
              ? 'bg-amber-500 text-black'
              : 'bg-red-600 text-white hover:bg-red-500'
          }`}
        >
          {isUnlocked
            ? 'SUBSCRIBED ✓'
            : isVerifying
            ? 'VERIFYING...'
            : 'SUBSCRIBE NOW ↗'}
        </a>
      </div>

      {warning && (
        <p className="mt-2.5 text-[11px] font-semibold tracking-wide text-red-400">
          {warning}
        </p>
      )}
    </div>
  );
};
