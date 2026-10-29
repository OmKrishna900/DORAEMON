import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  RotateCcw,
  Sparkles,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Heart,
  Compass,
  ArrowRight,
  BookOpen,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { phase20Config, type PathId } from '../config/phase20.config';
import { SilenceAtmosphere } from './SilenceAtmosphere';
import { soundManager } from '../utils/soundManager';

type Phase20Stage =
  | 'OPENING_REVEAL'
  | 'CHAMBER_BROWSE'
  | 'PERSONAL_MESSAGE'
  | 'FINAL_DECISION'
  | 'CONFIRMATION';

interface ChoiceChamberScreenProps {
  onBackToPhase19: () => void;
  onBackToLotus: () => void;
  onProceedToPhase21?: () => void;
}

export const ChoiceChamberScreen: React.FC<ChoiceChamberScreenProps> = ({
  onBackToPhase19,
  onBackToLotus,
  onProceedToPhase21,
}) => {
  // Current active stage
  const [stage, setStage] = useState<Phase20Stage>('OPENING_REVEAL');

  // Stage 1: Opening reveal state
  const [openingIndex, setOpeningIndex] = useState<number>(0);
  const [openingOpacity, setOpeningOpacity] = useState<number>(0);

  // Stage 2: Expanded card state (null or PathId)
  const [expandedCard, setExpandedCard] = useState<PathId | null>(null);

  // Selected Choice state (persisted or in progress)
  const [selectedPath, setSelectedPath] = useState<PathId | null>(() => {
    try {
      const saved = localStorage.getItem('phase20_choice');
      if (saved === 'PATH_1' || saved === 'PATH_2' || saved === 'PATH_3') {
        return saved;
      }
    } catch {
      // Ignore storage errors
    }
    return null;
  });

  const cardRefs = useRef<Record<PathId, HTMLDivElement | null>>({
    PATH_1: null,
    PATH_2: null,
    PATH_3: null,
  });

  // =========================================================================
  // AUDIO LIFECYCLE (Active strictly within "BEFORE YOU DECIDE..." letter)
  // =========================================================================
  const [isLetterAudioPlaying, setIsLetterAudioPlaying] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const audio = soundManager.getAudio('PHASE_20');
      return !audio.paused;
    }
    return false;
  });

  // Sync with audio element state
  useEffect(() => {
    const audio = soundManager.getAudio('PHASE_20');
    const handlePlay = () => setIsLetterAudioPlaying(true);
    const handlePause = () => setIsLetterAudioPlaying(false);
    const handleEnded = () => setIsLetterAudioPlaying(false);

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  // Section-specific audio lifecycle: ONLY active during PERSONAL_MESSAGE stage
  useEffect(() => {
    if (stage === 'PERSONAL_MESSAGE') {
      soundManager.playPhaseAudio('PHASE_20', true).catch(() => {
        // Autoplay restrictions are handled cleanly via user tap fallback
      });
    } else {
      soundManager.pausePhaseAudio('PHASE_20', true);
    }

    return () => {
      soundManager.pausePhaseAudio('PHASE_20', true);
    };
  }, [stage]);

  const toggleLetterAudio = () => {
    const audio = soundManager.getAudio('PHASE_20');
    if (audio.paused) {
      soundManager.playPhaseAudio('PHASE_20', false).catch(() => {});
    } else {
      soundManager.pausePhaseAudio('PHASE_20', false);
    }
  };

  const handleExitToPhase19 = () => {
    soundManager.pausePhaseAudio('PHASE_20', true);
    onBackToPhase19();
  };

  const handleExitToLotus = () => {
    soundManager.pausePhaseAudio('PHASE_20', true);
    onBackToLotus();
  };

  const handleProceedToPhase21 = () => {
    soundManager.pausePhaseAudio('PHASE_20', true);
    onProceedToPhase21?.();
  };

  // =========================================================================
  // STAGE 1: OPENING TEXT ANIMATION
  // =========================================================================
  useEffect(() => {
    if (stage !== 'OPENING_REVEAL') return;

    const fadeInTimer = window.setTimeout(() => {
      setOpeningOpacity(1);
    }, 150);

    const holdTimer = window.setTimeout(() => {
      setOpeningOpacity(0);

      const nextTimer = window.setTimeout(() => {
        if (openingIndex < phase20Config.opening.statements.length - 1) {
          setOpeningIndex((prev) => prev + 1);
        } else {
          // Move to Chamber Browse
          setStage('CHAMBER_BROWSE');
        }
      }, 700);

      return () => window.clearTimeout(nextTimer);
    }, phase20Config.opening.holdDurationMs);

    return () => {
      window.clearTimeout(fadeInTimer);
      window.clearTimeout(holdTimer);
    };
  }, [stage, openingIndex]);

  const advanceOpening = () => {
    setOpeningOpacity(0);
    setTimeout(() => {
      if (openingIndex < phase20Config.opening.statements.length - 1) {
        setOpeningIndex((prev) => prev + 1);
      } else {
        setStage('CHAMBER_BROWSE');
      }
    }, 250);
  };

  // Toggle card expansion
  const toggleCard = (pathId: PathId) => {
    if (expandedCard === pathId) {
      setExpandedCard(null);
    } else {
      setExpandedCard(pathId);
      // Auto-scroll card into view smoothly on mobile
      setTimeout(() => {
        const el = cardRefs.current[pathId];
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }, 100);
    }
  };

  // When user selects a choice from an expanded card
  const handleSelectFromCard = (pathId: PathId) => {
    setSelectedPath(pathId);
    // Proceed to Personal Message
    setStage('PERSONAL_MESSAGE');
  };

  // Confirm and persist choice
  const handleConfirmChoice = () => {
    if (!selectedPath) return;
    try {
      localStorage.setItem('phase20_choice', selectedPath);
    } catch {
      // storage errors ignored
    }
    setStage('CONFIRMATION');
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: '100%',
        backgroundColor: '#02040A',
        color: '#F8FAFC',
        fontFamily: "'Space Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        overflowX: 'hidden',
        overflowY: stage === 'OPENING_REVEAL' ? 'hidden' : 'auto',
        WebkitOverflowScrolling: 'touch',
        boxSizing: 'border-box',
        userSelect: 'none',
      }}
    >
      <SilenceAtmosphere />

      {/* Atmospheric Radial Aura */}
      <div
        style={{
          position: 'fixed',
          top: '20%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'clamp(320px, 85vw, 1000px)',
          height: 'clamp(320px, 85vw, 1000px)',
          borderRadius: '50%',
          background:
            expandedCard === 'PATH_2' || selectedPath === 'PATH_2'
              ? 'radial-gradient(circle, rgba(251, 191, 36, 0.12) 0%, rgba(30, 27, 75, 0.35) 55%, transparent 80%)'
              : expandedCard === 'PATH_1' || selectedPath === 'PATH_1'
              ? 'radial-gradient(circle, rgba(56, 189, 248, 0.1) 0%, rgba(15, 23, 42, 0.3) 55%, transparent 80%)'
              : 'radial-gradient(circle, rgba(148, 163, 184, 0.08) 0%, rgba(15, 23, 42, 0.3) 55%, transparent 80%)',
          pointerEvents: 'none',
          zIndex: 1,
          transition: 'background 1s ease',
        }}
      />

      {/* =================================================================== */}
      {/* PERSISTENT TOP NAVIGATION BAR */}
      {/* =================================================================== */}
      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 80,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: 'max(12px, env(safe-area-inset-top, 12px)) 16px 12px 16px',
          background: 'rgba(2, 4, 10, 0.88)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderBottom: '1px solid rgba(251, 191, 36, 0.15)',
          boxSizing: 'border-box',
        }}
      >
        {/* Left: Return Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={handleExitToPhase19}
            style={{
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(251, 191, 36, 0.3)',
              color: '#FDE68A',
              borderRadius: '8px',
              padding: '7px 12px',
              fontSize: '11px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontFamily: "'Space Grotesk', sans-serif",
              transition: 'all 0.2s ease',
            }}
            title="Return to Phase 19"
          >
            <ArrowLeft size={13} />
            <span>PHASE 19</span>
          </button>

          <button
            onClick={handleExitToLotus}
            style={{
              background: 'transparent',
              border: '1px solid rgba(148, 163, 184, 0.15)',
              color: '#64748B',
              borderRadius: '8px',
              padding: '7px 10px',
              fontSize: '11px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontFamily: "'Space Grotesk', sans-serif",
            }}
            title="Return to Lotus Hub"
          >
            <RotateCcw size={12} />
            <span>LOTUS</span>
          </button>
        </div>

        {/* Center: Stage Pill */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '5px 12px',
            borderRadius: '999px',
            background: 'rgba(251, 191, 36, 0.08)',
            border: '1px solid rgba(251, 191, 36, 0.25)',
            color: '#FDE68A',
            fontSize: '10px',
            fontWeight: 800,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            fontFamily: "'Space Grotesk', monospace",
          }}
        >
          <Compass size={11} color="#FDE68A" />
          <span>
            {stage === 'OPENING_REVEAL' && 'I. TRUTH'}
            {stage === 'CHAMBER_BROWSE' && 'II. THREE PATHS'}
            {stage === 'PERSONAL_MESSAGE' && 'III. BEFORE YOU DECIDE'}
            {stage === 'FINAL_DECISION' && 'IV. YOUR CHOICE'}
            {stage === 'CONFIRMATION' && 'V. ACKNOWLEDGEMENT'}
          </span>
        </div>

        {/* Right: Quick Stage Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {stage === 'PERSONAL_MESSAGE' && (
            <button
              onClick={toggleLetterAudio}
              aria-label={isLetterAudioPlaying ? 'Mute background song' : 'Play background song'}
              style={{
                background: isLetterAudioPlaying
                  ? 'rgba(251, 191, 36, 0.15)'
                  : 'rgba(255, 255, 255, 0.05)',
                border: isLetterAudioPlaying
                  ? '1px solid rgba(251, 191, 36, 0.4)'
                  : '1px solid rgba(148, 163, 184, 0.25)',
                color: isLetterAudioPlaying ? '#FDE68A' : '#94A3B8',
                borderRadius: '8px',
                padding: '7px 11px',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontFamily: "'Space Grotesk', sans-serif",
                transition: 'all 0.2s ease',
              }}
              title={isLetterAudioPlaying ? 'Mute background song' : 'Play background song'}
            >
              {isLetterAudioPlaying ? (
                <Volume2 size={13} color="#FDE68A" />
              ) : (
                <VolumeX size={13} color="#94A3B8" />
              )}
              <span style={{ fontSize: '10px' }}>
                {isLetterAudioPlaying ? 'MELODY ON' : 'TAP TO PLAY'}
              </span>
            </button>
          )}

          {stage === 'CHAMBER_BROWSE' && (
            <button
              onClick={() => setStage('PERSONAL_MESSAGE')}
              style={{
                background: 'rgba(251, 191, 36, 0.12)',
                border: '1px solid rgba(251, 191, 36, 0.35)',
                color: '#FDE68A',
                borderRadius: '8px',
                padding: '7px 12px',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontFamily: "'Space Grotesk', sans-serif",
              }}
            >
              <span>MESSAGE</span>
              <ArrowRight size={12} />
            </button>
          )}

          {stage === 'CONFIRMATION' && (
            <button
              onClick={() => setStage('FINAL_DECISION')}
              style={{
                background: 'transparent',
                border: '1px solid rgba(148, 163, 184, 0.2)',
                color: '#94A3B8',
                borderRadius: '8px',
                padding: '7px 10px',
                fontSize: '11px',
                cursor: 'pointer',
                fontFamily: "'Space Grotesk', sans-serif",
              }}
            >
              RECONSIDER
            </button>
          )}
        </div>
      </header>

      {/* =================================================================== */}
      {/* SCENE 1: OPENING — THE MOMENT OF TRUTH */}
      {/* =================================================================== */}
      {stage === 'OPENING_REVEAL' && (
        <div
          onClick={advanceOpening}
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            textAlign: 'center',
            zIndex: 10,
            cursor: 'pointer',
          }}
        >
          <div
            style={{
              maxWidth: '820px',
              width: '100%',
              minHeight: '200px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: openingOpacity,
              transform: `translateY(${openingOpacity === 1 ? '0px' : '15px'})`,
              transition:
                'opacity 0.9s cubic-bezier(0.16, 1, 0.3, 1), transform 0.9s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '28px',
                color: '#FDE68A',
                fontSize: '12px',
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                fontFamily: "'Space Grotesk', monospace",
              }}
            >
              <Sparkles size={14} color="#F59E0B" />
              <span>THE CHOICE THAT MATTERS</span>
            </div>

            <h1
              style={{
                fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                fontSize: 'clamp(28px, 6.5vw, 54px)',
                fontWeight: 700,
                letterSpacing: '0.03em',
                lineHeight: 1.35,
                color: '#FFFBEB',
                margin: 0,
                textShadow: '0 0 45px rgba(251, 191, 36, 0.45), 0 2px 20px rgba(0, 0, 0, 0.9)',
              }}
            >
              {phase20Config.opening.statements[openingIndex]}
            </h1>
          </div>

          <p
            style={{
              position: 'absolute',
              bottom: '40px',
              fontSize: '11px',
              color: '#64748B',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              fontFamily: "'Space Grotesk', monospace",
            }}
          >
            Tap anywhere to advance
          </p>
        </div>
      )}

      {/* =================================================================== */}
      {/* SCENE 2: THE CHOICE CHAMBER — THREE DIMENSIONAL CARDS */}
      {/* =================================================================== */}
      {stage === 'CHAMBER_BROWSE' && (
        <div
          style={{
            minHeight: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: 'max(90px, 12vh) 20px max(60px, env(safe-area-inset-bottom, 60px)) 20px',
            boxSizing: 'border-box',
            position: 'relative',
            zIndex: 10,
          }}
        >
          {/* Header Introduction */}
          <div style={{ textAlign: 'center', maxWidth: '720px', marginBottom: '40px' }}>
            <h1
              style={{
                fontFamily: "'Cinzel', serif",
                fontSize: 'clamp(28px, 6vw, 44px)',
                fontWeight: 800,
                letterSpacing: '0.06em',
                color: '#FFFBEB',
                margin: '0 0 12px 0',
                textShadow: '0 0 35px rgba(251, 191, 36, 0.35)',
              }}
            >
              {phase20Config.opening.chamberHeading}
            </h1>
            <p
              style={{
                fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                fontSize: 'clamp(18px, 3.8vw, 24px)',
                fontStyle: 'italic',
                color: '#CBD5E1',
                margin: 0,
              }}
            >
              {phase20Config.opening.chamberSubheading}
            </p>
          </div>

          {/* Three Cards Grid */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '24px',
              width: '100%',
              maxWidth: '960px',
              marginBottom: '40px',
            }}
          >
            {(Object.keys(phase20Config.paths) as PathId[]).map((pathId) => {
              const path = phase20Config.paths[pathId];
              const isExpanded = expandedCard === pathId;
              const isSelected = selectedPath === pathId;

              return (
                <div
                  key={pathId}
                  ref={(el) => {
                    cardRefs.current[pathId] = el;
                  }}
                  style={{
                    borderRadius: '20px',
                    background: path.themeColor.bgGradient,
                    border: `1.5px solid ${isExpanded || isSelected ? path.themeColor.border : 'rgba(255, 255, 255, 0.1)'}`,
                    boxShadow:
                      isExpanded || isSelected
                        ? `0 20px 50px rgba(0, 0, 0, 0.8), 0 0 30px ${path.themeColor.glow}`
                        : '0 10px 30px rgba(0, 0, 0, 0.6)',
                    backdropFilter: 'blur(16px)',
                    overflow: 'hidden',
                    transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  {/* Card Header / Summary Row (always clickable to toggle) */}
                  <div
                    onClick={() => toggleCard(pathId)}
                    style={{
                      padding: 'clamp(20px, 4vw, 28px)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      borderBottom: isExpanded ? `1px solid ${path.themeColor.border}` : 'none',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <div
                        style={{
                          width: '46px',
                          height: '46px',
                          borderRadius: '12px',
                          border: `1.5px solid ${path.themeColor.border}`,
                          background: 'rgba(2, 4, 10, 0.6)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: path.themeColor.primary,
                          fontSize: '15px',
                          fontWeight: 800,
                          fontFamily: "'Space Grotesk', monospace",
                          boxShadow: `0 0 15px ${path.themeColor.glow}`,
                        }}
                      >
                        {path.number}
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <h3
                            style={{
                              fontFamily: "'Cinzel', serif",
                              fontSize: 'clamp(17px, 3.8vw, 22px)',
                              fontWeight: 700,
                              color: '#FFFBEB',
                              margin: 0,
                            }}
                          >
                            {path.title}
                          </h3>
                          {isSelected && (
                            <span
                              style={{
                                fontSize: '10px',
                                fontWeight: 800,
                                padding: '2px 8px',
                                borderRadius: '999px',
                                background: path.themeColor.primary,
                                color: '#0F172A',
                                fontFamily: "'Space Grotesk', monospace",
                              }}
                            >
                              CHOSEN
                            </span>
                          )}
                        </div>

                        <p
                          style={{
                            fontSize: '13px',
                            color: '#94A3B8',
                            margin: '4px 0 0 0',
                            fontFamily: "'Cormorant Garamond', serif",
                            fontStyle: 'italic',
                          }}
                        >
                          {path.subtitle}
                        </p>
                      </div>
                    </div>

                    <div
                      style={{
                        color: path.themeColor.primary,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '12px',
                        fontWeight: 700,
                      }}
                    >
                      <span style={{ display: 'none' }}>Toggle</span>
                      {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </div>
                  </div>

                  {/* Card Expanded Content Reveal */}
                  {isExpanded && (
                    <div
                      style={{
                        padding: 'clamp(24px, 5vw, 36px)',
                        background: 'rgba(2, 4, 10, 0.4)',
                        animation: 'fadeInUp 0.4s ease-out',
                      }}
                    >
                      {/* Reveal Heading */}
                      <h4
                        style={{
                          fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                          fontSize: 'clamp(22px, 4.5vw, 30px)',
                          fontWeight: 700,
                          color: path.themeColor.primary,
                          margin: '0 0 8px 0',
                        }}
                      >
                        {path.revealHeading}
                      </h4>

                      <p
                        style={{
                          fontSize: '14px',
                          color: '#CBD5E1',
                          fontStyle: 'italic',
                          margin: '0 0 24px 0',
                        }}
                      >
                        {path.revealSubtitle}
                      </p>

                      {/* Paragraphs */}
                      <div style={{ marginBottom: '28px' }}>
                        {path.paragraphs.map((p, idx) => (
                          <p
                            key={idx}
                            style={{
                              fontSize: 'clamp(14px, 3vw, 16px)',
                              lineHeight: 1.75,
                              color: '#E2E8F0',
                              margin: '0 0 16px 0',
                            }}
                          >
                            {p}
                          </p>
                        ))}
                      </div>

                      {/* Bold Prompt Callout */}
                      <div
                        style={{
                          borderRadius: '12px',
                          background: 'rgba(255, 255, 255, 0.04)',
                          borderLeft: `4px solid ${path.themeColor.primary}`,
                          padding: '16px 20px',
                          marginBottom: '32px',
                        }}
                      >
                        <p
                          style={{
                            fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                            fontSize: 'clamp(16px, 3.2vw, 19px)',
                            fontWeight: 700,
                            lineHeight: 1.6,
                            color: '#FFFBEB',
                            margin: 0,
                          }}
                        >
                          {path.boldPrompt}
                        </p>
                      </div>

                      {/* Explicit Selection Button */}
                      <div style={{ textAlign: 'center' }}>
                        <button
                          onClick={() => handleSelectFromCard(pathId)}
                          style={{
                            display: 'inline-flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '4px',
                            padding: '16px 36px',
                            borderRadius: '999px',
                            background: `linear-gradient(135deg, ${path.themeColor.primary}, ${path.themeColor.secondary})`,
                            color: '#0F172A',
                            border: 'none',
                            cursor: 'pointer',
                            fontSize: '13px',
                            fontWeight: 800,
                            letterSpacing: '0.08em',
                            boxShadow: `0 0 35px ${path.themeColor.glow}`,
                            fontFamily: "'Space Grotesk', sans-serif",
                            transition: 'all 0.25s ease',
                          }}
                        >
                          <span>{path.buttonLabel}</span>
                          {path.buttonSubtext && (
                            <span style={{ fontSize: '10px', opacity: 0.85, fontWeight: 500 }}>
                              {path.buttonSubtext}
                            </span>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom Floating Prompt to read Personal Message */}
          <div style={{ textAlign: 'center' }}>
            <button
              onClick={() => setStage('PERSONAL_MESSAGE')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                padding: '14px 28px',
                borderRadius: '999px',
                background: 'rgba(251, 191, 36, 0.1)',
                border: '1px solid rgba(251, 191, 36, 0.4)',
                color: '#FDE68A',
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '0.1em',
                cursor: 'pointer',
                fontFamily: "'Space Grotesk', sans-serif",
                boxShadow: '0 0 25px rgba(251, 191, 36, 0.2)',
                transition: 'all 0.2s ease',
              }}
            >
              <BookOpen size={14} color="#F59E0B" />
              <span>READ THE PERSONAL MESSAGE BEFORE DECIDING</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SCENE 3: THE PERSONAL MESSAGE — “BEFORE YOU DECIDE…” */}
      {/* =================================================================== */}
      {stage === 'PERSONAL_MESSAGE' && (
        <div
          style={{
            minHeight: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: 'max(90px, 12vh) 20px max(60px, env(safe-area-inset-bottom, 60px)) 20px',
            boxSizing: 'border-box',
            position: 'relative',
            zIndex: 10,
          }}
        >
          <div
            style={{
              maxWidth: '740px',
              width: '100%',
              borderRadius: '24px',
              background: 'rgba(15, 23, 42, 0.85)',
              border: '1px solid rgba(251, 191, 36, 0.35)',
              padding: 'clamp(28px, 6vw, 44px)',
              boxShadow:
                '0 25px 60px rgba(0, 0, 0, 0.85), inset 0 0 30px rgba(251, 191, 36, 0.08)',
              backdropFilter: 'blur(16px)',
              marginBottom: '36px',
            }}
          >
            {/* Header */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px',
                flexWrap: 'wrap',
                gap: '10px',
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '6px 14px',
                  borderRadius: '999px',
                  background: 'rgba(251, 191, 36, 0.1)',
                  border: '1px solid rgba(251, 191, 36, 0.35)',
                  color: '#FDE68A',
                  fontSize: '11px',
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  fontFamily: "'Space Grotesk', monospace",
                }}
              >
                <Heart size={12} color="#F59E0B" />
                <span>A PERSONAL NOTE</span>
              </div>

              {/* Discreet ambient melody status / fallback toggle */}
              <button
                onClick={toggleLetterAudio}
                aria-label={isLetterAudioPlaying ? 'Mute ambient melody' : 'Play ambient melody'}
                style={{
                  background: isLetterAudioPlaying
                    ? 'rgba(251, 191, 36, 0.1)'
                    : 'rgba(255, 255, 255, 0.05)',
                  border: isLetterAudioPlaying
                    ? '1px solid rgba(251, 191, 36, 0.3)'
                    : '1px solid rgba(148, 163, 184, 0.2)',
                  color: isLetterAudioPlaying ? '#FDE68A' : '#94A3B8',
                  borderRadius: '999px',
                  padding: '5px 12px',
                  fontSize: '10px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  fontFamily: "'Space Grotesk', sans-serif",
                  transition: 'all 0.2s ease',
                }}
                title={isLetterAudioPlaying ? 'Mute ambient melody' : 'Play ambient melody'}
              >
                {isLetterAudioPlaying ? (
                  <Volume2 size={12} color="#FDE68A" />
                ) : (
                  <VolumeX size={12} color="#94A3B8" />
                )}
                <span>{isLetterAudioPlaying ? 'Ambient Song Active' : 'Sound (Tap to play)'}</span>
              </button>
            </div>

            <h2
              style={{
                fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                fontSize: 'clamp(28px, 6vw, 42px)',
                fontWeight: 700,
                color: '#FFFBEB',
                margin: '0 0 24px 0',
                textShadow: '0 0 30px rgba(251, 191, 36, 0.35)',
              }}
            >
              {phase20Config.personalMessage.heading}
            </h2>

            {/* Letter Body */}
            <div style={{ marginBottom: '28px' }}>
              {phase20Config.personalMessage.paragraphs.map((p, idx) => (
                <p
                  key={idx}
                  style={{
                    fontSize: 'clamp(14px, 3.2vw, 16px)',
                    lineHeight: 1.8,
                    color: '#E2E8F0',
                    margin: '0 0 16px 0',
                  }}
                >
                  {p}
                </p>
              ))}
            </div>

            {/* Bold Callout */}
            <div
              style={{
                borderRadius: '12px',
                background: 'rgba(251, 191, 36, 0.08)',
                borderLeft: '4px solid #F59E0B',
                padding: '16px 20px',
                marginBottom: '28px',
              }}
            >
              <p
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  fontSize: 'clamp(16px, 3.4vw, 19px)',
                  fontWeight: 700,
                  fontStyle: 'italic',
                  lineHeight: 1.6,
                  color: '#FEF3C7',
                  margin: 0,
                }}
              >
                {phase20Config.personalMessage.boldEmphasis}
              </p>
            </div>

            {/* Sign Off */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderTop: '1px solid rgba(251, 191, 36, 0.2)',
                paddingTop: '20px',
              }}
            >
              <span
                style={{
                  fontFamily: "'Cinzel', serif",
                  fontSize: '14px',
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  color: '#FDE68A',
                }}
              >
                {phase20Config.personalMessage.closingPrompt}
              </span>
              <span
                style={{
                  fontFamily: "'Caveat', cursive",
                  fontSize: '24px',
                  color: '#FFFBEB',
                }}
              >
                {phase20Config.personalMessage.signOff}
              </span>
            </div>
          </div>

          {/* Action to Decision Screen */}
          <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button
              onClick={() => setStage('CHAMBER_BROWSE')}
              style={{
                padding: '14px 24px',
                borderRadius: '999px',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(148, 163, 184, 0.25)',
                color: '#CBD5E1',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: "'Space Grotesk', sans-serif",
              }}
            >
              ← REVIEW THE 3 PATHS
            </button>

            <button
              onClick={() => setStage('FINAL_DECISION')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                padding: '14px 32px',
                borderRadius: '999px',
                background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
                color: '#0F172A',
                fontSize: '13px',
                fontWeight: 800,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 0 35px rgba(245, 158, 11, 0.45)',
                fontFamily: "'Space Grotesk', sans-serif",
              }}
            >
              <span>MAKE YOUR CHOICE</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SCENE 4: FINAL DECISION INTERACTION */}
      {/* =================================================================== */}
      {stage === 'FINAL_DECISION' && (
        <div
          style={{
            minHeight: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: 'max(90px, 12vh) 20px max(60px, env(safe-area-inset-bottom, 60px)) 20px',
            boxSizing: 'border-box',
            position: 'relative',
            zIndex: 10,
          }}
        >
          <div style={{ textAlign: 'center', maxWidth: '720px', marginBottom: '36px' }}>
            <h1
              style={{
                fontFamily: "'Cinzel', serif",
                fontSize: 'clamp(26px, 5.5vw, 40px)',
                fontWeight: 800,
                color: '#FFFBEB',
                margin: '0 0 10px 0',
                textShadow: '0 0 35px rgba(251, 191, 36, 0.35)',
              }}
            >
              {phase20Config.decisionArea.heading}
            </h1>
            <p style={{ fontSize: '14px', color: '#94A3B8', margin: 0 }}>
              {phase20Config.decisionArea.subheading}
            </p>
          </div>

          {/* Three Choice Option Tiles */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              width: '100%',
              maxWidth: '680px',
              marginBottom: '36px',
            }}
          >
            {(Object.keys(phase20Config.paths) as PathId[]).map((pathId) => {
              const path = phase20Config.paths[pathId];
              const isSelected = selectedPath === pathId;

              return (
                <div
                  key={pathId}
                  onClick={() => setSelectedPath(pathId)}
                  style={{
                    padding: '20px 24px',
                    borderRadius: '16px',
                    background: isSelected ? path.themeColor.bgGradient : 'rgba(15, 23, 42, 0.6)',
                    border: `2px solid ${isSelected ? path.themeColor.primary : 'rgba(148, 163, 184, 0.2)'}`,
                    boxShadow: isSelected
                      ? `0 10px 30px rgba(0, 0, 0, 0.8), 0 0 25px ${path.themeColor.glow}`
                      : 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '16px',
                    transition: 'all 0.25s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        border: `2px solid ${isSelected ? path.themeColor.primary : 'rgba(148, 163, 184, 0.3)'}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: isSelected ? path.themeColor.primary : '#64748B',
                        fontSize: '12px',
                        fontWeight: 800,
                        fontFamily: "'Space Grotesk', monospace",
                      }}
                    >
                      {path.number}
                    </div>

                    <div>
                      <h3
                        style={{
                          fontSize: '16px',
                          fontWeight: 700,
                          color: isSelected ? '#FFFBEB' : '#E2E8F0',
                          margin: 0,
                          fontFamily: "'Cinzel', serif",
                        }}
                      >
                        {path.title}
                      </h3>
                      <p
                        style={{
                          fontSize: '12px',
                          color: '#94A3B8',
                          margin: '3px 0 0 0',
                          fontStyle: 'italic',
                          fontFamily: "'Cormorant Garamond', serif",
                        }}
                      >
                        {path.subtitle}
                      </p>
                    </div>
                  </div>

                  <div>
                    {isSelected ? (
                      <CheckCircle2 size={24} color={path.themeColor.primary} />
                    ) : (
                      <div
                        style={{
                          width: '20px',
                          height: '20px',
                          borderRadius: '50%',
                          border: '2px solid rgba(148, 163, 184, 0.3)',
                        }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Confirm Choice Action */}
          <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button
              onClick={() => setStage('CHAMBER_BROWSE')}
              style={{
                padding: '14px 24px',
                borderRadius: '999px',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(148, 163, 184, 0.25)',
                color: '#CBD5E1',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: "'Space Grotesk', sans-serif",
              }}
            >
              ← READ DETAILS AGAIN
            </button>

            <button
              onClick={handleConfirmChoice}
              disabled={!selectedPath}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                padding: '16px 36px',
                borderRadius: '999px',
                background: selectedPath
                  ? 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)'
                  : 'rgba(255, 255, 255, 0.08)',
                color: selectedPath ? '#0F172A' : '#64748B',
                fontSize: '13px',
                fontWeight: 800,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                border: 'none',
                cursor: selectedPath ? 'pointer' : 'not-allowed',
                boxShadow: selectedPath ? '0 0 35px rgba(245, 158, 11, 0.45)' : 'none',
                fontFamily: "'Space Grotesk', sans-serif",
                transition: 'all 0.25s ease',
              }}
            >
              <span>{phase20Config.decisionArea.confirmButtonText}</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SCENE 5: CONFIRMATION & ACKNOWLEDGEMENT */}
      {/* =================================================================== */}
      {stage === 'CONFIRMATION' && selectedPath && (
        <div
          style={{
            minHeight: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'max(90px, 12vh) 24px max(60px, env(safe-area-inset-bottom, 60px)) 24px',
            boxSizing: 'border-box',
            position: 'relative',
            zIndex: 10,
            textAlign: 'center',
          }}
        >
          <div
            style={{
              maxWidth: '680px',
              width: '100%',
              borderRadius: '24px',
              background: phase20Config.paths[selectedPath].themeColor.bgGradient,
              border: `1.5px solid ${phase20Config.paths[selectedPath].themeColor.border}`,
              padding: 'clamp(32px, 6vw, 48px)',
              boxShadow: `0 25px 60px rgba(0, 0, 0, 0.85), 0 0 35px ${phase20Config.paths[selectedPath].themeColor.glow}`,
              backdropFilter: 'blur(16px)',
              animation: 'fadeInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {/* Status Pill */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 16px',
                borderRadius: '999px',
                background: 'rgba(255, 255, 255, 0.1)',
                border: `1px solid ${phase20Config.paths[selectedPath].themeColor.border}`,
                color: phase20Config.paths[selectedPath].themeColor.primary,
                fontSize: '11px',
                fontWeight: 800,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                marginBottom: '24px',
                fontFamily: "'Space Grotesk', monospace",
              }}
            >
              <CheckCircle2 size={13} color={phase20Config.paths[selectedPath].themeColor.primary} />
              <span>YOUR CHOICE HAS BEEN SAVED</span>
            </div>

            {/* Path Title */}
            <h1
              style={{
                fontFamily: "'Cinzel', serif",
                fontSize: 'clamp(28px, 6vw, 44px)',
                fontWeight: 800,
                color: '#FFFBEB',
                margin: '0 0 16px 0',
                textShadow: '0 0 35px rgba(251, 191, 36, 0.35)',
              }}
            >
              {phase20Config.paths[selectedPath].title}
            </h1>

            {/* Confirmation Message */}
            <p
              style={{
                fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                fontSize: 'clamp(20px, 4.5vw, 28px)',
                lineHeight: 1.5,
                color: '#FDE68A',
                margin: '0 0 36px 0',
                fontStyle: 'italic',
              }}
            >
              “{phase20Config.paths[selectedPath].confirmationMessage}”
            </p>

            {/* Action Buttons */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '14px',
                justifyContent: 'center',
              }}
            >
              <button
                onClick={() => setStage('FINAL_DECISION')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '14px 24px',
                  borderRadius: '999px',
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid rgba(148, 163, 184, 0.3)',
                  color: '#CBD5E1',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: "'Space Grotesk', sans-serif",
                  transition: 'all 0.2s ease',
                }}
              >
                <RotateCcw size={14} />
                <span>{phase20Config.decisionArea.changeButtonText}</span>
              </button>

              <button
                onClick={handleExitToLotus}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '14px 28px',
                  borderRadius: '999px',
                  background: `linear-gradient(135deg, ${phase20Config.paths[selectedPath].themeColor.primary}, ${phase20Config.paths[selectedPath].themeColor.secondary})`,
                  color: '#0F172A',
                  fontSize: '12px',
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                  cursor: 'pointer',
                  border: 'none',
                  fontFamily: "'Space Grotesk', sans-serif",
                  boxShadow: `0 0 25px ${phase20Config.paths[selectedPath].themeColor.glow}`,
                  transition: 'all 0.2s ease',
                }}
              >
                <span>RETURN TO LOTUS HUB</span>
                <ArrowRight size={14} />
              </button>

              {onProceedToPhase21 && (
                <button
                  onClick={handleProceedToPhase21}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '14px 30px',
                    borderRadius: '999px',
                    background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
                    color: '#0F172A',
                    fontSize: '12px',
                    fontWeight: 800,
                    letterSpacing: '0.08em',
                    cursor: 'pointer',
                    border: 'none',
                    fontFamily: "'Space Grotesk', sans-serif",
                    boxShadow: '0 0 30px rgba(245, 158, 11, 0.45)',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <span>CONTINUE TO FINAL CHAPTER</span>
                  <ArrowRight size={14} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
