import React from 'react';

interface NavbarProps {
  submissionCount: number;
  onOpenQueue: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ submissionCount, onOpenQueue }) => {
  return (
    <div className="sticky top-4 z-50 px-gutter-md md:px-gutter-lg pt-4 flex justify-center">
      <nav
        aria-label="Primary navigation"
        className="w-full max-w-6xl rounded-full bg-surface-container/85 backdrop-blur-md border-2 border-outline-variant px-gutter-md md:px-gutter-lg py-2.5 shadow-[4px_4px_0px_#000000] flex items-center justify-between gap-gutter-md"
      >
        {/* Glitch-style Guild Logo */}
        <a href="#top" className="flex items-center gap-gutter-sm shrink-0 group">
          <div className="relative w-9 h-9 rounded bg-primary border-2 border-on-primary flex items-center justify-center shadow-[2px_2px_0px_#8B5CF6] group-hover:translate-x-[-1px] group-hover:translate-y-[-1px] transition-transform duration-state-change">
            <span className="font-display text-title-lg font-extrabold text-on-primary tracking-tighter">
              BL
            </span>
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display text-title-lg text-on-surface uppercase tracking-tight">
              BLACKL!ST !!
            </span>
            <span className="font-label text-label-sm text-primary uppercase">
              FF GUILD HUB
            </span>
          </div>
        </a>

        {/* Quick Links */}
        <div className="hidden md:flex items-center gap-gutter-xl">
          <a
            href="#tracker"
            className="font-label text-label-lg text-on-surface-variant hover:text-primary uppercase transition-colors duration-state-change whitespace-nowrap shrink-0"
          >
            Tracker
          </a>
          <a
            href="#apply"
            className="font-label text-label-lg text-on-surface-variant hover:text-primary uppercase transition-colors duration-state-change whitespace-nowrap shrink-0"
          >
            Apply
          </a>
          {submissionCount > 0 && (
            <button
              type="button"
              onClick={onOpenQueue}
              className="font-label text-label-lg text-primary hover:text-on-surface uppercase transition-colors duration-state-change whitespace-nowrap shrink-0 tabular-nums cursor-pointer"
            >
              My Queue ({submissionCount})
            </button>
          )}
        </div>

        {/* Glowing Acid-Lime CTA */}
        <a
          href="#apply"
          className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md md:px-gutter-lg py-2 rounded-full bg-primary text-on-primary border-2 border-on-primary shadow-[3px_3px_0px_#FAFAFA] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_#FAFAFA] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-transform duration-state-change ease-state-change font-label text-label-lg uppercase tracking-wider shrink-0 min-w-0 whitespace-nowrap"
        >
          <span>CHALLENGE US</span>
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            local_fire_department
          </span>
        </a>
      </nav>
    </div>
  );
};
