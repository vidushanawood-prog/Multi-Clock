import React, { useEffect, useRef, useState } from 'react';

const WALLPAPER_VIDEO_SRC =
  '/assets/aistudio/1ebe43fc9a8c95acf8fbb557ea53d5c4_720w_99d215da.mp4';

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
    </>
  );
};
