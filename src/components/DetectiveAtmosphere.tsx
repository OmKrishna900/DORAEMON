import React from 'react';

export const DetectiveAtmosphere: React.FC = () => {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        zIndex: 1,
      }}
    >
      {/* Warm detective-lantern golden glow on upper-left */}
      <div
        style={{
          position: 'absolute',
          top: '-40px',
          left: '-40px',
          width: '380px',
          height: '380px',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(255, 191, 105, 0.14) 0%, rgba(255, 120, 40, 0.04) 50%, rgba(3, 3, 10, 0) 75%)',
          filter: 'blur(35px)',
        }}
      />

      {/* Electric violet & deep blue neon aura on upper-right */}
      <div
        style={{
          position: 'absolute',
          top: '20px',
          right: '-40px',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(152, 92, 255, 0.14) 0%, rgba(49, 91, 255, 0.08) 50%, rgba(3, 3, 10, 0) 75%)',
          filter: 'blur(35px)',
        }}
      />

      {/* Floating Neon Question Marks matching reference image */}
      <div
        style={{
          position: 'absolute',
          top: '12%',
          left: '8%',
          fontFamily: "'Space Grotesk', sans-serif",
          fontSize: 'clamp(1.8rem, 3.2vw, 2.6rem)',
          fontWeight: 800,
          color: '#985CFF',
          textShadow: '0 0 12px #985CFF, 0 0 25px rgba(152, 92, 255, 0.6)',
          animation: 'floatQuestion 6.5s ease-in-out infinite',
          opacity: 0.55,
        }}
      >
        ?
      </div>

      <div
        style={{
          position: 'absolute',
          top: '28%',
          right: '10%',
          fontFamily: "'Space Grotesk', sans-serif",
          fontSize: 'clamp(1.4rem, 2.4vw, 2.0rem)',
          fontWeight: 800,
          color: '#315BFF',
          textShadow: '0 0 12px #315BFF, 0 0 20px rgba(49, 91, 255, 0.6)',
          animation: 'floatQuestion 8s ease-in-out infinite 1.8s',
          opacity: 0.5,
        }}
      >
        ?
      </div>

      <div
        style={{
          position: 'absolute',
          top: '46%',
          right: '6%',
          fontFamily: "'Space Grotesk', sans-serif",
          fontSize: 'clamp(1.1rem, 1.8vw, 1.6rem)',
          fontWeight: 700,
          color: '#FF4BD8',
          textShadow: '0 0 10px #FF4BD8, 0 0 18px rgba(255, 75, 216, 0.5)',
          animation: 'floatQuestion 7.2s ease-in-out infinite 3.2s',
          opacity: 0.45,
        }}
      >
        ?
      </div>
    </div>
  );
};
