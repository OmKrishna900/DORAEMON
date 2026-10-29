import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowLeft,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  ArrowRight,
  ChevronRight,
  FastForward,
} from 'lucide-react';
import { phase17Config } from '../config/phase17.config';
import { soundManager } from '../utils/soundManager';
import { celestialAudio } from '../utils/audio';
import { SilenceAtmosphere } from './SilenceAtmosphere';

interface NicknamesPostcardLetterScreenProps {
  onProceedToPhase18?: () => void;
  onBackToPhase16: () => void;
  onBackToLotus: () => void;
}

// Flatten letter into full plain text string with paragraph separation for character-by-character typing
const FULL_LETTER_SECTIONS = {
  reflectionText: phase17Config.letter.openingReflection.join('\n\n'),
  greetingText: phase17Config.letter.greeting,
  paragraphsText: phase17Config.letter.paragraphs,
  closingText: `${phase17Config.letter.signOff}\n${phase17Config.letter.signature}`,
};

// Calculate total characters for entire letter outside component
const TOTAL_LETTER_CHARS =
  FULL_LETTER_SECTIONS.reflectionText.length +
  FULL_LETTER_SECTIONS.greetingText.length +
  FULL_LETTER_SECTIONS.paragraphsText.reduce((acc, p) => acc + p.length, 0) +
  FULL_LETTER_SECTIONS.closingText.length +
  50; // accounting for section breaks

