import React, { useEffect } from 'react';

interface IntroPreviewOverlayProps {
  onComplete: () => void;
}

export const IntroPreviewOverlay: React.FC<IntroPreviewOverlayProps> = ({ onComplete }) => {
  useEffect(() => {
    onComplete();
  }, [onComplete]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[-1] hidden opacity-0"
    />
  );
};
