import React from 'react';
import { CHALLENGE_CONFIG } from '@/challenge.config';

interface FooterProps {
  onShowToast: (msg: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onShowToast }) => {
  const { guildUid, leaderUid, series, socials } = CHALLENGE_CONFIG;

  const copyUid = (label: string, uid: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(uid).catch(() => {});
    }
    onShowToast(`${label} ${uid} COPIED`);
  };

  return (
    <footer className="w-full border-t-2 border-outline bg-surface-container-low mt-12">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-xl">
        <div className="flex flex-col gap-2">
          <span className="font-label text-label-md text-primary uppercase">
            BLACKLIST // {series.totalGuildsGoal} GUILDS IN {series.totalDays} DAYS
          </span>
          <h2 className="font-display text-headline-lg-mobile md:text-headline-lg text-on-surface uppercase">
            NO EXCUSES. SEE YOU IN THE CUSTOM ROOM.
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Guild UID:{' '}
            <button
              type="button"
              onClick={() => copyUid('GUILD UID', guildUid)}
              className="font-label text-on-surface hover:text-primary underline underline-offset-4 tabular-nums cursor-pointer"
            >
              {guildUid}
            </button>
            {' · '}Leader UID:{' '}
            <button
              type="button"
              onClick={() => copyUid('LEADER UID', leaderUid)}
              className="font-label text-on-surface hover:text-primary underline underline-offset-4 tabular-nums cursor-pointer"
            >
              {leaderUid}
            </button>
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-gutter-md w-full md:w-auto">
          <a
            href={socials.youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2.5 px-gutter-lg py-3 rounded-full bg-[#FF0000] text-white font-bold border-2 border-[#09090B] shadow-[4px_4px_0px_#FAFAFA] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_#FAFAFA] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-state-change ease-state-change font-label text-label-md uppercase tracking-wide whitespace-nowrap"
          >
            <svg
              className="w-5 h-5 shrink-0"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                fill="#FFFFFF"
                d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z"
              />
              <path
                fill="#FF0000"
                d="M9.545 15.568V8.432L15.818 12l-6.273 3.568z"
              />
            </svg>
            <span>{socials.youtubeLabel}</span>
          </a>

          <a
            href={socials.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2.5 px-gutter-lg py-3 rounded-full bg-[linear-gradient(45deg,#f09433_0%,#e6683c_25%,#dc2743_50%,#cc2366_75%,#bc1888_100%)] text-white font-bold border-2 border-[#09090B] shadow-[4px_4px_0px_#FAFAFA] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_#FAFAFA] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-state-change ease-state-change font-label text-label-md uppercase tracking-wide whitespace-nowrap"
          >
            <svg
              className="w-5 h-5 shrink-0"
              viewBox="0 0 24 24"
              fill="#FFFFFF"
              aria-hidden="true"
            >
              <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 2A3.75 3.75 0 0 0 4 7.75v8.5A3.75 3.75 0 0 0 7.75 20h8.5A3.75 3.75 0 0 0 20 16.25v-8.5A3.75 3.75 0 0 0 16.25 4h-8.5zm8.75 1.75a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />
            </svg>
            <span>{socials.instagramLabel}</span>
          </a>
        </div>
      </div>
    </footer>
  );
};
