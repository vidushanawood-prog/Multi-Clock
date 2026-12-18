import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  CloudSun,
  Globe2,
  Layers,
  Moon,
  Plane,
  Presentation,
  Satellite,
  Sun,
  TrendingUp,
  X,
} from 'lucide-react';
import { COUNTRIES } from '../data/countries';
import { formatClockForZone } from '../utils/time';
import { GLOBAL_EXCHANGES, getExchangeStatus } from '../utils/markets';
import type { IssPosition } from '../services/iss';

interface LandingPreviewProps {
  now: Date;
  issPosition: IssPosition;
  onLaunch: () => void;
  onOpenPresentation?: () => void;
}

const PREVIEW_HUBS = [
  { iso: 'lk', label: 'Colombo', country: 'Sri Lanka', tz: 'Asia/Colombo' },
  { iso: 'gb', label: 'London', country: 'United Kingdom', tz: 'Europe/London' },
  { iso: 'us', label: 'New York', country: 'United States', tz: 'America/New_York' },
  { iso: 'jp', label: 'Tokyo', country: 'Japan', tz: 'Asia/Tokyo' },
] as const;

const FEATURE_MODULES = [
  {
    id: 'earth',
    title: 'Photorealistic 3D Earth & 215 Regions',
    description:
      'Rotate and zoom a high-definition satellite globe with real-time day/night city lights, Fresnel atmospheric scattering, and instant country focus pins across all 215 countries and UK constituent nations.',
    metric: '215 IANA Timezones',
    icon: Globe2,
  },
  {
    id: 'iss',
    title: 'Live International Space Station Telemetry',
    description:
      'Streams real-time ISS latitude, longitude, orbital altitude, and velocity every 6 seconds with an interactive 3D orbital beacon and nadir ground-track tether.',
    metric: '~27,600 km/h LEO',
    icon: Satellite,
  },
  {
    id: 'markets',
    title: 'Global Stock Market Session Monitor',
    description:
      'Live Open, Pre-Market, After-Hours, and Closed session tracking across NYSE, NASDAQ, LSE, TSE, NSE, CSE, and ASX synchronized to exchange local schedules.',
    metric: '7 Major Exchanges',
    icon: TrendingUp,
  },
  {
    id: 'weather',
    title: 'Real-Time Capital Weather & FX Intelligence',
    description:
      'Live capital temperature (°C/°F), weather conditions, hemisphere season detection, solar daylight progress curves, and live LKR & USD currency conversion.',
    metric: 'Open-Meteo + Live FX',
    icon: CloudSun,
  },
  {
    id: 'jetlag',
    title: 'Multi-Stop Route, Layover & Jet Lag Planner',
    description:
      'Calculate exact local arrival timestamps across origin, layover, and destination legs with net timezone shift analysis and tailored circadian recovery guidance.',
    metric: 'Multi-Leg Precision',
    icon: Plane,
  },
  {
    id: 'alarms',
    title: 'World Timezone Alarms & Hourly Chime',
    description:
      'Schedule persistent alarms pinned to any country’s local clock with synthesized Web Audio API chimes, snooze controls, and an optional local hourly chime.',
    metric: 'Web Audio Synth',
    icon: Bell,
  },
] as const;

