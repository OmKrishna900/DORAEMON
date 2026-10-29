import React, { useEffect } from 'react';

interface GoldenTransitionProps {
  onComplete?: () => void;
}

export const GoldenTransition: React.FC<GoldenTransitionProps> = ({ onComplete }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      if (onComplete) onComplete();
    }, 1400);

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
        background: 'radial-gradient(circle at 50% 50%, rgba(255, 217, 138, 0.18) 0%, rgba(255, 140, 180, 0.1) 40%, rgba(3, 2, 6, 0.8) 90%)',
        animation: 'goldenTransitionFade 1.4s ease-in-out forwards',
      }}
    >
      <style>{`
        @keyframes goldenTransitionFade {
          0% {
            opacity: 0;
            backdrop-filter: blur(0px);
          }
          40% {
            opacity: 1;
            backdrop-filter: blur(8px);
          }
          70% {
            opacity: 1;
            backdrop-filter: blur(8px);
          }
          100% {
            opacity: 0;
            backdrop-filter: blur(0px);
          }
        }
      `}</style>

      {/* Central expanding warm champagne-gold aura */}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255, 217, 138, 0.35) 0%, rgba(255, 163, 199, 0.2) 45%, rgba(0, 0, 0, 0) 75%)',
          filter: 'blur(25px)',
        }}
      />
    </div>
  );
};
