import React from 'react';

const MARQUEE_TEXT =
  'UNDERRATED TALENT ONLY // NO CAMPERS // SUBSCRIBERS GET PRIORITY // DROP YOUR UID //';

export const MarqueeTape: React.FC = () => {
  return (
    <div className="w-full py-6 overflow-hidden" aria-hidden="true">
      <div className="bg-primary text-on-primary border-y-2 border-on-primary py-3 -rotate-1 scale-105 shadow-[0_4px_0px_#8B5CF6]">
        <div className="marquee-track font-label text-label-lg uppercase tracking-widest">
          <span className="px-6">{MARQUEE_TEXT}</span>
          <span className="px-6">{MARQUEE_TEXT}</span>
          <span className="px-6">{MARQUEE_TEXT}</span>
          <span className="px-6">{MARQUEE_TEXT}</span>
        </div>
      </div>
    </div>
  );
};