export const LandingPreview: React.FC<LandingPreviewProps> = ({
  now,
  issPosition,
  onLaunch,
  onOpenPresentation,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const utcClock = useMemo(() => formatClockForZone(now, 'UTC', true), [now]);
  const markets = useMemo(
    () => GLOBAL_EXCHANGES.map((ex) => getExchangeStatus(ex, now)),
    [now]
  );
  const openMarketCount = useMemo(
    () => markets.filter((m) => m.state === 'open').length,
    [markets]
  );

  // Close drawer cleanly on Escape
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#05110a]/45 text-slate-100">
      {/* Deep Botanical Atmosphere + Precision Telemetry Grid */}
      <div className="telemetry-grid-bg pointer-events-none absolute inset-0 opacity-65" aria-hidden="true" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 68% 52% at 50% 10%, rgba(16, 185, 129, 0.24), transparent 65%), radial-gradient(ellipse 52% 45% at 85% 78%, rgba(20, 184, 166, 0.2), transparent 62%), radial-gradient(ellipse 46% 40% at 12% 85%, rgba(132, 204, 22, 0.14), transparent 60%)',
        }}
      />

      {/* Subtle Blurred Ambient 3D Earth Sphere Preview Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
      >
        {/* Outer Orbital Rings */}
        <div className="relative flex h-[620px] w-[620px] items-center justify-center sm:h-[760px] sm:w-[760px]">
          <div className="animate-orbit-slow absolute inset-4 rounded-full border border-emerald-400/20" />
          <div className="animate-orbit-reverse absolute inset-12 rounded-full border border-dashed border-teal-400/20" />

          {/* Blurred High-Resolution Earth Sphere */}
          <div
            className="animate-earth-drift relative h-[430px] w-[430px] rounded-full opacity-55 blur-[2.5px] sm:h-[540px] sm:w-[540px]"
            style={{
              backgroundImage:
                'url(https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg), radial-gradient(circle at 32% 30%, #065f46 0%, #062819 58%, #05110a 100%)',
              backgroundSize: '210% 100%, 100% 100%',
              boxShadow:
                'inset -75px -40px 110px rgba(5, 17, 10, 0.92), inset 24px 18px 65px rgba(52, 211, 153, 0.3), 0 0 110px rgba(16, 185, 129, 0.28)',
            }}
          />

          {/* Soft Atmospheric Contrast Scrim */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background:
                'radial-gradient(circle at center, rgba(5, 17, 10, 0.22) 0%, rgba(5, 17, 10, 0.55) 66%, transparent 100%)',
            }}
          />
        </div>
      </div>

      {/* Top Navigation Bar (Clean 3-Zone Contract) */}
      <header className="relative z-20 border-b border-emerald-500/20 bg-[#05110a]/65 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <div className="flex shrink-0 items-center gap-2.5 whitespace-nowrap">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-400/45 shadow-[0_0_16px_rgba(16,185,129,0.35)]">
              <Globe2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-lg font-bold tracking-tight text-white">Meridian</span>
          </div>

          <div className="hidden items-center gap-6 text-xs text-emerald-200/70 md:flex whitespace-nowrap">
            <span className="tabular-clock text-emerald-50">
              UTC {utcClock.hours}:{utcClock.minutes}:{utcClock.seconds}
            </span>
            <span aria-hidden="true" className="text-emerald-400/40">
              ·
            </span>
            <span className="tabular-clock">
              ISS {issPosition.latitude.toFixed(1)}°, {issPosition.longitude.toFixed(1)}°
            </span>
            <span aria-hidden="true" className="text-emerald-400/40">
              ·
            </span>
            <span>{openMarketCount} of {markets.length} exchanges open</span>
          </div>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="shrink-0 whitespace-nowrap text-xs font-semibold text-emerald-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-lg px-2.5 py-1.5"
          >
            Preview Features
          </button>
        </div>
      </header>

      {/* Center Hero Content */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1200px] flex-1 flex-col justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          {/* Live Global Telemetry Summary Strip (Clean unboxed metadata) */}
          <p className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs font-medium tracking-wide text-emerald-300 sm:text-sm">
            <span>{COUNTRIES.length} Countries &amp; Regions</span>
            <span aria-hidden="true" className="text-emerald-500/60">
              •
            </span>
            <span>Live ISS Tracking</span>
            <span aria-hidden="true" className="text-emerald-500/60">
              •
            </span>
            <span>Global Markets</span>
            <span aria-hidden="true" className="text-emerald-500/60">
              •
            </span>
            <span>Real-Time Weather</span>
          </p>

          <h1
            className="mt-5 font-bold tracking-tight text-white [text-wrap:balance]"
            style={{ fontSize: 'clamp(2.25rem, 4.8vw, 3.75rem)', lineHeight: 1.08 }}
          >
            Global Time &amp; Orbital Telemetry Command Center
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-emerald-100/85 sm:text-base">
            Monitor precision IANA atomic clocks across every recognized nation and UK constituent
            region, explore a photorealistic interactive 3D Earth, track the ISS in real time, and
            plan international schedules with live market, weather, and currency intelligence.
          </p>

          {/* Primary Glowing CTA + Secondary Preview Action */}
          <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
            <button
              type="button"
              onClick={onLaunch}
              className="group inline-flex h-12 items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-500 px-7 text-sm font-bold text-white shadow-[0_0_32px_-4px_rgba(16,185,129,0.8)] transition-all duration-200 hover:scale-[1.015] hover:shadow-[0_0_44px_-2px_rgba(20,184,166,0.95)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#05110a] whitespace-nowrap"
            >
              <span>Launch Command Center</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-emerald-500/30 bg-[#081d12]/75 px-6 text-sm font-semibold text-emerald-50 backdrop-blur-xl transition-colors hover:border-emerald-400/55 hover:bg-[#0c2618]/90 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 whitespace-nowrap"
            >
              <Layers className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              <span>Preview Features</span>
            </button>

            {onOpenPresentation && (
              <button
                type="button"
                onClick={onOpenPresentation}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-teal-400/40 bg-teal-500/15 px-6 text-sm font-semibold text-emerald-100 backdrop-blur-xl transition-colors hover:border-teal-300/65 hover:bg-teal-500/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 whitespace-nowrap"
              >
                <Presentation className="h-4 w-4 text-teal-300" aria-hidden="true" />
                <span>Presentation Deck</span>
              </button>
            )}
          </div>
        </div>

        {/* Live Telemetry Snapshot Row (4 Real-Time Global Clocks) */}
        <section
          aria-label="Live global time preview"
          className="mx-auto mt-14 w-full max-w-4xl border-t border-emerald-500/20 pt-8"
        >
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            {PREVIEW_HUBS.map((hub) => {
              const clock = formatClockForZone(now, hub.tz, false);
              return (
                <div
                  key={hub.iso}
                  className="rounded-2xl border border-emerald-500/25 bg-[#081d12]/75 p-4 backdrop-blur-xl"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <img
                        src={`https://flagcdn.com/w40/${hub.iso}.png`}
                        alt={`${hub.country} flag`}
                        width={20}
                        height={14}
                        referrerPolicy="no-referrer"
                        className="h-3.5 w-5 shrink-0 rounded-[2px] object-cover ring-1 ring-white/15"
                      />
                      <span className="truncate text-xs font-semibold text-emerald-50">
                        {hub.label}
                      </span>
                    </div>
                    {clock.isDaytime ? (
                      <Sun className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-label="Daytime" />
                    ) : (
                      <Moon className="h-3.5 w-3.5 shrink-0 text-teal-300" aria-label="Nighttime" />
                    )}
                  </div>
                  <div className="tabular-clock mt-2.5 flex items-baseline gap-1 text-lg font-bold text-white sm:text-xl">
                    <span>
                      {clock.hours}:{clock.minutes}
                    </span>
                    <span className="text-xs font-medium text-emerald-200/70">:{clock.seconds}</span>
                    {clock.dayPeriod && (
                      <span className="ml-0.5 text-[11px] font-semibold text-emerald-400">
                        {clock.dayPeriod}
                      </span>
                    )}
                  </div>
                  <p className="tabular-clock mt-1 text-[11px] text-emerald-200/70">
                    {clock.utcOffset} · {clock.shortDate}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Interactive Feature Preview Drawer / Modal */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-features-title"
        >
          <div
            className="fixed inset-0 bg-[#020a05]/75 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-emerald-500/25 bg-[#071a10]/95 shadow-2xl backdrop-blur-2xl">
            <div className="flex items-center justify-between border-b border-emerald-500/20 px-6 py-5">
              <div>
                <h2
                  id="preview-features-title"
                  className="text-lg font-bold tracking-tight text-white"
                >
                  Inside Meridian Command Center
                </h2>
                <p className="mt-0.5 text-xs text-emerald-200/70">
                  All modules run live in your browser with zero external server keys.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close feature preview"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/25 text-emerald-200 transition-colors hover:bg-emerald-500/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-3.5">
              {/* Live Telemetry Feed Card */}
              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.1] p-4">
                <div className="flex items-center justify-between text-xs font-semibold text-emerald-300">
                  <span>Live Orbital Telemetry Snapshot</span>
                  <span className="tabular-clock">
                    {issPosition.isLive ? 'Live Stream' : 'Orbital Model'}
                  </span>
                </div>
                <div className="mt-2.5 grid grid-cols-3 gap-3 text-left">
                  <div>
                    <div className="text-[11px] text-emerald-200/65">Latitude</div>
                    <div className="tabular-clock text-sm font-bold text-white">
                      {issPosition.latitude.toFixed(2)}°
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-emerald-200/65">Longitude</div>
                    <div className="tabular-clock text-sm font-bold text-white">
                      {issPosition.longitude.toFixed(2)}°
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-emerald-200/65">Velocity</div>
                    <div className="tabular-clock text-sm font-bold text-white">
                      {Math.round(issPosition.velocityKmh).toLocaleString()} km/h
                    </div>
                  </div>
                </div>
              </div>

              {/* Core Modules List */}
              {FEATURE_MODULES.map((mod) => {
                const Icon = mod.icon;
                return (
                  <div
                    key={mod.id}
                    className="rounded-2xl border border-emerald-500/18 bg-[#0b2417]/80 p-4"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-400/30">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="text-sm font-semibold text-white">{mod.title}</h3>
                          <span className="tabular-clock shrink-0 text-[11px] font-medium text-emerald-300">
                            {mod.metric}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-emerald-100/70">
                          {mod.description}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-emerald-500/20 bg-[#05140c]/85 px-6 py-4">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-xl px-4 py-2.5 text-xs font-semibold text-emerald-100 transition-colors hover:bg-emerald-500/15 hover:text-white"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onLaunch();
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 px-5 py-2.5 text-xs font-bold text-white shadow-[0_0_24px_-4px_rgba(16,185,129,0.75)] transition-transform hover:scale-[1.015]"
              >
                <span>Launch Command Center</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
