import { useCallback, useEffect, useRef, useState } from 'react';
import { ActionHub } from './components/ActionHub';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { MarqueeTape } from './components/MarqueeTape';
import { MatchTracker } from './components/MatchTracker';
import { Navbar } from './components/Navbar';
import { RulesSection } from './components/RulesSection';
import { MATCHES, MatchRecord, SubmissionEntry } from './data/matches';

const STORAGE_KEY = 'blacklist_challenge_submissions_v1';
const TOAST_DURATION_MS = 2800;

function readSavedSubmissions(): SubmissionEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SubmissionEntry =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as SubmissionEntry).id === 'string' &&
        typeof (item as SubmissionEntry).ticketCode === 'string'
    );
  } catch {
    return [];
  }
}

function writeSavedSubmissions(entries: SubmissionEntry[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

export default function App() {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [submissions, setSubmissions] = useState<SubmissionEntry[]>(() => readSavedSubmissions());

  const toastTimerRef = useRef<number | null>(null);
  const focusTimerRef = useRef<number | null>(null);
  const leaderInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    writeSavedSubmissions(submissions);
  }, [submissions]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      if (focusTimerRef.current !== null) {
        window.clearTimeout(focusTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, TOAST_DURATION_MS);
  }, []);

  const handleWatchShort = useCallback(
    (match: MatchRecord) => {
      showToast(`OPENING ${match.shortTitle}`);
    },
    [showToast]
  );

  const handleClaimSlot = useCallback(() => {
    if (focusTimerRef.current !== null) {
      window.clearTimeout(focusTimerRef.current);
    }
    focusTimerRef.current = window.setTimeout(() => {
      leaderInputRef.current?.focus();
      focusTimerRef.current = null;
    }, 350);
  }, []);

  const handleAddSubmission = useCallback((entry: SubmissionEntry) => {
    setSubmissions((prev) => [entry, ...prev]);
  }, []);

  const handleRemoveSubmission = useCallback(
    (id: string) => {
      setSubmissions((prev) => prev.filter((item) => item.id !== id));
      showToast('TICKET WITHDRAWN FROM QUEUE');
    },
    [showToast]
  );

  const handleOpenQueue = useCallback(() => {
    const el = document.getElementById('my-queue');
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, []);

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden halftone-bg">
      <Navbar submissionCount={submissions.length} onOpenQueue={handleOpenQueue} />

      <main id="top" className="flex-1 flex flex-col">
        <HeroSection defeatedCount={MATCHES.length} onShowToast={showToast} />
        <MarqueeTape />
        <ActionHub
          submissions={submissions}
          onAddSubmission={handleAddSubmission}
          onRemoveSubmission={handleRemoveSubmission}
          onShowToast={showToast}
          leaderInputRef={leaderInputRef}
        />
        <RulesSection />
        <MatchTracker
          matches={MATCHES}
          onWatchShort={handleWatchShort}
          onShowToast={showToast}
          onClaimSlot={handleClaimSlot}
        />
      </main>

      <Footer onShowToast={showToast} />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 px-gutter-lg py-3 rounded-md bg-primary text-on-primary border-2 border-on-primary shadow-[4px_4px_0px_#8B5CF6] font-label text-label-md uppercase"
        >
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
