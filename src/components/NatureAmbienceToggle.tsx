import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, CloudRain, Feather, Volume2, VolumeX, Wind } from 'lucide-react';
import {
  natureAmbience,
  type NatureAmbienceState,
  type NatureSoundMode,
} from '../services/natureAmbience';

const MODE_OPTIONS: Array<{
  id: NatureSoundMode;
  label: string;
  desc: string;
  Icon: React.FC<{ className?: string }>;
}> = [
  { id: 'rain', label: 'Soft Rain', desc: 'Gentle canopy rainfall', Icon: CloudRain },
  { id: 'birds', label: 'Forest Birds', desc: 'Soft morning birdsong', Icon: Feather },
  { id: 'breeze', label: 'Leaf Breeze', desc: 'Wind through foliage', Icon: Wind },
];

export const NatureAmbienceToggle: React.FC = () => {
  const [state, setState] = useState<NatureAmbienceState>(() => natureAmbience.getState());
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return natureAmbience.subscribe(setState);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('mousedown', onPointerDown);
    return () => window.removeEventListener('mousedown', onPointerDown);
  }, [open]);

  const activeMeta = MODE_OPTIONS.find((m) => m.id === state.mode) || MODE_OPTIONS[0];

  return (
    <div ref={containerRef} className="relative flex items-center">
      <div
        className={`inline-flex h-10 items-center overflow-hidden rounded-xl border transition-colors ${
          state.enabled
            ? 'border-emerald-400/55 bg-emerald-500/20 text-emerald-100 shadow-[0_0_16px_rgba(16,185,129,0.28)]'
            : 'border-emerald-200/90 bg-white/90 text-slate-800 dark:border-emerald-500/25 dark:bg-emerald-950/45 dark:text-emerald-100'
        }`}
      >
        <button
          type="button"
          onClick={() => natureAmbience.toggle()}
          aria-pressed={state.enabled}
          title={
            state.enabled
              ? `Mute ambient nature sound (${activeMeta.label})`
              : `Play gentle nature ambience (${activeMeta.label})`
          }
          className="inline-flex h-full items-center gap-1.5 px-2.5 text-xs font-semibold transition-colors hover:bg-emerald-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 sm:px-3"
        >
          {state.enabled ? (
            <Volume2 className="h-4 w-4 text-lime-300" aria-hidden="true" />
          ) : (
            <VolumeX className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          )}
          <span className="hidden md:inline">
            {state.enabled ? activeMeta.label : 'Nature'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="Choose nature soundscape and volume"
          className="inline-flex h-full items-center border-l border-emerald-500/20 px-1.5 text-emerald-600 transition-colors hover:bg-emerald-500/15 dark:text-emerald-300"
        >
          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {open && (
        <div
          role="dialog"
          aria-label="Ambient nature sound controls"
          className="absolute top-12 right-0 z-40 w-64 rounded-2xl border border-emerald-400/28 bg-[#071a10]/96 p-3.5 text-emerald-50 shadow-[0_18px_48px_-12px_rgba(2,12,6,0.9)] backdrop-blur-xl"
        >
          <div className="mb-2.5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-white">Ambient Nature Audio</p>
              <p className="text-[11px] text-emerald-200/70">Separate from TV &amp; radio streams</p>
            </div>
            <button
              type="button"
              onClick={() => natureAmbience.toggle()}
              className={`rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors ${
                state.enabled
                  ? 'border-lime-400/50 bg-lime-500/20 text-lime-200'
                  : 'border-emerald-400/25 bg-emerald-950/60 text-emerald-200 hover:bg-emerald-900/60'
              }`}
            >
              {state.enabled ? 'On' : 'Off'}
            </button>
          </div>

          <div className="space-y-1.5">
            {MODE_OPTIONS.map(({ id, label, desc, Icon }) => {
              const selected = state.mode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    natureAmbience.setMode(id);
                    if (!state.enabled) {
                      natureAmbience.setEnabled(true);
                    }
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition-colors ${
                    selected
                      ? 'border-emerald-400/55 bg-emerald-500/22 text-white'
                      : 'border-emerald-500/15 bg-[#05120b]/80 text-emerald-100/80 hover:border-emerald-400/35 hover:text-white'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      selected ? 'text-lime-300' : 'text-emerald-400'
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold leading-tight">{label}</p>
                    <p className="text-[10px] text-emerald-200/65">{desc}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-3 border-t border-emerald-500/20 pt-2.5">
            <div className="mb-1 flex items-center justify-between text-[11px] text-emerald-200/80">
              <span>Ambience Volume</span>
              <span className="tabular-clock font-semibold text-white">
                {Math.round(state.volume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(state.volume * 100)}
              onChange={(e) => natureAmbience.setVolume(Number(e.target.value) / 100)}
              aria-label="Nature ambience volume"
              className="time-slider w-full bg-emerald-950/90"
            />
          </div>
        </div>
      )}
    </div>
  );
};