export const NicknamesPostcardLetterScreen: React.FC<NicknamesPostcardLetterScreenProps> = ({
  onProceedToPhase18,
  onBackToPhase16,
  onBackToLotus,
}) => {
  // Experience Mode: 'NICKNAMES' | 'POSTCARD' | 'LETTER'
  const [mode, setMode] = useState<'NICKNAMES' | 'POSTCARD' | 'LETTER'>('NICKNAMES');

  // Part 1: Nicknames state
  const [nicknameIndex, setNicknameIndex] = useState<number>(0);
  const [nicknameOpacity, setNicknameOpacity] = useState<number>(1);

  // Part 2: Postcard opening state
  const [isOpeningPostcard, setIsOpeningPostcard] = useState<boolean>(false);

  // Part 3: Letter typewriter state
  const [typedCharsCount, setTypedCharsCount] = useState<number>(0);
  const [isTypingComplete, setIsTypingComplete] = useState<boolean>(false);
  const [isAudioMuted, setIsAudioMuted] = useState<boolean>(false);

  const letterContainerRef = useRef<HTMLDivElement>(null);
  const typewriterTimerRef = useRef<number | null>(null);

  // Ensure audio is stopped on initial entry (Nicknames mode) and cleaned up on unmount
  useEffect(() => {
    soundManager.pausePhaseAudio('PHASE_17', true);

    return () => {
      soundManager.pausePhaseAudio('PHASE_17', true);
      if (typewriterTimerRef.current) {
        window.clearTimeout(typewriterTimerRef.current);
      }
    };
  }, []);

  // =========================================================================
  // PART 1: NICKNAMES SEQUENCER
  // =========================================================================
  const nextNickname = useCallback(() => {
    setNicknameOpacity(0);
    setTimeout(() => {
      setNicknameIndex((prev) => {
        if (prev < phase17Config.nicknames.length - 1) {
          return prev + 1;
        } else {
          // Finished nicknames -> transition to Postcard
          setMode('POSTCARD');
          return prev;
        }
      });
      setNicknameOpacity(1);
    }, 280);
  }, []);

  useEffect(() => {
    if (mode !== 'NICKNAMES') return;

    const timer = setTimeout(() => {
      nextNickname();
    }, phase17Config.nicknameDisplayDurationMs);

    return () => clearTimeout(timer);
  }, [mode, nicknameIndex, nextNickname]);

  // =========================================================================
  // PART 2: POSTCARD OPENING INTERACTION
  // =========================================================================
  const handleOpenPostcard = () => {
    if (isOpeningPostcard) return;
    setIsOpeningPostcard(true);
    celestialAudio.playChime(660);

    // Synchronously start Phase 17 background audio in user touch gesture
    soundManager.playPhaseAudio('PHASE_17', true).catch(() => {});

    setTimeout(() => {
      setMode('LETTER');
      setIsOpeningPostcard(false);
    }, 850);
  };

  // =========================================================================
  // PART 3: REAL-TIME TYPEWRITER ENGINE
  // =========================================================================
  useEffect(() => {
    if (mode !== 'LETTER' || isTypingComplete) return;

    let currentIndex = typedCharsCount;
    const targetLength = TOTAL_LETTER_CHARS;

    const typeNextChar = () => {
      if (currentIndex >= targetLength) {
        setIsTypingComplete(true);
        return;
      }

      currentIndex += 2; // Smooth 2-char stride for natural typewriter cadence
      setTypedCharsCount(currentIndex);

      // Auto-scroll paper downward smoothly as typing proceeds
      if (letterContainerRef.current) {
        const container = letterContainerRef.current;
        container.scrollTo({
          top: container.scrollHeight,
          behavior: 'smooth',
        });
      }

      // Variable pacing: punctuation gets longer pause
      const delay = phase17Config.typewriter.baseCharDelayMs;
      typewriterTimerRef.current = window.setTimeout(typeNextChar, delay);
    };

    typewriterTimerRef.current = window.setTimeout(typeNextChar, 300);

    return () => {
      if (typewriterTimerRef.current) {
        window.clearTimeout(typewriterTimerRef.current);
      }
    };
  }, [mode, isTypingComplete, typedCharsCount]);

  // Instantly reveal the full letter
  const handleSkipTyping = () => {
    if (typewriterTimerRef.current) {
      window.clearTimeout(typewriterTimerRef.current);
    }
    setTypedCharsCount(TOTAL_LETTER_CHARS);
    setIsTypingComplete(true);
  };

  // Toggle background soundtrack
  const handleToggleAudio = () => {
    const audio = soundManager.getAudio('PHASE_17');
    if (!audio) return;

    if (isAudioMuted) {
      audio.volume = 0.65;
      setIsAudioMuted(false);
    } else {
      audio.volume = 0;
      setIsAudioMuted(true);
    }
  };

  // Exit handlers
  const handleExitToPhase16 = () => {
    soundManager.pausePhaseAudio('PHASE_17', true);
    onBackToPhase16();
  };

  const handleExitToLotus = () => {
    soundManager.pausePhaseAudio('PHASE_17', true);
    onBackToLotus();
  };

  const handleExitToPhase18 = () => {
    soundManager.pausePhaseAudio('PHASE_17', true);
    onProceedToPhase18?.();
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: '100%',
        backgroundColor: '#03050C',
        color: '#F8FAFC',
        fontFamily: "'Space Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        overflowX: 'hidden',
        overflowY: mode === 'LETTER' ? 'auto' : 'hidden',
        WebkitOverflowScrolling: 'touch',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <SilenceAtmosphere />

      {/* Atmospheric Radial Crystal Background Glow */}
      <div
        style={{
          position: 'fixed',
          top: '10%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'clamp(320px, 60vw, 800px)',
          height: 'clamp(320px, 60vw, 800px)',
          borderRadius: '50%',
          background:
            mode === 'LETTER'
              ? 'radial-gradient(circle, rgba(217, 119, 6, 0.08) 0%, rgba(30, 20, 25, 0.25) 55%, transparent 80%)'
              : 'radial-gradient(circle, rgba(56, 189, 248, 0.09) 0%, rgba(129, 140, 248, 0.06) 50%, transparent 80%)',
          pointerEvents: 'none',
          zIndex: 1,
          transition: 'background 1s ease',
        }}
      />

      {/* ========================================================= */}
      {/* PERSISTENT HEADER BAR */}
      {/* ========================================================= */}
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
          background: 'rgba(3, 5, 12, 0.92)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderBottom: '1px solid rgba(148, 163, 184, 0.12)',
          boxSizing: 'border-box',
        }}
      >
        {/* Left: Back Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={handleExitToPhase16}
            style={{
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(186, 230, 253, 0.22)',
              color: '#BAE6FD',
              borderRadius: '8px',
              padding: '7px 12px',
              fontSize: '11px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s ease',
              fontFamily: "'Space Grotesk', sans-serif",
            }}
            title="Return to Phase 16"
          >
            <ArrowLeft size={13} />
            <span>PHASE 16</span>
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
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontFamily: "'Space Grotesk', sans-serif",
            }}
            title="Return to Lotus"
          >
            <RotateCcw size={12} />
            <span className="hidden sm:inline">HOME</span>
          </button>
        </div>

        {/* Center: Phase Title */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '0.12em',
            color: mode === 'LETTER' ? '#FBBF24' : '#38BDF8',
            textTransform: 'uppercase',
            fontFamily: "'Space Grotesk', monospace",
          }}
        >
          <Sparkles size={11} color={mode === 'LETTER' ? '#FBBF24' : '#38BDF8'} />
          <span>
            {mode === 'NICKNAMES'
              ? 'PHASE 17 // THE NICKNAMES'
              : mode === 'POSTCARD'
              ? 'PHASE 17 // THE POSTCARD'
              : 'PHASE 17 // THE LETTER'}
          </span>
        </div>

        {/* Right: Audio Toggle (visible only in Letter mode) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {mode === 'LETTER' && (
            <button
              onClick={handleToggleAudio}
              style={{
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(245, 158, 11, 0.25)',
                color: isAudioMuted ? '#64748B' : '#FBBF24',
                borderRadius: '8px',
                padding: '7px 10px',
                fontSize: '11px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontFamily: "'Space Grotesk', sans-serif",
              }}
              title={isAudioMuted ? 'Unmute letter song' : 'Mute letter song'}
            >
              {isAudioMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
            </button>
          )}

          {mode === 'NICKNAMES' && (
            <button
              onClick={nextNickname}
              style={{
                background: 'transparent',
                border: '1px solid rgba(148, 163, 184, 0.2)',
                color: '#94A3B8',
                borderRadius: '8px',
                padding: '7px 10px',
                fontSize: '11px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontFamily: "'Space Grotesk', sans-serif",
              }}
              title="Next nickname"
            >
              <span>SKIP</span>
              <ChevronRight size={13} />
            </button>
          )}
        </div>
      </header>

      {/* ========================================================= */}
      {/* PART 1: THE NICKNAMES SEQUENCE (SCREEN A) */}
      {/* ========================================================= */}
      {mode === 'NICKNAMES' && (
        <div
          onClick={nextNickname}
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'max(90px, 14vh) 24px 60px 24px',
            textAlign: 'center',
            position: 'relative',
            zIndex: 10,
            cursor: 'pointer',
            userSelect: 'none',
          }}
        >
          {/* Subtle Stage Badge */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 16px',
              borderRadius: '999px',
              background: 'rgba(56, 189, 248, 0.08)',
              border: '1px solid rgba(56, 189, 248, 0.35)',
              color: '#38BDF8',
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              marginBottom: '18px',
              fontFamily: "'Space Grotesk', monospace",
            }}
          >
            <span>
              {String(nicknameIndex + 1).padStart(2, '0')} /{' '}
              {String(phase17Config.nicknames.length).padStart(2, '0')}
            </span>
          </div>

          {/* Playful Royal Portrait Cutout */}
          <div
            style={{
              position: 'relative',
              width: '104px',
              height: '104px',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: '-6px',
                borderRadius: '50%',
                background:
                  'radial-gradient(circle, rgba(251, 191, 36, 0.35) 0%, rgba(56, 189, 248, 0.2) 60%, transparent 80%)',
                filter: 'blur(8px)',
              }}
            />
            <div
              style={{
                width: '94px',
                height: '94px',
                borderRadius: '50%',
                border: '2px solid rgba(251, 191, 36, 0.65)',
                boxShadow: '0 0 24px rgba(251, 191, 36, 0.35), inset 0 0 16px rgba(0,0,0,0.5)',
                overflow: 'hidden',
                background: 'rgba(15, 23, 42, 0.7)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backdropFilter: 'blur(8px)',
                position: 'relative',
                zIndex: 2,
              }}
            >
              <img
                src="/images/phase17-avatar.png"
                alt="Her Highness"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center 15%',
                }}
              />
            </div>
            <div
              style={{
                position: 'absolute',
                bottom: '-2px',
                right: '4px',
                background: 'linear-gradient(135deg, #B45309, #D97706)',
                color: '#FEF3C7',
                borderRadius: '999px',
                padding: '2px 8px',
                fontSize: '9px',
                fontWeight: 800,
                letterSpacing: '0.08em',
                fontFamily: "'Space Grotesk', monospace",
                border: '1px solid #FDE68A',
                zIndex: 3,
                boxShadow: '0 2px 8px rgba(0,0,0,0.6)',
              }}
            >
              👑 QUEEN
            </div>
          </div>

          <h3
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: '12px',
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: '#94A3B8',
              margin: '0 0 20px 0',
            }}
          >
            THE NAMES I CALL YOU
          </h3>

          {/* Active Nickname Display */}
          <div
            style={{
              minHeight: '120px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: nicknameOpacity,
              transition: 'opacity 0.28s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <h1
              style={{
                fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                fontSize: 'clamp(36px, 9vw, 68px)',
                fontWeight: 700,
                letterSpacing: '0.02em',
                lineHeight: 1.15,
                color: '#F8FAFC',
                margin: 0,
                textShadow:
                  '0 0 40px rgba(56, 189, 248, 0.4), 0 2px 20px rgba(0, 0, 0, 0.8)',
                textTransform: 'lowercase',
              }}
            >
              {phase17Config.nicknames[nicknameIndex]}
            </h1>
          </div>

          {/* Tap anywhere hint */}
          <p
            style={{
              marginTop: '40px',
              fontSize: '12px',
              color: '#64748B',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              fontFamily: "'Space Grotesk', monospace",
            }}
          >
            Tap anywhere to advance
          </p>
        </div>
      )}

      {/* ========================================================= */}
      {/* PART 2: THE SEALED POSTCARD (SCREENS B & C) */}
      {/* ========================================================= */}
      {mode === 'POSTCARD' && (
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'max(90px, 12vh) 20px 40px 20px',
            textAlign: 'center',
            position: 'relative',
            zIndex: 10,
            animation: 'fadeInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {/* ======================================================= */}
          {/* THE PHYSICAL VINTAGE POSTCARD OBJECT */}
          {/* ======================================================= */}
          <div
            onClick={handleOpenPostcard}
            style={{
              width: 'min(92vw, 540px)',
              borderRadius: '16px',
              background: '#FDFBF7',
              color: '#1E293B',
              boxShadow: isOpeningPostcard
                ? '0 0 60px rgba(217, 119, 6, 0.6), 0 30px 80px rgba(0,0,0,0.95)'
                : '0 25px 60px rgba(0, 0, 0, 0.85), 0 2px 10px rgba(255, 255, 255, 0.15)',
              border: '1px solid rgba(203, 213, 225, 0.6)',
              padding: 'clamp(28px, 6vw, 44px)',
              boxSizing: 'border-box',
              cursor: 'pointer',
              position: 'relative',
              overflow: 'hidden',
              transform: isOpeningPostcard ? 'scale(1.03) rotate(-1deg)' : 'scale(1)',
              transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
              textAlign: 'left',
            }}
          >
            {/* Fine double border simulating classic airmail / postal paper */}
            <div
              style={{
                position: 'absolute',
                inset: '10px',
                border: '1px dashed rgba(180, 83, 9, 0.35)',
                borderRadius: '10px',
                pointerEvents: 'none',
              }}
            />

            {/* Top Postcard Meta Row (Stamp & Airmail header) */}
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                marginBottom: '20px',
              }}
            >
              <div>
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 800,
                    letterSpacing: '0.14em',
                    color: '#B45309',
                    textTransform: 'uppercase',
                    fontFamily: "'Space Grotesk', monospace",
                    display: 'block',
                    marginBottom: '4px',
                  }}
                >
                  {phase17Config.postcard.heading}
                </span>

                <div
                  style={{
                    fontFamily: "'Caveat', cursive",
                    fontSize: 'clamp(18px, 3.5vw, 22px)',
                    color: '#0F172A',
                    lineHeight: 1.3,
                  }}
                >
                  <div>{phase17Config.postcard.sender}</div>
                  <div>{phase17Config.postcard.recipient}</div>
                </div>
              </div>

              {/* Decorative Postage Stamp with commemorative portrait */}
              <div
                style={{
                  width: '62px',
                  height: '76px',
                  border: '2px dashed #B45309',
                  borderRadius: '4px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '4px 3px',
                  background: '#FFFBEB',
                  boxShadow: '0 4px 10px rgba(180, 83, 9, 0.15)',
                  boxSizing: 'border-box',
                  overflow: 'hidden',
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    width: '100%',
                    height: '50px',
                    borderRadius: '2px',
                    overflow: 'hidden',
                    border: '1px solid rgba(180, 83, 9, 0.3)',
                    background: '#FEF3C7',
                  }}
                >
                  <img
                    src="/images/phase17-avatar.png"
                    alt="Royal Stamp"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'center 15%',
                    }}
                  />
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    width: '100%',
                    padding: '0 2px',
                    fontSize: '7px',
                    fontWeight: 800,
                    color: '#B45309',
                    letterSpacing: '0.06em',
                    fontFamily: "'Space Grotesk', monospace",
                  }}
                >
                  <span>LOTUS</span>
                  <span>2026</span>
                </div>
              </div>
            </div>

            {/* Divider Line */}
            <div
              style={{
                height: '1px',
                background: 'rgba(180, 83, 9, 0.2)',
                margin: '16px 0 24px 0',
              }}
            />

            {/* Postcard Invitation Headline */}
            <h2
              style={{
                fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                fontSize: 'clamp(24px, 5.5vw, 34px)',
                fontWeight: 700,
                color: '#0F172A',
                lineHeight: 1.25,
                margin: '0 0 10px 0',
              }}
            >
              {phase17Config.postcard.invitation}
            </h2>

            {/* Supporting line */}
            <p
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: 'clamp(13px, 2.5vw, 15px)',
                color: '#475569',
                margin: '0 0 32px 0',
                lineHeight: 1.6,
              }}
            >
              {phase17Config.postcard.supporting}
            </p>

            {/* Wax Seal Action Prompt */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingTop: '16px',
                borderTop: '1px solid rgba(180, 83, 9, 0.15)',
              }}
            >
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  color: '#B45309',
                  fontFamily: "'Space Grotesk', sans-serif",
                }}
              >
                {phase17Config.postcard.prompt}
              </span>

              {/* Glowing Wax Seal Emblem */}
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '50%',
                  background:
                    'radial-gradient(circle at 35% 35%, #DC2626 0%, #991B1B 70%, #7F1D1D 100%)',
                  boxShadow: '0 4px 14px rgba(185, 28, 28, 0.5), inset 0 2px 4px rgba(255,255,255,0.4)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FEF2F2',
                  border: '1px solid #7F1D1D',
                }}
              >
                <Sparkles size={16} color="#FEE2E2" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* PART 3: THE LETTER SCREEN WITH TYPEWRITER (SCREENS D, E, F) */}
      {/* ========================================================= */}
      {mode === 'LETTER' && (
        <div
          ref={letterContainerRef}
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: 'max(90px, 12vh) 16px 80px 16px',
            position: 'relative',
            zIndex: 10,
            boxSizing: 'border-box',
          }}
        >
          {/* Top Skip / Full Letter Control Bar */}
          <div
            style={{
              width: '100%',
              maxWidth: '680px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px',
              padding: '0 8px',
            }}
          >
            <div
              style={{
                fontSize: '11px',
                color: '#FBBF24',
                fontFamily: "'Space Grotesk', monospace",
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
            >
              <Sparkles size={11} color="#FBBF24" />
              <span>{isTypingComplete ? 'Letter Completed' : 'Writing in real-time...'}</span>
            </div>

            {!isTypingComplete && (
              <button
                onClick={handleSkipTyping}
                style={{
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(245, 158, 11, 0.3)',
                  color: '#FDE68A',
                  borderRadius: '6px',
                  padding: '5px 12px',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  fontFamily: "'Space Grotesk', sans-serif",
                }}
                title="Show entire letter text immediately"
              >
                <FastForward size={12} />
                <span>Read Full Letter</span>
              </button>
            )}
          </div>

          {/* ======================================================= */}
          {/* THE REAL WARM IVORY WRITING PAPER */}
          {/* ======================================================= */}
          <article
            style={{
              width: '100%',
              maxWidth: '680px',
              background: '#FAF7EE',
              color: '#1E293B',
              borderRadius: '16px',
              boxShadow: '0 25px 70px rgba(0, 0, 0, 0.9), 0 2px 10px rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(217, 119, 6, 0.25)',
              padding: 'clamp(28px, 6vw, 56px)',
              boxSizing: 'border-box',
              position: 'relative',
              textAlign: 'left',
              lineHeight: 1.8,
            }}
          >
            {/* Fine classic notebook margin line on left */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: 'clamp(20px, 4vw, 36px)',
                width: '1px',
                background: 'rgba(239, 68, 68, 0.2)',
                pointerEvents: 'none',
              }}
            />

            {/* Opening Reflection Card */}
            <div
              style={{
                padding: '20px 24px',
                background: 'rgba(245, 158, 11, 0.08)',
                borderLeft: '3px solid #D97706',
                borderRadius: '8px',
                marginBottom: '36px',
                fontFamily: "'Cormorant Garamond', Georgia, serif",
                fontSize: 'clamp(15px, 2.5vw, 17px)',
                fontStyle: 'italic',
                color: '#451A03',
                lineHeight: 1.7,
              }}
            >
              {phase17Config.letter.openingReflection.map((p, idx) => (
                <p key={idx} style={{ margin: idx === 0 ? '0 0 10px 0' : 0 }}>
                  {p}
                </p>
              ))}
            </div>

            {/* Greeting */}
            <h2
              style={{
                fontFamily: "'Caveat', cursive",
                fontSize: 'clamp(28px, 5vw, 38px)',
                color: '#0F172A',
                fontWeight: 700,
                margin: '0 0 24px 0',
                lineHeight: 1.2,
              }}
            >
              {phase17Config.letter.greeting}
            </h2>

            {/* Main Letter Paragraphs */}
            <div
              style={{
                fontFamily: "'Cormorant Garamond', Georgia, serif",
                fontSize: 'clamp(17px, 2.6vw, 20px)',
                color: '#1E293B',
                lineHeight: 1.85,
              }}
            >
              {phase17Config.letter.paragraphs.map((p, idx) => {
                const isKeyTakeaway = idx === phase17Config.letter.highlightParagraphIndex;

                return (
                  <p
                    key={idx}
                    style={{
                      margin: '0 0 22px 0',
                      fontWeight: isKeyTakeaway ? 700 : 400,
                      color: isKeyTakeaway ? '#0F172A' : '#1E293B',
                      background: isKeyTakeaway ? 'rgba(245, 158, 11, 0.1)' : 'transparent',
                      padding: isKeyTakeaway ? '12px 18px' : '0',
                      borderRadius: isKeyTakeaway ? '8px' : '0',
                      borderLeft: isKeyTakeaway ? '3px solid #F59E0B' : 'none',
                    }}
                  >
                    {p}
                  </p>
                );
              })}
            </div>

            {/* Sign-off & Signature */}
            <div
              style={{
                marginTop: '40px',
                paddingTop: '20px',
                borderTop: '1px solid rgba(217, 119, 6, 0.2)',
              }}
            >
              <div
                style={{
                  fontFamily: "'Caveat', cursive",
                  fontSize: 'clamp(20px, 3.5vw, 26px)',
                  color: '#475569',
                  lineHeight: 1.2,
                }}
              >
                {phase17Config.letter.signOff}
              </div>

              <div
                style={{
                  fontFamily: "'Caveat', cursive",
                  fontSize: 'clamp(32px, 6vw, 44px)',
                  fontWeight: 700,
                  color: '#0F172A',
                  lineHeight: 1.2,
                  marginTop: '4px',
                }}
              >
                {phase17Config.letter.signature}
              </div>
            </div>

            {/* Blinking Typewriter Cursor */}
            {!isTypingComplete && (
              <span
                style={{
                  display: 'inline-block',
                  width: '2px',
                  height: '1.2em',
                  background: '#D97706',
                  marginLeft: '4px',
                  verticalAlign: 'text-bottom',
                  animation: 'pulse 0.8s infinite',
                }}
              />
            )}
          </article>

          {/* ======================================================= */}
          {/* FINAL BOTTOM NAVIGATION ACTIONS */}
          {/* ======================================================= */}
          <div
            style={{
              marginTop: '36px',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '14px',
              maxWidth: '680px',
              width: '100%',
            }}
          >
            {onProceedToPhase18 && (
              <button
                onClick={handleExitToPhase18}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '14px 28px',
                  borderRadius: '12px',
                  background:
                    'linear-gradient(135deg, rgba(245, 158, 11, 0.35) 0%, rgba(245, 158, 11, 0.12) 100%)',
                  border: '1px solid rgba(245, 158, 11, 0.65)',
                  color: '#FEF3C7',
                  fontSize: '13px',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 8px 24px rgba(245, 158, 11, 0.25)',
                  fontFamily: "'Space Grotesk', sans-serif",
                }}
              >
                <span>Continue to next part</span>
                <ArrowRight size={15} />
              </button>
            )}

            <button
              onClick={() => {
                setMode('NICKNAMES');
                setNicknameIndex(0);
                soundManager.pausePhaseAudio('PHASE_17', true);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '14px 20px',
                borderRadius: '12px',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(148, 163, 184, 0.25)',
                color: '#CBD5E1',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                fontFamily: "'Space Grotesk', sans-serif",
              }}
            >
              <RotateCcw size={13} />
              <span>Revisit from Beginning ↺</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
