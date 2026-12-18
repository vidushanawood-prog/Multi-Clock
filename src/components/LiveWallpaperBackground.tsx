import React, { useState } from 'react';

const WALLPAPER_IMAGE_SRC =
  '/assets/aistudio/8fcd970750e8075e40b80652fbac8539_e53519b6.jpg';

export const LiveWallpaperBackground: React.FC = () => {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <>
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: -1,
          pointerEvents: 'none',
          backgroundColor: '#05110a',
        }}
      />
      {!imageFailed && (
        <img
          src={WALLPAPER_IMAGE_SRC}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
          style={{
            position: 'fixed',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center center',
            zIndex: -1,
            pointerEvents: 'none',
            backgroundColor: '#05110a',
          }}
        />
      )}
      {/* Calm dark botanical vignette so foreground clocks and glass cards stay sharp */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: -1,
          pointerEvents: 'none',
          background:
            'radial-gradient(ellipse at 50% 44%, rgba(5, 18, 11, 0.18) 0%, rgba(4, 15, 9, 0.54) 68%, rgba(2, 9, 5, 0.84) 100%)',
        }}
      />
    </>
  );
};
