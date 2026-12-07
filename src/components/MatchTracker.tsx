import React, { useMemo, useState } from 'react';
import { CHALLENGE_CONFIG } from '@/challenge.config';
import { MatchRecord } from '../data/matches';

interface MatchTrackerProps {
  matches: MatchRecord[];
  onWatchShort: (match: MatchRecord) => void;
  onShowToast: (msg: string) => void;
  onClaimSlot: () => void;
}

type WinFilter = 'all' | 'clutch' | 'dominant' | 'sweep';

export const MatchTracker: React.FC<MatchTrackerProps> = ({
  matches,
  onWatchShort,
  onShowToast,
  onClaimSlot,
}) => {
  const [filter, setFilter] = useState<WinFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [bannerError, setBannerError] = useState(false);

  const featuredMatch = useMemo(
    () => matches.find((m) => m.featured) ?? matches[0],
    [matches]
  );

  const featuredBannerSrc =
    featuredMatch?.bannerUrl || CHALLENGE_CONFIG.featuredMatchBanner;

  const regularMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return matches.filter((m) => {
      if (m.id === featuredMatch?.id && filter === 'all' && !q) {
        return false;
      }
      const matchesFilter = filter === 'all' || m.winType === filter;
      const matchesSearch =
        !q ||
        m.guildName.toLowerCase().includes(q) ||
        m.guildUid.includes(q) ||
        m.dayLabel.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [matches, featuredMatch, filter, searchQuery]);

  const showFeaturedBanner =
    featuredMatch && filter === 'all' && searchQuery.trim().length === 0;

  const slotsRemaining = Math.max(
    0,
    CHALLENGE_CONFIG.series.totalGuildsGoal - matches.length
  );

  const copyOpponentUid = (guildName: string, uid: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(uid).catch(() => {});
    }
    onShowToast(`${guildName} UID ${uid} COPIED`);
  };

  return (
    <section
      id="tracker"
      className="w-full max-w-7xl mx-auto px-gutter-md md:px-page-margin py-section flex flex-col gap-gutter-xl"
    >
      <div className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-2">
          <span className="inline-flex w-fit items-center px-2.5 py-1 rounded-sm bg-surface-container-high border border-outline-variant font-label text-label-md text-primary uppercase">
            MACRO LIVE
          </span>
          <h2 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface uppercase">
            LIVE MATCH TRACKER
          </h2>
        </div>
        <p className="font-body text-body-md text-on-surface-variant max-w-md">
          Every guild defeated in the {CHALLENGE_CONFIG.series.totalGuildsGoal}-guild gauntlet is
          logged here with verified UIDs and full YouTube Shorts recaps.
        </p>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Match result filter">
          {(
            [
              { id: 'all', label: 'ALL CLASHES' },
              { id: 'clutch', label: 'CLUTCH (6-5)' },
              { id: 'dominant', label: 'DOMINANT (6-3)' },
              { id: 'sweep', label: 'SWEEP (6-0)' },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-sm border font-label text-label-md uppercase transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-primary text-on-primary border-on-primary shadow-[2px_2px_0px_#FAFAFA]'
                    : 'bg-surface-container text-on-surface-variant border-outline-variant hover:border-primary hover:text-on-surface'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <span
            className="material-symbols-outlined text-on-surface-variant text-title-md absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Guild or UID..."
            aria-label="Search defeated guilds by name or UID"
            className="w-full pl-9 pr-3 py-2 rounded bg-surface-container border border-outline-variant text-on-surface placeholder-on-surface-variant font-label text-label-md focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* 3-Column Bento Card Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
        {/* Featured Highlight Bento Card (Spans all 3 cols on desktop) */}
        {showFeaturedBanner && featuredMatch && (
          <article className="md:col-span-3 bg-surface-container border-2 border-primary rounded-md overflow-hidden shadow-[6px_6px_0px_#CCFF00]">
            <div className="relative h-72 md:h-96 w-full overflow-hidden">
              {!bannerError && featuredBannerSrc ? (
                <img
                  src={featuredBannerSrc}
                  alt={`${featuredMatch.dayLabel} featured clash squad match highlight — BLACKLIST vs ${featuredMatch.guildName} on Bermuda`}
                  referrerPolicy="no-referrer"
                  onError={() => setBannerError(true)}
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-surface-container-high via-primary-container/50 to-secondary-container/40 halftone-lime flex items-center justify-center">
                  <span className="font-display text-display-xl text-primary/20 uppercase tracking-tight select-none">
                    BLACKLIST vs {featuredMatch.guildName}
                  </span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/55 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-r from-surface/85 via-surface/25 to-transparent" />

              {/* Top Overlay Badges */}
              <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-sm bg-primary text-on-primary border border-on-primary font-label text-label-md uppercase tabular-nums">
                    {featuredMatch.dayLabel}
                  </span>
                  <span className="px-2.5 py-1 rounded-sm bg-surface-container/90 text-on-surface border border-outline-variant font-label text-label-md uppercase">
                    LATEST CLASH
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded-sm bg-surface-container/90 text-primary border border-primary font-label text-label-md uppercase">
                  {featuredMatch.mapMode}
                </span>
              </div>

              {/* Bottom Overlay Info & CTA */}
              <div className="absolute bottom-5 left-5 right-5 flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
                <div className="flex flex-col gap-1 max-w-xl">
                  <h3 className="font-display text-display-lg-mobile md:text-headline-lg text-on-surface uppercase">
                    {featuredMatch.guildName}
                  </h3>
                  <button
                    type="button"
                    onClick={() => copyOpponentUid(featuredMatch.guildName, featuredMatch.guildUid)}
                    className="w-fit font-label text-label-md text-on-surface-variant hover:text-primary tabular-nums transition-colors cursor-pointer text-left"
                    title="Click to copy Guild UID"
                  >
                    GUILD UID: {featuredMatch.guildUid}
                  </button>
                  <p className="font-body text-body-md text-on-surface mt-1">
                    {featuredMatch.summary}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <span className="px-3.5 py-2 rounded-sm bg-primary text-on-primary border-2 border-on-primary font-label text-label-lg uppercase tabular-nums whitespace-nowrap">
                    {featuredMatch.score}
                  </span>
                  <a
                    href={featuredMatch.youtubeShortUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => onWatchShort(featuredMatch)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-primary text-on-primary border-2 border-on-primary shadow-[3px_3px_0px_#FAFAFA] font-label text-label-md uppercase hover:-translate-y-0.5 transition-transform duration-state-change cursor-pointer whitespace-nowrap"
                  >
                    <span>WATCH SHORT ↗</span>
                  </a>
                </div>
              </div>
            </div>
          </article>
        )}

        {/* Defeated Guild Cards */}
        {regularMatches.length > 0 ? (
          regularMatches.map((match) => (
            <article
              key={match.id}
              className="bg-surface-container border-2 border-outline-variant rounded-md p-gutter-lg shadow-[4px_4px_0px_#000000] hover:border-primary transition-colors duration-state-change flex flex-col justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-sm bg-primary text-on-primary font-label text-label-md uppercase tabular-nums">
                    {match.dayLabel}
                  </span>
                  <span className="font-label text-label-lg text-primary uppercase tabular-nums">
                    {match.score}
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-headline-md text-on-surface uppercase">
                    {match.guildName}
                  </h3>
                  <button
                    type="button"
                    onClick={() => copyOpponentUid(match.guildName, match.guildUid)}
                    className="font-label text-label-md text-on-surface-variant hover:text-primary tabular-nums mt-1 transition-colors cursor-pointer"
                    title="Click to copy Guild UID"
                  >
                    UID: {match.guildUid}
                  </button>
                </div>
                <p className="font-body text-body-md text-on-surface-variant">{match.summary}</p>
              </div>
              <footer className="pt-gutter-md border-t border-outline flex items-center justify-between gap-2">
                <span className="font-label text-label-sm text-on-surface-variant uppercase">
                  {match.shortMapMode}
                </span>
                <a
                  href={match.youtubeShortUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onWatchShort(match)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md hover:border-primary hover:text-primary transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>WATCH SHORT ↗</span>
                </a>
              </footer>
            </article>
          ))
        ) : (
          <div className="md:col-span-3 bg-surface-container border-2 border-outline-variant rounded-md p-gutter-xl flex flex-col items-center justify-center gap-gutter-md text-center">
            <span className="material-symbols-outlined text-primary text-headline-lg" aria-hidden="true">
              search_off
            </span>
            <h3 className="font-display text-headline-md text-on-surface uppercase">
              NO MATCH RECORDS FOUND
            </h3>
            <p className="font-body text-body-md text-on-surface-variant max-w-md">
              No defeated guild matches your current filter or UID search. Reset filters to view all
              logged {CHALLENGE_CONFIG.series.seasonLabel} clashes.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                setSearchQuery('');
              }}
              className="px-5 py-2.5 rounded-full bg-primary text-on-primary border-2 border-on-primary font-label text-label-md uppercase cursor-pointer"
            >
              RESET FILTERS
            </button>
          </div>
        )}

        {/* Open Next Slot Strip (Spans all 3 cols cleanly) */}
        <article className="md:col-span-3 bg-surface-container-low border-2 border-dashed border-secondary rounded-md p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-lg">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
              <span className="px-2.5 py-1 rounded-sm bg-secondary-container text-on-secondary-container font-label text-label-md uppercase tabular-nums">
                {CHALLENGE_CONFIG.series.nextSlotLabel}
              </span>
              <span className="font-label text-label-md text-on-surface-variant uppercase">
                {CHALLENGE_CONFIG.series.nextSlotTime}
              </span>
            </div>
            <div className="flex flex-col md:flex-row md:items-baseline gap-2 md:gap-4">
              <h3 className="font-display text-headline-md text-on-surface uppercase">
                YOUR GUILD NEXT?
              </h3>
              <p className="font-body text-body-md text-on-surface-variant">
                {slotsRemaining} slots left in the {CHALLENGE_CONFIG.series.totalDays}-day hunt.
                Drop your guild UID below to lock in a custom room.
              </p>
            </div>
          </div>
          <a
            href="#apply"
            onClick={onClaimSlot}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-secondary-container text-on-secondary-container border-2 border-secondary shadow-[3px_3px_0px_#8B5CF6] font-label text-label-md uppercase hover:-translate-y-0.5 transition-transform duration-state-change shrink-0 whitespace-nowrap"
          >
            <span>CLAIM DAY {(CHALLENGE_CONFIG.series.currentDay + 1).toString().padStart(2, '0')} SLOT</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_forward
            </span>
          </a>
        </article>
      </div>
    </section>
  );
};
