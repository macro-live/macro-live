import React, { useRef, useState } from 'react';
import { FORMSPREE_ENDPOINT, SubmissionEntry } from '../data/matches';

interface ActionHubProps {
  submissions: SubmissionEntry[];
  onAddSubmission: (entry: SubmissionEntry) => void;
  onRemoveSubmission: (id: string) => void;
  onShowToast: (msg: string) => void;
  leaderInputRef: React.RefObject<HTMLInputElement | null>;
}

const TRIAL_ROLES = ['RUSHER', 'SNIPER', 'IGL', 'SUPPORT'] as const;
const MATCH_MODES = ['MAC', 'NORMAL'] as const;

interface ScreenshotState {
  file: File;
  name: string;
  sizeLabel: string;
  previewUrl: string;
}

async function submitToFormspree(
  payload: Record<string, string>,
  file?: File
): Promise<{ ok: boolean; errorMessage?: string }> {
  // Attempt multipart FormData when a screenshot file is attached
  if (file) {
    const formData = new FormData();
    Object.entries(payload).forEach(([key, value]) => {
      formData.append(key, value);
    });
    formData.append('screenshot', file, file.name);

    const response = await fetch(FORMSPREE_ENDPOINT, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
      },
      body: formData,
    });

    if (response.ok) {
      return { ok: true };
    }

    // Fallback to JSON metadata if Formspree account plan restricts file uploads
    if (response.status === 400 || response.status === 422) {
      const jsonRetry = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...payload,
          screenshot_note: `Attached locally: ${file.name} (${Math.round(file.size / 1024)} KB)`,
        }),
      });
      if (jsonRetry.ok) {
        return { ok: true };
      }
      const errData = await jsonRetry.json().catch(() => null);
      return {
        ok: false,
        errorMessage:
          errData?.errors?.[0]?.message || 'Submission failed. Please verify your details and try again.',
      };
    }

    const errData = await response.json().catch(() => null);
    return {
      ok: false,
      errorMessage:
        errData?.errors?.[0]?.message || 'Submission failed. Please verify your details and try again.',
    };
  }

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
  // Challenge form state
  const [leaderUid, setLeaderUid] = useState('');
  const [guildUid, setGuildUid] = useState('');
  const [challengeHandle, setChallengeHandle] = useState('');
  const [matchMode, setMatchMode] = useState<(typeof MATCH_MODES)[number]>('MAC');
  const [challengeSubscribed, setChallengeSubscribed] = useState(false);
  const [challengeRulesAgreed, setChallengeRulesAgreed] = useState(false);
  const [challengeShot, setChallengeShot] = useState<ScreenshotState | null>(null);
  const [challengeError, setChallengeError] = useState<string | null>(null);
  const [isSubmittingChallenge, setIsSubmittingChallenge] = useState(false);
  const [latestChallengeTicket, setLatestChallengeTicket] = useState<SubmissionEntry | null>(null);
  const challengeFileRef = useRef<HTMLInputElement>(null);

  // Trial form state
  const [ign, setIgn] = useState('');
  const [playerUid, setPlayerUid] = useState('');
  const [trialHandle, setTrialHandle] = useState('');
  const [selectedRole, setSelectedRole] = useState<(typeof TRIAL_ROLES)[number]>('RUSHER');
  const [trialSubscribed, setTrialSubscribed] = useState(false);
  const [trialShot, setTrialShot] = useState<ScreenshotState | null>(null);
  const [trialError, setTrialError] = useState<string | null>(null);
  const [isSubmittingTrial, setIsSubmittingTrial] = useState(false);
  const [latestTrialTicket, setLatestTrialTicket] = useState<SubmissionEntry | null>(null);
  const trialFileRef = useRef<HTMLInputElement>(null);

  const handleFilePick = (
    file: File | undefined,
    setter: React.Dispatch<React.SetStateAction<ScreenshotState | null>>,
    errorSetter: React.Dispatch<React.SetStateAction<string | null>>
  ) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      errorSetter('Please upload a PNG or JPG screenshot image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      errorSetter('Screenshot must be 5MB or smaller.');
      return;
    }
    errorSetter(null);
    const reader = new FileReader();
    reader.onload = () => {
      setter({
        file,
        name: file.name,
        sizeLabel: `${(file.size / 1024).toFixed(0)} KB`,
        previewUrl: typeof reader.result === 'string' ? reader.result : '',
      });
    };
    reader.readAsDataURL(file);
  };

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
    if (!challengeSubscribed) {
      setChallengeError('Confirm YouTube subscription to lock in priority scheduling.');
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
      const result = await submitToFormspree(
        {
          _subject: `[BLACKLIST CHALLENGE] ${ticketCode} — Guild UID ${cleanGuild} (${matchMode})`,
          form_type: 'Guild Challenge (4v4 Custom)',
          ticket_code: ticketCode,
          leader_uid: cleanLeader,
          guild_uid: cleanGuild,
          match_mode: matchMode,
          contact_handle: challengeHandle.trim(),
          youtube_subscribed: 'Yes',
          rules_agreed: 'Yes',
          screenshot_filename: challengeShot?.name || 'None attached',
        },
        challengeShot?.file
      );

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
        screenshotName: challengeShot?.name,
        createdAt,
      };

      onAddSubmission(newEntry);
      setLatestChallengeTicket(newEntry);
      onShowToast(`CHALLENGE LOCKED IN (${ticketCode}) // CHECK DISCORD FOR ROOM ID`);

      setLeaderUid('');
      setGuildUid('');
      setChallengeHandle('');
      setChallengeSubscribed(false);
      setChallengeRulesAgreed(false);
      setChallengeShot(null);
      if (challengeFileRef.current) challengeFileRef.current.value = '';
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
    if (!trialSubscribed) {
      setTrialError('YouTube subscription is required for trial room invites.');
      return;
    }

    setTrialError(null);
    setIsSubmittingTrial(true);

    const ticketCode = generateTicket('BL-T');
    const createdAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    try {
      const result = await submitToFormspree(
        {
          _subject: `[BLACKLIST TRIAL] ${ticketCode} — ${ign.trim()} (${selectedRole})`,
          form_type: 'Solo Guild Test Trials',
          ticket_code: ticketCode,
          ign: ign.trim(),
          player_uid: cleanPlayerUid,
          preferred_role: selectedRole,
          contact_handle: trialHandle.trim(),
          youtube_subscribed: 'Yes',
          screenshot_filename: trialShot?.name || 'None attached',
        },
        trialShot?.file
      );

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
        screenshotName: trialShot?.name,
        createdAt,
      };

      onAddSubmission(newEntry);
      setLatestTrialTicket(newEntry);
      onShowToast(`TRIAL APPLICATION SUBMITTED (${ticketCode}) // STAY READY`);

      setIgn('');
      setPlayerUid('');
      setTrialHandle('');
      setTrialSubscribed(false);
      setTrialShot(null);
      if (trialFileRef.current) trialFileRef.current.value = '';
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

            <label className="flex items-center gap-3 p-3 rounded bg-surface-container-low border border-outline-variant cursor-pointer">
              <input
                type="checkbox"
                checked={challengeSubscribed}
                onChange={(e) => setChallengeSubscribed(e.target.checked)}
                className="w-4 h-4 rounded-sm bg-surface border-2 border-primary accent-[#CCFF00] text-primary focus:ring-0"
              />
              <span className="font-body text-body-md text-on-surface">
                YouTube Subscribed (Subscribers get priority bracket scheduling)
              </span>
            </label>

            {challengeShot ? (
              <div className="flex items-center justify-between gap-3 p-3 rounded border-2 border-primary bg-surface-container-low">
                <div className="flex items-center gap-3 min-w-0">
                  {challengeShot.previewUrl && (
                    <img
                      src={challengeShot.previewUrl}
                      alt="Uploaded subscription proof"
                      className="w-12 h-12 rounded object-cover border border-outline-variant shrink-0"
                    />
                  )}
                  <div className="flex flex-col min-w-0">
                    <span className="font-label text-label-md text-primary truncate">
                      {challengeShot.name}
                    </span>
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      {challengeShot.sizeLabel} · READY
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setChallengeShot(null);
                    if (challengeFileRef.current) challengeFileRef.current.value = '';
                  }}
                  className="px-2.5 py-1 rounded bg-surface-container-high border border-outline-variant font-label text-label-sm text-on-surface hover:border-error hover:text-error uppercase cursor-pointer shrink-0"
                >
                  REMOVE
                </button>
              </div>
            ) : (
              <label
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleFilePick(e.dataTransfer.files?.[0], setChallengeShot, setChallengeError);
                }}
                className="flex flex-col items-center justify-center gap-1 p-4 rounded border-2 border-dashed border-outline-variant hover:border-primary bg-surface-container-low cursor-pointer transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-primary text-title-lg" aria-hidden="true">
                  upload_file
                </span>
                <span className="font-label text-label-md text-on-surface uppercase">
                  Upload Subscribed Screenshot
                </span>
                <span className="font-body text-body-md text-on-surface-variant">
                  PNG or JPG up to 5MB
                </span>
                <input
                  ref={challengeFileRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    handleFilePick(e.target.files?.[0], setChallengeShot, setChallengeError)
                  }
                  className="sr-only"
                />
              </label>
            )}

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
                <span className="material-symbols-outlined text-primary text-title-lg shrink-0" aria-hidden="true">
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
              className="w-full inline-flex items-center justify-center gap-2 px-gutter-lg py-3.5 rounded-full bg-primary text-on-primary border-2 border-on-primary shadow-[4px_4px_0px_#FAFAFA] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-60 disabled:pointer-events-none transition-transform duration-state-change font-label text-label-lg uppercase tracking-wider cursor-pointer"
            >
              <span>
                {isSubmittingChallenge ? 'LOCKING IN CHALLENGE...' : 'LOCK IN GUILD CHALLENGE'}
              </span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {isSubmittingChallenge ? 'hourglass_top' : 'swords'}
              </span>
            </button>
          </form>
        </div>

        {/* Card B: Hyper-Violet Border — GUILD TEST TRIALS */}
        <div className="bg-surface-container border-2 border-secondary rounded-md p-gutter-lg md:p-gutter-xl shadow-[6px_6px_0px_#8B5CF6] flex flex-col justify-between gap-gutter-lg">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-sm bg-secondary-container text-on-secondary-container font-label text-label-md uppercase">
                SOLO PLAYERS
              </span>
              <span className="font-label text-label-sm text-on-surface-variant uppercase">
                RECRUITMENT OPEN
              </span>
            </div>
            <h3 className="font-display text-headline-lg-mobile md:text-headline-lg text-on-surface uppercase mt-1">
              GUILD TEST TRIALS
            </h3>
            <p className="font-body text-body-md text-on-surface-variant">
              Cracked solo player looking for a permanent roster? Drop your UID and prove your aim
              in tryouts.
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
                  placeholder="e.g. BL×SOLO"
                  className="w-full px-gutter-md py-2.5 rounded bg-surface-container-low border-2 border-outline-variant text-on-surface placeholder-on-surface-variant font-label text-label-md focus:outline-none focus:border-secondary focus:ring-0"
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
                  placeholder="2194827104"
                  className="w-full px-gutter-md py-2.5 rounded bg-surface-container-low border-2 border-outline-variant text-on-surface placeholder-on-surface-variant font-label text-label-md tabular-nums focus:outline-none focus:border-secondary focus:ring-0"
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
                  placeholder="@player_ff or discord#9999"
                  className="w-full px-gutter-md py-2.5 rounded bg-surface-container-low border-2 border-outline-variant text-on-surface placeholder-on-surface-variant font-label text-label-md focus:outline-none focus:border-secondary focus:ring-0"
                />
              </label>

              <div className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface uppercase">
                  Primary Role
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {TRIAL_ROLES.map((role) => {
                    const active = selectedRole === role;
                    return (
                      <button
                        key={role}
                        type="button"
                        onClick={() => setSelectedRole(role)}
                        className={`py-2.5 px-1 rounded border-2 font-label text-label-sm uppercase transition-colors duration-state-change cursor-pointer text-center ${
                          active
                            ? 'border-secondary bg-secondary-container text-on-secondary-container'
                            : 'border-outline-variant bg-surface-container-low text-on-surface-variant hover:border-secondary'
                        }`}
                      >
                        {role}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <label className="flex items-center gap-3 p-3 rounded bg-surface-container-low border border-outline-variant cursor-pointer">
              <input
                type="checkbox"
                checked={trialSubscribed}
                onChange={(e) => setTrialSubscribed(e.target.checked)}
                className="w-4 h-4 rounded-sm bg-surface border-2 border-secondary accent-[#8B5CF6] text-secondary focus:ring-0"
              />
              <span className="font-body text-body-md text-on-surface">
                YouTube Subscribed (Required for trial room invite)
              </span>
            </label>

            {trialShot ? (
              <div className="flex items-center justify-between gap-3 p-3 rounded border-2 border-secondary bg-surface-container-low">
                <div className="flex items-center gap-3 min-w-0">
                  {trialShot.previewUrl && (
                    <img
                      src={trialShot.previewUrl}
                      alt="Uploaded subscription proof"
                      className="w-12 h-12 rounded object-cover border border-outline-variant shrink-0"
                    />
                  )}
                  <div className="flex flex-col min-w-0">
                    <span className="font-label text-label-md text-secondary truncate">
                      {trialShot.name}
                    </span>
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      {trialShot.sizeLabel} · READY
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setTrialShot(null);
                    if (trialFileRef.current) trialFileRef.current.value = '';
                  }}
                  className="px-2.5 py-1 rounded bg-surface-container-high border border-outline-variant font-label text-label-sm text-on-surface hover:border-error hover:text-error uppercase cursor-pointer shrink-0"
                >
                  REMOVE
                </button>
              </div>
            ) : (
              <label
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleFilePick(e.dataTransfer.files?.[0], setTrialShot, setTrialError);
                }}
                className="flex flex-col items-center justify-center gap-1 p-4 rounded border-2 border-dashed border-outline-variant hover:border-secondary bg-surface-container-low cursor-pointer transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-on-surface text-title-lg" aria-hidden="true">
                  add_photo_alternate
                </span>
                <span className="font-label text-label-md text-on-surface uppercase">
                  Upload Subscribed Screenshot
                </span>
                <span className="font-body text-body-md text-on-surface-variant">
                  PNG or JPG up to 5MB
                </span>
                <input
                  ref={trialFileRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    handleFilePick(e.target.files?.[0], setTrialShot, setTrialError)
                  }
                  className="sr-only"
                />
              </label>
            )}

            {trialError && (
              <p role="alert" className="font-label text-label-md text-error uppercase">
                {trialError}
              </p>
            )}

            {latestTrialTicket && (
              <div
                role="status"
                className="p-3 rounded bg-secondary-container/40 border-2 border-secondary flex items-center justify-between gap-3"
              >
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="font-label text-label-sm text-secondary uppercase">
                    CONFIRMED // TICKET {latestTrialTicket.ticketCode}
                  </span>
                  <span className="font-body text-body-md text-on-surface truncate">
                    {latestTrialTicket.primaryId} ({latestTrialTicket.role}) queued. Invite sent via{' '}
                    {latestTrialTicket.contactHandle}.
                  </span>
                </div>
                <span className="material-symbols-outlined text-secondary text-title-lg shrink-0" aria-hidden="true">
                  verified
                </span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmittingTrial}
              className="w-full inline-flex items-center justify-center gap-2 px-gutter-lg py-3.5 rounded-full bg-secondary-container text-on-secondary-container border-2 border-secondary shadow-[4px_4px_0px_#8B5CF6] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-60 disabled:pointer-events-none transition-transform duration-state-change font-label text-label-lg uppercase tracking-wider cursor-pointer"
            >
              <span>
                {isSubmittingTrial ? 'SUBMITTING TRIAL...' : 'APPLY FOR GUILD TRIALS'}
              </span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {isSubmittingTrial ? 'hourglass_top' : 'person_add'}
              </span>
            </button>
          </form>
        </div>
      </div>

      {/* Active Submissions Queue */}
      {submissions.length > 0 && (
        <div
          id="my-queue"
          className="bg-surface-container border-2 border-outline-variant rounded-md p-gutter-lg shadow-[4px_4px_0px_#000000] flex flex-col gap-gutter-md"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-sm bg-primary text-on-primary font-label text-label-md uppercase">
                ACTIVE QUEUE
              </span>
              <span className="font-label text-label-md text-on-surface-variant uppercase tabular-nums">
                {submissions.length} CONFIRMED TICKET{submissions.length > 1 ? 'S' : ''}
              </span>
            </div>
            <span className="font-body text-body-md text-on-surface-variant">
              Room IDs are dispatched via Discord / Instagram 30 mins before match time.
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            {submissions.map((entry) => {
              const isChallenge = entry.type === 'challenge';
              return (
                <div
                  key={entry.id}
                  className={`p-4 rounded bg-surface-container-low border-2 flex items-center justify-between gap-3 ${
                    isChallenge ? 'border-primary/70' : 'border-secondary/70'
                  }`}
                >
                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`px-2 py-0.5 rounded-sm font-label text-label-sm uppercase ${
                          isChallenge
                            ? 'bg-primary text-on-primary'
                            : 'bg-secondary-container text-on-secondary-container'
                        }`}
                      >
                        {isChallenge
                          ? `GUILD CHALLENGE${entry.matchMode ? ` · ${entry.matchMode}` : ''}`
                          : `TRIAL · ${entry.role || 'SOLO'}`}
                      </span>
                      <span className="font-label text-label-md text-on-surface tabular-nums">
                        {entry.ticketCode}
                      </span>
                      <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                        {entry.createdAt}
                      </span>
                    </div>
                    <p className="font-label text-label-md text-on-surface truncate tabular-nums">
                      {isChallenge
                        ? `Guild UID: ${entry.primaryId} · Leader: ${entry.secondaryId}`
                        : `IGN: ${entry.primaryId} · UID: ${entry.secondaryId}`}
                    </p>
                    <p className="font-body text-body-md text-on-surface-variant truncate">
                      Handle: {entry.contactHandle}
                      {entry.screenshotName ? ` · Proof: ${entry.screenshotName}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveSubmission(entry.id)}
                    aria-label={`Withdraw ticket ${entry.ticketCode}`}
                    className="px-3 py-1.5 rounded bg-surface-container-high border border-outline-variant font-label text-label-sm text-on-surface-variant hover:border-error hover:text-error uppercase cursor-pointer shrink-0"
                  >
                    WITHDRAW
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
