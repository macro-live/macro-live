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

const MATCH_MODES = ['MAC', 'NORMAL'] as const;

async function postToFormspree(payload: Record<string, string>) {
  const res = await fetch(FORMSPREE_ENDPOINT, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (res.ok) return { ok: true as const };
  const data = await res.json().catch(() => null);
  return {
    ok: false as const,
    error: data?.errors?.[0]?.message || 'Submission failed. Please try again.',
  };
}

const makeTicket = (prefix: string) =>
  `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;

const inputCls =
  'w-full px-gutter-md py-2.5 rounded bg-surface-container-low border-2 border-outline-variant text-on-surface placeholder-on-surface-variant font-label text-label-md focus:outline-none focus:border-primary';

export const ActionHub: React.FC<ActionHubProps> = ({
  submissions,
  onAddSubmission,
  onRemoveSubmission,
  onShowToast,
  leaderInputRef,
}) => {
  const [ytSubscribed, setYtSubscribed] = useState(false);

  // Guild VS Guild state
  const [leaderUid, setLeaderUid] = useState('');
  const [guildUid, setGuildUid] = useState('');
  const [challengeHandle, setChallengeHandle] = useState('');
  const [matchMode, setMatchMode] = useState<(typeof MATCH_MODES)[number]>('MAC');
  const [rulesAgreed, setRulesAgreed] = useState(false);
  const [challengeError, setChallengeError] = useState<string | null>(null);
  const [sendingChallenge, setSendingChallenge] = useState(false);
  const [challengeTicket, setChallengeTicket] = useState<SubmissionEntry | null>(null);

  // Guild Test state
  const [ign, setIgn] = useState('');
  const [playerUid, setPlayerUid] = useState('');
  const [trialHandle, setTrialHandle] = useState('');
  const [trialError, setTrialError] = useState<string | null>(null);
  const [sendingTrial, setSendingTrial] = useState(false);
  const [trialTicket, setTrialTicket] = useState<SubmissionEntry | null>(null);

  const handleChallengeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sendingChallenge) return;

    const cleanLeader = leaderUid.replace(/\D/g, '');
    const cleanGuild = guildUid.replace(/\D/g, '');
    const cleanHandle = challengeHandle.trim();

    if (cleanLeader.length < 7 || cleanGuild.length < 7) {
      setChallengeError('Leader UID and Guild UID must each be at least 7 digits.');
      return;
    }
    if (cleanHandle.length < 3) {
      setChallengeError('Enter a valid Instagram or Discord handle.');
      return;
    }
    if (!ytSubscribed) {
      setChallengeError('Subscribe on YouTube first to unlock scheduling.');
      return;
    }
    if (!rulesAgreed) {
      setChallengeError('Please agree to the MAC / NORMAL GvG rules.');
      return;
    }

    setChallengeError(null);
    setSendingChallenge(true);
    const ticketCode = makeTicket('BL-C');
    const createdAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    try {
      const result = await postToFormspree({
        _subject: `[BLACKLIST CHALLENGE] ${ticketCode} — Guild ${cleanGuild} (${matchMode})`,
        form_type: 'Guild VS Guild (4v4 Custom)',
        ticket_code: ticketCode,
        leader_uid: cleanLeader,
        guild_uid: cleanGuild,
        match_mode: matchMode,
        contact_handle: cleanHandle,
        youtube_subscribed: 'Verified',
        rules_agreed: 'Yes',
      });

      if (!result.ok) {
        setChallengeError(result.error);
        return;
      }

      const entry: SubmissionEntry = {
        id: `${Date.now()}-challenge`,
        ticketCode,
        type: 'challenge',
        primaryId: cleanGuild,
        secondaryId: cleanLeader,
        contactHandle: cleanHandle,
        matchMode,
        createdAt,
      };
      onAddSubmission(entry);
      setChallengeTicket(entry);
      onShowToast(`CHALLENGE LOCKED IN (${ticketCode})`);
      setLeaderUid('');
      setGuildUid('');
      setChallengeHandle('');
      setRulesAgreed(false);
    } catch {
      setChallengeError('Network error. Check your connection and retry.');
    } finally {
      setSendingChallenge(false);
    }
  };

  const handleTrialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sendingTrial) return;

    const cleanIgn = ign.trim();
    const cleanUid = playerUid.replace(/\D/g, '');
    const cleanHandle = trialHandle.trim();

    if (cleanIgn.length < 2) {
      setTrialError('Enter your Free Fire In-Game Name (IGN).');
      return;
    }
    if (cleanUid.length < 7) {
      setTrialError('Player UID must be at least 7 digits.');
      return;
    }
    if (cleanHandle.length < 3) {
      setTrialError('Enter your Instagram or Discord handle.');
      return;
    }
    if (!ytSubscribed) {
      setTrialError('Subscribe on YouTube first to unlock trial invites.');
      return;
    }

    setTrialError(null);
    setSendingTrial(true);
    const ticketCode = makeTicket('BL-T');
    const createdAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    try {
      const result = await postToFormspree({
        _subject: `[BLACKLIST TRIAL] ${ticketCode} — ${cleanIgn}`,
        form_type: 'Guild Test (1v4 Trials)',
        ticket_code: ticketCode,
        ign: cleanIgn,
        player_uid: cleanUid,
        contact_handle: cleanHandle,
        youtube_subscribed: 'Verified',
      });

      if (!result.ok) {
        setTrialError(result.error);
        return;
      }

      const entry: SubmissionEntry = {
        id: `${Date.now()}-trial`,
        ticketCode,
        type: 'trial',
        primaryId: cleanIgn,
        secondaryId: cleanUid,
        contactHandle: cleanHandle,
        createdAt,
      };
      onAddSubmission(entry);
      setTrialTicket(entry);
      onShowToast(`TRIAL SUBMITTED (${ticketCode})`);
      setIgn('');
      setPlayerUid('');
      setTrialHandle('');
    } catch {
      setTrialError('Network error. Check your connection and retry.');
    } finally {
      setSendingTrial(false);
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
        {/* Guild VS Guild */}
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
              Guild VS Guild
            </h3>
            <p className="font-body text-body-md text-on-surface-variant">
              Drop your Guild UID and prove your squad can take a map off BLACKLIST.
            </p>
          </div>

          <form onSubmit={handleChallengeSubmit} noValidate className="flex flex-col gap-gutter-md">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface uppercase">Leader UID</span>
                <input
                  ref={leaderInputRef}
                  type="text"
                  required
                  inputMode="numeric"
                  value={leaderUid}
                  onChange={(e) => setLeaderUid(e.target.value)}
                  placeholder="2194827104"
                  className={`${inputCls} tabular-nums`}
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface uppercase">Guild UID</span>
                <input
                  type="text"
                  required
                  inputMode="numeric"
                  value={guildUid}
                  onChange={(e) => setGuildUid(e.target.value)}
                  placeholder="3099112233"
                  className={`${inputCls} tabular-nums`}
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
                  className={inputCls}
                />
              </label>

              <div className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface uppercase">Match Mode</span>
                <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Match Mode">
                  {MATCH_MODES.map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      aria-pressed={matchMode === mode}
                      onClick={() => setMatchMode(mode)}
                      className={`py-2.5 px-2 rounded border-2 font-label text-label-sm uppercase cursor-pointer text-center ${
                        matchMode === mode
                          ? 'border-primary bg-primary text-on-primary'
                          : 'border-outline-variant bg-surface-container-low text-on-surface-variant hover:border-primary'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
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

            {challengeTicket && (
              <div
                role="status"
                className="p-3 rounded bg-primary-container/60 border-2 border-primary flex items-center justify-between gap-3"
              >
                <span className="font-label text-label-sm text-primary uppercase truncate">
                  CONFIRMED // {challengeTicket.ticketCode} — {challengeTicket.contactHandle}
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded bg-surface-container-low border border-outline-variant">
              <label className="flex items-center gap-3 cursor-pointer flex-1 min-w-[200px]">
                <input
                  type="checkbox"
                  required
                  checked={rulesAgreed}
                  onChange={(e) => setRulesAgreed(e.target.checked)}
                  className="w-4 h-4 rounded-sm bg-surface border-2 border-primary accent-[#CCFF00] shrink-0"
                />
                <span className="font-body text-body-md text-on-surface">
                  I agree to the MAC / NORMAL GvG Rules
                </span>
              </label>

              <button
                type="button"
                onClick={() =>
                  document.getElementById('rules')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="px-3 py-1.5 rounded-sm bg-surface-container-high text-primary border-2 border-primary font-label text-label-sm uppercase whitespace-nowrap cursor-pointer"
              >
                RULES ↑
              </button>
            </div>

            <button
              type="submit"
              disabled={sendingChallenge}
              className="w-full py-3 px-4 rounded bg-primary text-on-primary border-2 border-on-primary shadow-[4px_4px_0px_#141414] disabled:opacity-60 font-display text-title-md uppercase cursor-pointer"
            >
              {sendingChallenge ? 'LOCKING IN...' : 'LOCK IN GUILD CHALLENGE'}
            </button>
          </form>
        </div>

        {/* Guild Test */}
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
              Guild Test
            </h3>
            <p className="font-body text-body-md text-on-surface-variant">
              Submit your IGN, UID, and handle to book a 1v4 guild test. Matches are headshot custom rooms
              played daily from 8 PM to 10 PM IST using M1887, M1014, Desert Eagle, or Woodpecker. Win 2
              out of 7 rounds to join BLACKL!ST !!.
            </p>

            <div className="mt-2 p-3 rounded bg-surface-container-low border border-outline-variant grid grid-cols-2 gap-2 font-label text-label-sm uppercase">
              <div>
                <span className="text-on-surface-variant block">Mode</span>
                <span className="text-on-surface">1v4 Headshot Custom</span>
              </div>
              <div>
                <span className="text-on-surface-variant block">Goal</span>
                <span className="text-primary">Win 2 / 7 Rounds</span>
              </div>
              <div>
                <span className="text-on-surface-variant block">Weapons</span>
                <span className="text-on-surface">M1887 · M1014 · Deagle · Woodpecker</span>
              </div>
              <div>
                <span className="text-on-surface-variant block">Timing</span>
                <span className="text-on-surface">8 PM – 10 PM IST Daily</span>
              </div>
            </div>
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
                  className={inputCls}
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface uppercase">Player UID</span>
                <input
                  type="text"
                  required
                  inputMode="numeric"
                  value={playerUid}
                  onChange={(e) => setPlayerUid(e.target.value)}
                  placeholder="1847293012"
                  className={`${inputCls} tabular-nums`}
                />
              </label>
            </div>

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
                className={inputCls}
              />
            </label>

            <SubscribeGateBox
              subtitle="Subscribers get priority trial room invites"
              onStatusChange={setYtSubscribed}
            />

            {trialError && (
              <p role="alert" className="font-label text-label-md text-error uppercase">
                {trialError}
              </p>
            )}

            {trialTicket && (
              <div
                role="status"
                className="p-3 rounded bg-primary-container/60 border-2 border-primary flex items-center justify-between gap-3"
              >
                <span className="font-label text-label-sm text-primary uppercase truncate">
                  APPLIED // {trialTicket.ticketCode} — {trialTicket.contactHandle}
                </span>
              </div>
            )}

            <button
              type="submit"
              disabled={sendingTrial}
              className="w-full py-3 px-4 rounded bg-surface-container-high text-primary border-2 border-primary shadow-[4px_4px_0px_#CCFF00] disabled:opacity-60 font-display text-title-md uppercase cursor-pointer"
            >
              {sendingTrial ? 'SENDING...' : 'APPLY FOR GUILD TRIALS'}
            </button>
          </form>
        </div>
      </div>

      {/* Session Queue */}
      {submissions.length > 0 && (
        <div
          id="my-queue"
          className="bg-surface-container-low border-2 border-outline-variant rounded-md p-gutter-md md:p-gutter-lg flex flex-col gap-3"
        >
          <span className="font-label text-label-md text-primary uppercase">
            YOUR SESSION TICKETS ({submissions.length})
          </span>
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
                      ? `GUILD ${item.primaryId} (${item.matchMode})`
                      : `${item.primaryId} · UID ${item.secondaryId}`}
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
