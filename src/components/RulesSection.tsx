import React from 'react';

const GENERAL_RULES = [
  {
    index: '01',
    title: 'Same-Guild Players Only',
    detail: 'All 4 squad members must belong to the registered guild.',
  },
  {
    index: '02',
    title: 'Registered Rosters',
    detail: 'Only pre-registered players (and approved subs) with matching IGNs & UIDs can play.',
  },
  {
    index: '03',
    title: 'Zero Tolerance',
    detail: 'Hacks, scripts, config/bug abuse, and teaming are strictly banned.',
  },
  {
    index: '04',
    title: 'Respect & Discipline',
    detail: 'Toxicity, trash talk, or harassment leads to immediate disqualification.',
  },
] as const;

const MAC_RULES = [
  { label: 'Characters (4 Only)', value: 'Alok, Kelly, Maxim, Caroline' },
  { label: 'Gloo Walls', value: 'No Gloo Walls allowed after the last zone' },
  { label: 'Settings', value: 'No Revive • Gun Attributes OFF' },
  {
    label: 'Allowed Guns',
    value: 'Desert Eagle, M1014, M1887, Woodpecker, SPAS12 (Max 1 UMP per team)',
  },
  { label: 'Other', value: 'Standard custom rules apply' },
] as const;

const NORMAL_RULES = [
  { label: 'Gloo Walls & Attributes', value: 'Unlimited Gloo Walls • Gun Attributes ON' },
  { label: 'Characters', value: 'Any custom room character allowed' },
  { label: 'Playstyle', value: 'Direct rush only — strictly no camping' },
] as const;

export const RulesSection: React.FC = () => {
  return (
    <section
      id="rules"
      className="w-full max-w-7xl mx-auto px-gutter-md md:px-page-margin pt-4 pb-8 flex flex-col gap-gutter-lg scroll-mt-24"
    >
      <div className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-2">
          <span className="inline-flex w-fit items-center px-2.5 py-1 rounded-sm bg-surface-container-high border border-outline-variant font-label text-label-md text-primary uppercase">
            CUSTOM ROOM PROTOCOL
          </span>
          <h2 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface uppercase">
            OFFICIAL 4V4 GVG RULES
          </h2>
        </div>
        <p className="font-body text-body-md text-on-surface-variant max-w-md">
          Read before locking in your slot. Rule violations result in an instant forfeit.
        </p>
      </div>

      {/* Part 1: Compact 4-Bullet General Rules Box */}
      <div className="bg-surface-container border-2 border-outline-variant rounded-md p-gutter-lg shadow-[4px_4px_0px_#000000] flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-2 border-b border-outline pb-3">
          <span className="font-label text-label-lg text-primary uppercase">
            GENERAL RULES
          </span>
          <span className="font-label text-label-sm text-on-surface-variant uppercase">
            MANDATORY FOR ALL SQUADS
          </span>
        </div>

        <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-gutter-xl gap-y-gutter-md">
          {GENERAL_RULES.map((rule) => (
            <li key={rule.index} className="flex items-start gap-3">
              <span className="px-2 py-0.5 rounded-sm bg-surface-container-high border border-outline-variant font-label text-label-sm text-primary tabular-nums shrink-0 mt-0.5">
                {rule.index}
              </span>
              <p className="font-body text-body-md text-on-surface-variant">
                <strong className="text-on-surface font-semibold">{rule.title}:</strong>{' '}
                {rule.detail}
              </p>
            </li>
          ))}
        </ul>
      </div>

      {/* Part 2: Two Match Modes (Side-by-side on desktop, stacked on mobile) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
        {/* Mode 01: MAC RULES */}
        <article className="bg-surface-container border-2 border-primary rounded-md p-gutter-lg shadow-[5px_5px_0px_#CCFF00] flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-2">
            <span className="px-2.5 py-1 rounded-sm bg-primary text-on-primary font-label text-label-md uppercase">
              MODE 01
            </span>
            <span className="font-label text-label-sm text-primary uppercase">
              RESTRICTED CUSTOM
            </span>
          </div>
          <h3 className="font-display text-headline-md text-on-surface uppercase">
            MAC RULES
          </h3>
          <dl className="flex flex-col gap-2.5 pt-2 border-t border-outline">
            {MAC_RULES.map((item) => (
              <div
                key={item.label}
                className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2"
              >
                <dt className="font-label text-label-sm text-primary uppercase shrink-0">
                  {item.label}:
                </dt>
                <dd className="font-body text-body-md text-on-surface">{item.value}</dd>
              </div>
            ))}
          </dl>
        </article>

        {/* Mode 02: NORMAL RULES */}
        <article className="bg-surface-container border-2 border-secondary rounded-md p-gutter-lg shadow-[5px_5px_0px_#8B5CF6] flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-2">
            <span className="px-2.5 py-1 rounded-sm bg-secondary-container text-on-secondary-container font-label text-label-md uppercase">
              MODE 02
            </span>
            <span className="font-label text-label-sm text-secondary uppercase">
              FULL RUSH CUSTOM
            </span>
          </div>
          <h3 className="font-display text-headline-md text-on-surface uppercase">
            NORMAL RULES
          </h3>
          <dl className="flex flex-col gap-2.5 pt-2 border-t border-outline">
            {NORMAL_RULES.map((item) => (
              <div
                key={item.label}
                className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2"
              >
                <dt className="font-label text-label-sm text-secondary uppercase shrink-0">
                  {item.label}:
                </dt>
                <dd className="font-body text-body-md text-on-surface">{item.value}</dd>
              </div>
            ))}
          </dl>
        </article>
      </div>
    </section>
  );
};
