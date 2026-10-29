import React, { useEffect } from 'react';
import { celestialAudio } from '../utils/audio';

interface LightSweepProps {
  onComplete?: () => void;
}

export const LightSweep: React.FC<LightSweepProps> = ({ onComplete }) => {
  useEffect(() => {
    celestialAudio.playSweep();
    const timer = setTimeout(() => {
      if (onComplete) onComplete();
    }, 850);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 9999,
        overflow: 'hidden',
      }}
    >
      {/* Sweeping laser light beam */}
      <div
        style={{
          position: 'absolute',
          top: '-20%',
          bottom: '-20%',
          width: '120px',
          background:
            'linear-gradient(90deg, rgba(152, 92, 255, 0) 0%, rgba(152, 92, 255, 0.4) 30%, rgba(255, 255, 255, 0.95) 50%, rgba(255, 75, 216, 0.4) 70%, rgba(255, 75, 216, 0) 100%)',
          filter: 'drop-shadow(0 0 35px #985CFF) drop-shadow(0 0 60px #FF4BD8)',
          animation: 'lightSweepAnimation 0.85s cubic-bezier(0.2, 0.8, 0.2, 1) forwards',
        }}
      />
    </div>
  );
};
