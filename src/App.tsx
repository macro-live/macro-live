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

export default function App() {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [submissions, setSubmissions] = useState<SubmissionEntry[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
      }
    } catch {
      // Ignore storage read errors
    }
    return [];
  });

  const toastTimerRef = useRef<number | null>(null);
  const leaderInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));
    } catch {
      // Ignore storage write errors
    }
  }, [submissions]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  }, []);

  const handleWatchShort = useCallback(
    (match: MatchRecord) => {
      showToast(`OPENING ${match.shortTitle}`);
    },
    [showToast]
  );

  const handleClaimSlot = useCallback(() => {
    window.setTimeout(() => {
      leaderInputRef.current?.focus();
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
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden halftone-bg">
      <Navbar submissionCount={submissions.length} onOpenQueue={handleOpenQueue} />

      <main id="top" className="flex-1 flex flex-col">
        <HeroSection defeatedCount={MATCHES.length} onShowToast={showToast} />
        <MarqueeTape />
        <MatchTracker
          matches={MATCHES}
          onWatchShort={handleWatchShort}
          onShowToast={showToast}
          onClaimSlot={handleClaimSlot}
        />
        <RulesSection />
        <ActionHub
          submissions={submissions}
          onAddSubmission={handleAddSubmission}
          onRemoveSubmission={handleRemoveSubmission}
          onShowToast={showToast}
          leaderInputRef={leaderInputRef}
        />
      </main>

      <Footer onShowToast={showToast} />

      {/* Interactive Toast Notification */}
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
