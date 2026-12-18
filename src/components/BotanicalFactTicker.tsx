import React, { useEffect, useState } from 'react';
import { ChevronRight, Sprout } from 'lucide-react';
import { BOTANICAL_FACTS } from '../data/botanical';

export const BotanicalFactTicker: React.FC = () => {
  const [factIndex, setFactIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setFactIndex((prev) => (prev + 1) % BOTANICAL_FACTS.length);
    }, 9000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div
      aria-label="Botanical fact ticker"
      className="mx-auto mb-5 max-w-[1380px] px-3.5 sm:px-6 lg:px-8"
    >
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-500/22 bg-[#071a10]/85 px-4 py-2.5 text-xs text-emerald-100/90 backdrop-blur-xl">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-lime-400/30 bg-lime-500/15 text-lime-300">
            <Sprout className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <p className="min-w-0 text-xs leading-relaxed text-emerald-100/90">
            <span className="mr-1.5 font-semibold text-lime-300">Botanical Note:</span>
            {BOTANICAL_FACTS[factIndex]}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFactIndex((prev) => (prev + 1) % BOTANICAL_FACTS.length)}
          aria-label="Next botanical fact"
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-emerald-500/25 bg-emerald-950/60 px-2.5 py-1 text-[11px] font-medium text-emerald-200 transition-colors hover:border-emerald-400/50 hover:text-white"
        >
          <span className="hidden sm:inline">Next fact</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
