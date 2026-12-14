import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FastForward } from 'lucide-react';

const INTRO_VIDEO_SRC =
  '/assets/aistudio/2f9f4b1a36f780dccb148e3e97996f22_9ad33588.mp4';

interface IntroPreviewOverlayProps {
  onComplete: () => void;
}

export const IntroPreviewOverlay: React.FC<IntroPreviewOverlayProps> = ({ onComplete }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const dismissedRef = useRef(false);
  const [isFadingOut, setIsFadingOut] = useState(false);

  const handleDismiss = useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    setIsFadingOut(true);
    window.setTimeout(() => {
      onComplete();
    }, 450);
  }, [onComplete]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) {
      handleDismiss();
      return;
    }

    video.defaultMuted = true;
    video.muted = true;

    let startedPlaying = false;
    const onPlaying = () => {
      startedPlaying = true;
    };
    video.addEventListener('playing', onPlaying);

    // Fallback guard in case playback stalls silently without firing error/reject
    const stallTimer = window.setTimeout(() => {
      if (!startedPlaying && !dismissedRef.current) {
        handleDismiss();
      }
    }, 3500);

    try {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          handleDismiss();
        });
      }
    } catch {
      handleDismiss();
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        handleDismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(stallTimer);
      video.removeEventListener('playing', onPlaying);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [handleDismiss]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Neon World Clock Intro Preview"
      className={`fixed inset-0 z-[200] flex items-center justify-center bg-[#140206] transition-opacity duration-500 ease-out ${
        isFadingOut ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <video
        ref={videoRef}
        src={INTRO_VIDEO_SRC}
        autoPlay
        muted
        playsInline
        preload="auto"
        onEnded={handleDismiss}
        onError={handleDismiss}
        className="h-full w-full object-cover"
      />

      {/* Subtle top-right gradient for crisp Skip button legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/70 via-black/25 to-transparent"
      />

      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Skip intro video"
        className="absolute top-5 right-5 z-10 inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-red-500/60 bg-[#1a0308]/85 px-4 py-2 text-sm font-semibold tracking-wide text-white shadow-[0_0_24px_rgba(239,68,68,0.45)] backdrop-blur-md transition-all hover:border-red-400 hover:bg-red-600/90 hover:shadow-[0_0_32px_rgba(239,68,68,0.7)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
      >
        <span>Skip</span>
        <FastForward className="h-4 w-4 text-rose-200" aria-hidden="true" />
      </button>
    </div>
  );
};
