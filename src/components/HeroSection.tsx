import React, { useState } from 'react';
import { CHALLENGE_CONFIG } from '@/challenge.config';

interface HeroSectionProps {
  defeatedCount: number;
  onShowToast: (msg: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ defeatedCount, onShowToast }) => {
  const [copied, setCopied] = useState(false);
  const [copiedLeader, setCopiedLeader] = useState(false);

  const {
    guildUid,
    leaderName,
    leaderUid,
    series: {
      seasonLabel,
      modeLabel,
      currentDay,
      totalDays,
      totalGuildsGoal,
      wins,
      losses,
    },
  } = CHALLENGE_CONFIG;

  const daysLeft = Math.max(0, totalDays - currentDay);
  const completedCount = Math.max(defeatedCount, wins);
  const slotsRemaining = Math.max(0, totalGuildsGoal - completedCount);
  const progressPct = Math.round((completedCount / totalGuildsGoal) * 100);

  const handleCopyUid = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(guildUid).catch(() => {});
    }
    setCopied(true);
    onShowToast(`GUILD UID ${guildUid} COPIED`);
    window.setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  const handleCopyLeaderUid = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(leaderUid).catch(() => {});
    }
    setCopiedLeader(true);
    onShowToast(`LEADER UID ${leaderUid} COPIED`);
    window.setTimeout(() => {
      setCopiedLeader(false);
    }, 2000);
  };

  return (
    <section className="w-full max-w-7xl mx-auto px-gutter-md md:px-page-margin pt-12 pb-16 md:pt-20 md:pb-20 flex flex-col gap-gutter-xl">
      <div className="flex flex-wrap items-center gap-gutter-sm">
        <span
          role="status"
          className="inline-flex items-center gap-2 px-3 py-1 rounded-sm bg-primary text-on-primary border-2 border-on-primary shadow-[3px_3px_0px_#8B5CF6] font-label text-label-md uppercase tabular-nums -rotate-1"
        >
          <span className="w-2 h-2 rounded-full bg-on-primary inline-block" aria-hidden="true" />
          <span>{seasonLabel}</span>
        </span>
        <span className="inline-flex items-center px-3 py-1 rounded-sm bg-secondary-container text-on-secondary-container border-2 border-secondary font-label text-label-md uppercase rotate-1">
          {modeLabel}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-end">
        <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
          <h1 className="font-display text-display-xl-mobile md:text-display-xl text-on-surface uppercase tracking-tight text-balance">
            {totalGuildsGoal} GUILDS.
            <br />
            {totalDays} DAYS.
            <br />
            <span className="text-primary">ZERO MERCY.</span>
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant max-w-2xl text-pretty">
            Hunting down the most underrated Free Fire squads in India.
            <br />
            ⚠️ 1 match per guild. Rematches are ONLY granted if your guild won 5+ rounds in the
            first match—4 or fewer rounds will be ignored ❗
          </p>

          {/* Action Row: Copy UID Pills */}
          <div className="flex flex-wrap items-center gap-gutter-md pt-2">
            <button
              type="button"
              onClick={handleCopyUid}
              className="max-w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md sm:px-gutter-lg py-3.5 rounded-full bg-surface-container text-on-surface border-2 border-primary shadow-[4px_4px_0px_#CCFF00] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-surface-container-high active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-transform duration-state-change ease-state-change font-label text-label-md sm:text-label-lg uppercase tabular-nums cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-primary text-title-md shrink-0" aria-hidden="true">
                {copied ? 'check' : 'content_copy'}
              </span>
              <span className="truncate">
                {copied ? `COPIED UID: ${guildUid}!` : `COPY OUR GUILD UID: ${guildUid}`}
              </span>
            </button>

            <button
              type="button"
              onClick={handleCopyLeaderUid}
              className="max-w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md sm:px-gutter-lg py-3.5 rounded-full bg-surface-container text-on-surface border-2 border-primary shadow-[4px_4px_0px_#CCFF00] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-surface-container-high active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-transform duration-state-change ease-state-change font-label text-label-md sm:text-label-lg uppercase tabular-nums cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-primary text-title-md shrink-0" aria-hidden="true">
                {copiedLeader ? 'check' : 'content_copy'}
              </span>
              <span className="truncate">
                {copiedLeader
                  ? 'COPIED LEADER UID!'
                  : `LEADER (${leaderName}) UID: ${leaderUid}`}
              </span>
            </button>

            <a
              href="#rules"
              className="max-w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md sm:px-gutter-lg py-3.5 rounded-full bg-surface-container-high text-on-surface border-2 border-outline-variant hover:border-on-surface transition-colors duration-state-change font-label text-label-md sm:text-label-lg uppercase whitespace-nowrap"
            >
              <span>VIEW RULES</span>
              <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                arrow_downward
              </span>
            </a>
          </div>
        </div>

        {/* Right Hero Bento Telemetry Card */}
        <div className="lg:col-span-4 bg-surface-container border-2 border-outline-variant rounded-md p-gutter-lg shadow-[6px_6px_0px_#000000] flex flex-col gap-gutter-md halftone-lime">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-on-surface-variant uppercase">
              SERIES TELEMETRY
            </span>
            <span className="px-2 py-0.5 rounded-sm bg-primary text-on-primary font-label text-label-sm uppercase">
              ACTIVE
            </span>
          </div>
          <div className="grid grid-cols-2 gap-gutter-md">
            <div className="bg-surface-container-low border border-outline-variant rounded p-3">
              <p className="font-label text-label-sm text-on-surface-variant uppercase">STREAK</p>
              <p className="font-display text-headline-lg-mobile md:text-headline-lg text-primary tabular-nums">
                {wins} - {losses}
              </p>
            </div>
            <div className="bg-surface-container-low border border-outline-variant rounded p-3">
              <p className="font-label text-label-sm text-on-surface-variant uppercase">DAYS LEFT</p>
              <p className="font-display text-headline-lg-mobile md:text-headline-lg text-on-surface tabular-nums">
                {daysLeft} DAYS
              </p>
            </div>
          </div>
          <div className="pt-1">
            <p className="font-body text-body-md text-on-surface-variant">
              Daily 3-4 custom matches. Subscribers get priority bracket slots.
            </p>
          </div>
        </div>
      </div>

      {/* Live Glowing Challenge Progress Bar */}
      <div className="bg-surface-container border-2 border-primary rounded-md p-gutter-md md:p-gutter-lg shadow-[4px_4px_0px_#CCFF00] flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-title-lg" aria-hidden="true">
              bolt
            </span>
            <span className="font-label text-label-lg text-on-surface uppercase tabular-nums">
              {completedCount} / {totalGuildsGoal} GUILDS DEFEATED (DAY {currentDay})
            </span>
          </div>
          <span className="font-label text-label-md text-primary uppercase tabular-nums">
            {progressPct}% COMPLETE · {slotsRemaining} SLOTS REMAINING
          </span>
        </div>
        <div
          className="w-full h-5 rounded-full bg-surface-container-low border-2 border-outline-variant overflow-hidden p-0.5"
          role="progressbar"
          aria-valuenow={completedCount}
          aria-valuemin={0}
          aria-valuemax={totalGuildsGoal}
          aria-label="50-Guild Challenge progress"
        >
          <div
            className="h-full rounded-full bg-primary shadow-[0_0_16px_#CCFF00] transition-all duration-surface-enter"
            style={{ width: `${Math.max(12, progressPct)}%`, minWidth: '48px' }}
          />
        </div>
      </div>
    </section>
  );
};
