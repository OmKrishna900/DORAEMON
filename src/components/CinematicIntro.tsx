import React, { useState, useCallback } from 'react';
import type { IntroPhase } from '../types/intro';
import { TypingSentence } from './TypingSentence';
import { LegendaryLotus } from './LegendaryLotus';
import { CosmicAtmosphere } from './CosmicAtmosphere';
import { NextButton } from './NextButton';
import { celestialAudio } from '../utils/audio';

interface CinematicIntroProps {
  onNavigateNext: () => void;
}

const checkReducedMotion = (): boolean => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

export const CinematicIntro: React.FC<CinematicIntroProps> = ({ onNavigateNext }) => {
  const isReduced = checkReducedMotion();

  const [phase, setPhase] = useState<IntroPhase>('COMPLETED');
  const [isButtonVisible, setIsButtonVisible] = useState<boolean>(() => isReduced);
  const [isTypingActive, setIsTypingActive] = useState<boolean>(() => !isReduced);
  const [isAudioMuted, setIsAudioMuted] = useState(() => celestialAudio.getIsMuted());

  // Handle typing sentence completion -> illuminate NEXT button
  const handleTypingSentenceDone = useCallback(() => {
    setIsTypingActive(false);
    setPhase('COMPLETED');
    celestialAudio.playChime(639); // completion tone
    setTimeout(() => {
      setIsButtonVisible(true);
    }, 450);
  }, []);

  // Fast forward / Skip button handler for review/accessibility
  const handleSkip = () => {
    setIsTypingActive(false);
    setPhase('COMPLETED');
    setIsButtonVisible(true);
    celestialAudio.playChime(639);
  };

  const handleToggleAudio = () => {
    const muted = celestialAudio.toggleMute();
    setIsAudioMuted(muted);
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
        backgroundColor: '#020204',
        overflow: 'hidden',
      }}
    >
      {/* Background Cosmic Particle Atmosphere */}
      <CosmicAtmosphere phase={phase} />

      {/* The Sacred Cosmic Lotus Image (Full Screen Energy) */}
      <LegendaryLotus phase={phase} />

      {/* Opening Typography Sequence (Floats gracefully over the sacred lotus) */}
      {isTypingActive && (
        <TypingSentence onComplete={handleTypingSentenceDone} />
      )}

      {/* Top Utility Controls (Audio & Skip) */}
      <div
        style={{
          position: 'fixed',
          top: '20px',
          right: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          zIndex: 60,
        }}
      >
        {/* Subtle Ambient Sound Toggle */}
        <button
          type="button"
          onClick={handleToggleAudio}
          aria-label={isAudioMuted ? 'Turn celestial sound on' : 'Mute sound'}
          style={{
            background: 'rgba(2, 2, 4, 0.6)',
            border: '1px solid rgba(139, 92, 255, 0.35)',
            color: isAudioMuted ? 'rgba(255, 255, 255, 0.5)' : '#FFD98A',
            borderRadius: '20px',
            padding: '6px 14px',
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: '0.72rem',
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            cursor: 'pointer',
            backdropFilter: 'blur(8px)',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = '#FF43D7';
            e.currentTarget.style.color = '#FFFFFF';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'rgba(139, 92, 255, 0.35)';
            e.currentTarget.style.color = isAudioMuted
              ? 'rgba(255, 255, 255, 0.5)'
              : '#FFD98A';
          }}
        >
          <span>{isAudioMuted ? 'SOUND: OFF' : 'SOUND: ON'}</span>
        </button>

        {/* Skip Sequence Option (Discreet) */}
        {!isButtonVisible && (
          <button
            type="button"
            onClick={handleSkip}
            aria-label="Skip introduction animation"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'rgba(255, 255, 255, 0.35)',
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: '0.72rem',
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              padding: '6px 10px',
              transition: 'color 0.25s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = 'rgba(255, 255, 255, 0.85)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'rgba(255, 255, 255, 0.35)';
            }}
          >
            SKIP →
          </button>
        )}
      </div>

      {/* The Next Button (Emerges smoothly only after artwork completes) */}
      <NextButton isVisible={isButtonVisible} onClick={onNavigateNext} />
    </div>
  );
};
