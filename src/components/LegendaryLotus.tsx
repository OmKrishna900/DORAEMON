import React, { useState } from 'react';
import type { IntroPhase } from '../types/intro';

export interface LegendaryLotusProps {
  phase?: IntroPhase;
  lotusElapsedMs?: number;
}

export const LegendaryLotus: React.FC<LegendaryLotusProps> = () => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const imageSrc = '/images/legendary-lotus-sacred.jpg';

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        width: '100vw',
        height: '100dvh',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#020204',
        pointerEvents: 'none',
        zIndex: 5,
      }}
    >
      {/* 1. Ambient Blurred Layer for Seamless Edge Expansion across Widescreen */}
      <div
        style={{
          position: 'absolute',
          inset: '-20px',
          backgroundImage: `url(${imageSrc})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'blur(45px) brightness(0.35) saturate(1.4)',
          transform: 'scale(1.15)',
          opacity: imageLoaded ? 0.95 : 0,
          transition: 'opacity 1.5s ease-in-out',
          pointerEvents: 'none',
        }}
      />

      {/* 2. Deep Cosmic Radial Vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at center, transparent 35%, rgba(2, 2, 4, 0.4) 65%, rgba(2, 2, 4, 0.95) 100%)',
          pointerEvents: 'none',
          zIndex: 2,
        }}
      />

      {/* 3. Central Focal Hero Lotus (100% Exact High-Energy Sacred Image) */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          maxWidth: '100vw',
          maxHeight: '100dvh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 3,
        }}
      >
        <img
          src={imageSrc}
          alt="Sacred Cosmic Lotus"
          onLoad={() => setImageLoaded(true)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            objectPosition: 'center',
            opacity: imageLoaded ? 1 : 0,
            transform: 'scale(1)',
            animation: 'sacredLotusBreathe 8s ease-in-out infinite alternate',
            transition: 'opacity 1.8s cubic-bezier(0.16, 1, 0.3, 1)',
            filter: 'contrast(1.05) brightness(1.02)',
            userSelect: 'none',
            WebkitUserSelect: 'none',
            pointerEvents: 'none',
          }}
        />

        {/* 4. Radiant Core Energy Aura (Soft pulsing warm golden-violet bloom) */}
        <div
          style={{
            position: 'absolute',
            top: '52%',
            left: '50%',
            width: 'clamp(140px, 28vw, 300px)',
            height: 'clamp(140px, 28vw, 300px)',
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(255, 217, 138, 0.45) 0%, rgba(255, 67, 215, 0.25) 45%, transparent 75%)',
            filter: 'blur(20px)',
            animation: 'sacredCoreGlow 5s ease-in-out infinite alternate',
            pointerEvents: 'none',
            zIndex: 4,
          }}
        />

        {/* 5. Water Ripple Shimmer at Nadir */}
        <div
          style={{
            position: 'absolute',
            bottom: '7%',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 'clamp(240px, 55vw, 650px)',
            height: 'clamp(40px, 10vw, 90px)',
            borderRadius: '50%',
            background:
              'radial-gradient(ellipse, rgba(168, 85, 247, 0.3) 0%, rgba(255, 67, 215, 0.16) 50%, transparent 80%)',
            filter: 'blur(16px)',
            pointerEvents: 'none',
            zIndex: 4,
          }}
        />

        {/* 6. Zenith Celestial Star Aura */}
        <div
          style={{
            position: 'absolute',
            top: '5%',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 'clamp(80px, 15vw, 160px)',
            height: 'clamp(80px, 15vw, 160px)',
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(255, 217, 138, 0.35) 0%, rgba(139, 92, 255, 0.2) 50%, transparent 75%)',
            filter: 'blur(14px)',
            pointerEvents: 'none',
            zIndex: 4,
          }}
        />
      </div>
    </div>
  );
};
