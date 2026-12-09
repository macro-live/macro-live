import React, { useState } from 'react';
import { FORMSPREE_ENDPOINT, SubmissionEntry } from '../data/matches';
import { SubscribeGateBox } from './SubscribeGateBox';

interface ActionHubProps {
  submissions: SubmissionEntry[];
  onAddSubmission: (entry: SubmissionEntry) => void;
  onRemoveSubmission: (id: string) => void;
  onShowToast: (msg: string) => void;
  leaderInputRef: React.RefObject<HTMLInputElement | null>;
}

const TRIAL_ROLES = ['RUSHER', 'SNIPER', 'IGL', 'SUPPORT'] as const;
const MATCH_MODES = ['MAC', 'NORMAL'] as const;

async function submitToFormspree(
  payload: Record<string, string>
): Promise<{ ok: boolean; errorMessage?: string }> {
  const response = await fetch(FORMSPREE_ENDPOINT, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (response.ok) {
    return { ok: true };
  }

  const errData = await response.json().catch(() => null);
  return {
    ok: false,
    errorMessage:
      errData?.errors?.[0]?.message || 'Submission failed. Please verify your details and try again.',
  };
}

export const ActionHub: React.FC<ActionHubProps> = ({
  submissions,
  onAddSubmission,
  onRemoveSubmission,
  onShowToast,
  leaderInputRef,
}) => {
  // Shared YouTube gate unlock state
  const [ytSubscribed, setYtSubscribed] = useState(false);

  // Challenge form state
  const [leaderUid, setLeaderUid] = useState('');
  const [guildUid, setGuildUid] = useState('');
  const [challengeHandle, setChallengeHandle] = useState('');
  const [matchMode, setMatchMode] = useState<(typeof MATCH_MODES)[number]>('MAC');
  const [challengeRulesAgreed, setChallengeRulesAgreed] = useState(false);
  const [challengeError, setChallengeError] = useState<string | null>(null);
  const [isSubmittingChallenge, setIsSubmittingChallenge] = useState(false);
  const [latestChallengeTicket, setLatestChallengeTicket] = useState<SubmissionEntry | null>(null);

  // Trial form state
  const [ign, setIgn] = useState('');
  const [playerUid, setPlayerUid] = useState('');
  const [trialHandle, setTrialHandle] = useState('');
  const [selectedRole, setSelectedRole] = useState<(typeof TRIAL_ROLES)[number]>('RUSHER');
  const [trialError, setTrialError] = useState<string | null>(null);
  const [isSubmittingTrial, setIsSubmittingTrial] = useState(false);
  const [latestTrialTicket, setLatestTrialTicket] = useState<SubmissionEntry | null>(null);

  const generateTicket = (prefix: string) =>
    `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;

  const handleChallengeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingChallenge) return;

    const cleanLeader = leaderUid.replace(/\D/g, '');
    const cleanGuild = guildUid.replace(/\D/g, '');

    if (cleanLeader.length < 7 || cleanGuild.length < 7) {
      setChallengeError('Leader UID and Guild UID must each be at least 7 digits.');
      return;
    }
    if (challengeHandle.trim().length < 3) {
      setChallengeError('Enter a valid Instagram or Discord handle so we can send Room ID.');
      return;
    }
    if (!ytSubscribed) {
      setChallengeError('Click Subscribe Now on YouTube to unlock priority bracket scheduling.');
      return;
    }
    if (!challengeRulesAgreed) {
      setChallengeError('You must agree to the MAC / NORMAL 4v4 GvG rules before submitting.');
      return;
    }

    setChallengeError(null);
    setIsSubmittingChallenge(true);

    const ticketCode = generateTicket('BL-C');
    const createdAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    try {
      const result = await submitToFormspree({
        _subject: `[BLACKLIST CHALLENGE] ${ticketCode} — Guild UID ${cleanGuild} (${matchMode})`,
        form_type: 'Guild Challenge (4v4 Custom)',
        ticket_code: ticketCode,
        leader_uid: cleanLeader,
        guild_uid: cleanGuild,
        match_mode: matchMode,
        contact_handle: challengeHandle.trim(),
        youtube_subscribed: 'Verified via Subscribe Gate',
        rules_agreed: 'Yes',
      });

      if (!result.ok) {
        setChallengeError(result.errorMessage || 'Could not submit challenge. Please try again.');
        return;
      }

      const newEntry: SubmissionEntry = {
        id: `${Date.now()}-challenge`,
        ticketCode,
        type: 'challenge',
        primaryId: cleanGuild,
        secondaryId: cleanLeader,
        contactHandle: challengeHandle.trim(),
        matchMode,
        createdAt,
      };

      onAddSubmission(newEntry);
      setLatestChallengeTicket(newEntry);
      onShowToast(`CHALLENGE LOCKED IN (${ticketCode}) // CHECK HANDLE FOR ROOM ID`);

      setLeaderUid('');
      setGuildUid('');
      setChallengeHandle('');
      setChallengeRulesAgreed(false);
    } catch {
      setChallengeError('Network error while sending challenge. Check your connection and retry.');
    } finally {
      setIsSubmittingChallenge(false);
    }
  };

  const handleTrialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingTrial) return;

    const cleanPlayerUid = playerUid.replace(/\D/g, '');

    if (ign.trim().length < 2) {
      setTrialError('Enter your Free Fire In-Game Name (IGN).');
      return;
    }
    if (cleanPlayerUid.length < 7) {
      setTrialError('Player UID must be at least 7 digits.');
      return;
    }
    if (trialHandle.trim().length < 3) {
      setTrialError('Enter your Instagram or Discord handle for trial room invites.');
      return;
    }
    if (!ytSubscribed) {
      setTrialError('Click Subscribe Now on YouTube to unlock trial room invites.');
      return;
    }

    setTrialError(null);
    setIsSubmittingTrial(true);

    const ticketCode = generateTicket('BL-T');
    const createdAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    try {
      const result = await submitToFormspree({
        _subject: `[BLACKLIST TRIAL] ${ticketCode} — ${ign.trim()} (${selectedRole})`,
        form_type: 'Solo Guild Test Trials',
        ticket_code: ticketCode,
        ign: ign.trim(),
        player_uid: cleanPlayerUid,
        preferred_role: selectedRole,
        contact_handle: trialHandle.trim(),
        youtube_subscribed: 'Verified via Subscribe Gate',
      });

      if (!result.ok) {
        setTrialError(result.errorMessage || 'Could not submit trial application. Please try again.');
        return;
      }

      const newEntry: SubmissionEntry = {
        id: `${Date.now()}-trial`,
        ticketCode,
        type: 'trial',
        primaryId: ign.trim(),
        secondaryId: cleanPlayerUid,
        contactHandle: trialHandle.trim(),
        role: selectedRole,
        createdAt,
      };

      onAddSubmission(newEntry);
      setLatestTrialTicket(newEntry);
      onShowToast(`TRIAL APPLICATION SUBMITTED (${ticketCode}) // STAY READY`);

      setIgn('');
      setPlayerUid('');
      setTrialHandle('');
    } catch {
      setTrialError('Network error while sending trial application. Check your connection and retry.');
    } finally {
      setIsSubmittingTrial(false);
    }
  };

  return (
    <section
      id="apply"
      className="w-full max-w-7xl mx-auto px-gutter-md md:px-page-margin py-section flex flex-col gap-gutter-xl"
    >
      <div className="flex flex-col gap-2">
        <span className="inline-flex w-fit items-center px-2.5 py-1 rounded-sm bg-primary text-on-primary border border-on-primary font-label text-label-md uppercase">
          STEP INTO THE ARENA
        </span>
        <h2 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface uppercase">
          CHALLENGE OR JOIN BLACKLIST
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-xl items-stretch">
        {/* Card A: Acid-Lime Border — CHALLENGE OUR GUILD */}
        <div className="bg-surface-container border-2 border-primary rounded-md p-gutter-lg md:p-gutter-xl shadow-[6px_6px_0px_#CCFF00] flex flex-col justify-between gap-gutter-lg">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-sm bg-primary text-on-primary font-label text-label-md uppercase">
                RIVAL GUILDS
              </span>
              <span className="font-label text-label-sm text-primary uppercase">
                4V4 CUSTOM ROOM
              </span>
            </div>
            <h3 className="font-display text-headline-lg-mobile md:text-headline-lg text-on-surface uppercase mt-1">
              CHALLENGE OUR GUILD
            </h3>
            <p className="font-body text-body-md text-on-surface-variant">
              Want your underrated squad featured in the 50-Guilds series? Drop your Guild UID and
              prove you can take a map off BLACKLIST.
            </p>
          </div>

          <form onSubmit={handleChallengeSubmit} noValidate className="flex flex-col gap-gutter-md">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface uppercase">
                  LEADER UID
                </span>
                <input
                  ref={leaderInputRef}
                  type="text"
                  required
                  inputMode="numeric"
                  value={leaderUid}
                  onChange={(e) => setLeaderUid(e.target.value)}
                  placeholder="2194827104"
                  className="w-full px-gutter-md py-2.5 rounded bg-surface-container-low border-2 border-outline-variant text-on-surface placeholder-on-surface-variant font-label text-label-md tabular-nums focus:outline-none focus:border-primary focus:ring-0"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface uppercase">
                  Guild UID
                </span>
                <input
                  type="text"
                  required
                  inputMode="numeric"
                  value={guildUid}
                  onChange={(e) => setGuildUid(e.target.value)}
                  placeholder="3099112233"
                  className="w-full px-gutter-md py-2.5 rounded bg-surface-container-low border-2 border-outline-variant text-on-surface placeholder-on-surface-variant font-label text-label-md tabular-nums focus:outline-none focus:border-primary focus:ring-0"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md items-end">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface uppercase">
                  Instagram / Discord Handle
                </span>
                <input
                  type="text"
                  required
                  value={challengeHandle}
                  onChange={(e) => setChallengeHandle(e.target.value)}
                  placeholder="@yourguild_ig or user#0001"
                  className="w-full px-gutter-md py-2.5 rounded bg-surface-container-low border-2 border-outline-variant text-on-surface placeholder-on-surface-variant font-label text-label-md focus:outline-none focus:border-primary focus:ring-0"
                />
              </label>

              <div className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface uppercase">
                  Match Mode
                </span>
                <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Match Mode">
                  {MATCH_MODES.map((mode) => {
                    const active = matchMode === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setMatchMode(mode)}
                        className={`py-2.5 px-2 rounded border-2 font-label text-label-sm uppercase transition-colors duration-state-change cursor-pointer text-center ${
                          active
                            ? 'border-primary bg-primary text-on-primary'
                            : 'border-outline-variant bg-surface-container-low text-on-surface-variant hover:border-primary'
                        }`}
                      >
                        {mode}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <SubscribeGateBox
              subtitle="Subscribers get priority bracket scheduling"
              onStatusChange={setYtSubscribed}
            />

            {challengeError && (
              <p role="alert" className="font-label text-label-md text-error uppercase">
                {challengeError}
              </p>
            )}

            {latestChallengeTicket && (
              <div
                role="status"
                className="p-3 rounded bg-primary-container/60 border-2 border-primary flex items-center justify-between gap-3"
              >
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="font-label text-label-sm text-primary uppercase">
                    CONFIRMED // TICKET {latestChallengeTicket.ticketCode}
                  </span>
                  <span className="font-body text-body-md text-on-surface truncate">
                    Guild UID {latestChallengeTicket.primaryId} sent. Room ID drops via{' '}
                    {latestChallengeTicket.contactHandle}.
                  </span>
                </div>
                <span
                  className="material-symbols-outlined text-primary text-title-lg shrink-0"
                  aria-hidden="true"
                >
                  verified
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded bg-surface-container-low border border-outline-variant">
              <label className="flex items-center gap-3 cursor-pointer flex-1 min-w-[200px]">
                <input
                  type="checkbox"
                  required
                  checked={challengeRulesAgreed}
                  onChange={(e) => setChallengeRulesAgreed(e.target.checked)}
                  className="w-4 h-4 rounded-sm bg-surface border-2 border-primary accent-[#CCFF00] text-primary focus:ring-0 shrink-0"
                />
                <span className="font-body text-body-md text-on-surface">
                  I have read and agree to the MAC / NORMAL GvG Rules
                </span>
              </label>

              <button
                type="button"
                onClick={() => {
                  document.getElementById('rules')?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start',
                  });
                }}
                className="px-3 py-1.5 rounded-sm bg-surface-container-high text-primary border-2 border-primary shadow-[2px_2px_0px_#CCFF00] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-state-change font-label text-label-sm uppercase whitespace-nowrap shrink-0 cursor-pointer"
              >
                RULES ↑
              </button>
            </div>

            <button
              type="submit"
              disabled={isSubmittingChallenge}
              className="w-full py-3 px-4 rounded bg-primary text-on-primary border-2 border-on-primary shadow-[4px_4px_0px_#141414] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-60 transition-all duration-state-change font-display text-title-md uppercase cursor-pointer"
            >
              {isSubmittingChallenge ? 'LOCKING IN CHALLENGE...' : 'LOCK IN GUILD CHALLENGE'}
            </button>
          </form>
        </div>

        {/* Card B: SOLO GUILD TEST TRIALS */}
        <div className="bg-surface-container border-2 border-outline-variant rounded-md p-gutter-lg md:p-gutter-xl shadow-[6px_6px_0px_#2A2A2A] flex flex-col justify-between gap-gutter-lg">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-sm bg-surface-container-high text-primary border border-primary font-label text-label-md uppercase">
                SOLO RECRUITMENT
              </span>
              <span className="font-label text-label-sm text-on-surface-variant uppercase">
                1V4 TRIALS · WIN 2/7
              </span>
            </div>
            <h3 className="font-display text-headline-lg-mobile md:text-headline-lg text-on-surface uppercase mt-1">
              SOLO GUILD TEST TRIALS
            </h3>
            <p className="font-body text-body-md text-on-surface-variant">
              Think you have what it takes to wear the BLACKL!ST !! tag? Apply for trials and
              prove yourself in a 1v4 room.
            </p>
          </div>

          <form onSubmit={handleTrialSubmit} noValidate className="flex flex-col gap-gutter-md">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface uppercase">
                  In-Game Name (IGN)
                </span>
                <input
                  type="text"
                  required
                  value={ign}
                  onChange={(e) => setIgn(e.target.value)}
                  placeholder="MACRO_SLAYER"
                  className="w-full px-gutter-md py-2.5 rounded bg-surface-container-low border-2 border-outline-variant text-on-surface placeholder-on-surface-variant font-label text-label-md focus:outline-none focus:border-primary focus:ring-0"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface uppercase">
                  Player UID
                </span>
                <input
                  type="text"
                  required
                  inputMode="numeric"
                  value={playerUid}
                  onChange={(e) => setPlayerUid(e.target.value)}
                  placeholder="1847293012"
                  className="w-full px-gutter-md py-2.5 rounded bg-surface-container-low border-2 border-outline-variant text-on-surface placeholder-on-surface-variant font-label text-label-md tabular-nums focus:outline-none focus:border-primary focus:ring-0"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md items-end">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface uppercase">
                  Instagram / Discord Handle
                </span>
                <input
                  type="text"
                  required
                  value={trialHandle}
                  onChange={(e) => setTrialHandle(e.target.value)}
                  placeholder="@yourign_ig or user#0001"
                  className="w-full px-gutter-md py-2.5 rounded bg-surface-container-low border-2 border-outline-variant text-on-surface placeholder-on-surface-variant font-label text-label-md focus:outline-none focus:border-primary focus:ring-0"
                />
              </label>

              <div className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface uppercase">
                  Preferred Role
                </span>
                <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Preferred Role">
                  {TRIAL_ROLES.map((role) => {
                    const active = selectedRole === role;
                    return (
                      <button
                        key={role}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedRole(role)}
                        className={`py-2 px-2 rounded border-2 font-label text-label-sm uppercase transition-colors duration-state-change cursor-pointer text-center ${
                          active
                            ? 'border-primary bg-primary text-on-primary'
                            : 'border-outline-variant bg-surface-container-low text-on-surface-variant hover:border-primary'
                        }`}
                      >
                        {role}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <SubscribeGateBox
              subtitle="Subscribers get priority trial room invites"
              onStatusChange={setYtSubscribed}
            />

            {trialError && (
              <p role="alert" className="font-label text-label-md text-error uppercase">
                {trialError}
              </p>
            )}

            {latestTrialTicket && (
              <div
                role="status"
                className="p-3 rounded bg-primary-container/60 border-2 border-primary flex items-center justify-between gap-3"
              >
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="font-label text-label-sm text-primary uppercase">
                    APPLIED // TICKET {latestTrialTicket.ticketCode}
                  </span>
                  <span className="font-body text-body-md text-on-surface truncate">
                    {latestTrialTicket.primaryId} ({latestTrialTicket.role}) logged. Invites via{' '}
                    {latestTrialTicket.contactHandle}.
                  </span>
                </div>
                <span
                  className="material-symbols-outlined text-primary text-title-lg shrink-0"
                  aria-hidden="true"
                >
                  verified
                </span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmittingTrial}
              className="w-full py-3 px-4 rounded bg-surface-container-high text-primary border-2 border-primary shadow-[4px_4px_0px_#CCFF00] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-60 transition-all duration-state-change font-display text-title-md uppercase cursor-pointer"
            >
              {isSubmittingTrial ? 'SENDING APPLICATION...' : 'APPLY FOR GUILD TRIALS'}
            </button>
          </form>
        </div>
      </div>

      {/* Local Session Queue */}
      {submissions.length > 0 && (
        <div id="my-queue" className="bg-surface-container-low border-2 border-outline-variant rounded-md p-gutter-md md:p-gutter-lg flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-primary uppercase">
              YOUR SESSION TICKETS ({submissions.length})
            </span>
            <span className="font-label text-label-sm text-on-surface-variant uppercase">
              SAVED FOR THIS SESSION
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {submissions.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded bg-surface-container border border-outline-variant"
              >
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span className="px-2 py-0.5 rounded-sm bg-primary text-on-primary font-label text-label-sm uppercase">
                    {item.ticketCode}
                  </span>
                  <span className="font-label text-label-sm text-on-surface uppercase">
                    {item.type === 'challenge'
                      ? `GUILD UID ${item.primaryId} (${item.matchMode})`
                      : `${item.primaryId} · UID ${item.secondaryId} (${item.role})`}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    · {item.contactHandle} · {item.createdAt}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onRemoveSubmission(item.id)}
                  className="px-2.5 py-1 rounded-sm border border-outline-variant text-on-surface-variant hover:text-error hover:border-error font-label text-label-sm uppercase cursor-pointer"
                >
                  REMOVE
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
