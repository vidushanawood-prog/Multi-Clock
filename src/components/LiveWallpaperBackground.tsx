import React, { useEffect, useRef, useState } from 'react';

const WALLPAPER_VIDEO_SRC =
  '/assets/aistudio/2f9f4b1a36f780dccb148e3e97996f22_9ad33588.mp4';

export const LiveWallpaperBackground: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [showFallbackOnly, setShowFallbackOnly] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.defaultMuted = true;
    video.muted = true;

    try {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          setShowFallbackOnly(true);
        });
      }
    } catch {
      setShowFallbackOnly(true);
    }
  }, []);

  return (
    <>
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: -1,
          pointerEvents: 'none',
          backgroundColor: '#140206',
        }}
      />
      {!showFallbackOnly && (
        <video
          ref={videoRef}
          src={WALLPAPER_VIDEO_SRC}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          onPlaying={() => setShowFallbackOnly(false)}
          onError={() => setShowFallbackOnly(true)}
          style={{
            position: 'fixed',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            zIndex: -1,
            pointerEvents: 'none',
            backgroundColor: '#140206',
          }}
        />
      )}
      {/* Subtle dark red vignette overlay so foreground clocks and labels stay sharp */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: -1,
          pointerEvents: 'none',
          background:
            'radial-gradient(ellipse at 50% 42%, rgba(20, 2, 6, 0.24) 0%, rgba(15, 2, 5, 0.62) 68%, rgba(8, 0, 2, 0.88) 100%)',
        }}
      />
    </>
  );
};
