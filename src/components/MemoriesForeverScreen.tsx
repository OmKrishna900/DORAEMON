import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  Music,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut,
  Grid,
  CheckCircle2,
  Heart,
} from 'lucide-react';
import { MemoriesAtmosphere } from './MemoriesAtmosphere';
import { MEMORIES_DATA, type MemoryItem } from '../data/memoriesData';
import { soundManager } from '../utils/soundManager';

interface MemoriesForeverScreenProps {
  onProceedToPhase11: () => void;
  onBackToPhase9: () => void;
  onBackToLotus: () => void;
}

type ScreenMode =
  | 'OPENING_INTRO' // Sequential 5 lines -> Title reveal -> Button
  | 'MEMORIES_VIEW' // The 20 memory chapters
  | 'CLOSING_OUTRO'; // Final sequential 6 lines -> Next Chapter button

export const MemoriesForeverScreen: React.FC<MemoriesForeverScreenProps> = ({
  onProceedToPhase11,
  onBackToPhase9,
  onBackToLotus,
}) => {
  const [mode, setMode] = useState<ScreenMode>('OPENING_INTRO');

  // Opening Intro Sequence state (Lines 1 to 5, then Title Card)
  const [introStep, setIntroStep] = useState<number>(1);
  const [isIntroTitleReady, setIsIntroTitleReady] = useState<boolean>(false);
  const [introFading, setIntroFading] = useState<boolean>(false);

  // Active Memory Index (0 to MEMORIES_DATA.length - 1)
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [memoryFading, setMemoryFading] = useState<boolean>(false);

  // Closing Outro Sequence state (Lines 1 to 6, then Final Card)
  const [outroStep, setOutroStep] = useState<number>(1);
  const [isOutroFinalReady, setIsOutroFinalReady] = useState<boolean>(false);
  const [outroFading, setOutroFading] = useState<boolean>(false);

  // Full-screen viewer modal state
  const [isViewerOpen, setIsViewerOpen] = useState<boolean>(false);
  const [zoomLevel, setZoomLevel] = useState<number>(1);

  // Grid / Archive Index drawer
  const [isGridOpen, setIsGridOpen] = useState<boolean>(false);

  // Audio state
  const [isMusicPlaying, setIsMusicPlaying] = useState<boolean>(false);
  const [isMusicMuted, setIsMusicMuted] = useState<boolean>(false);
  const [isMusicAutoplayBlocked, setIsMusicAutoplayBlocked] = useState<boolean>(false);

  // Navigation guard
  const [isNavigating, setIsNavigating] = useState<boolean>(false);

  const timersRef = useRef<number[]>([]);

  const registerTimeout = useCallback((fn: () => void, ms: number) => {
    const t = window.setTimeout(fn, ms);
    timersRef.current.push(t);
    return t;
  }, []);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  // 1. Audio lifecycle for Phase 10
  useEffect(() => {
    const audio = soundManager.getAudio('PHASE_10');

    const handlePlay = () => {
      setIsMusicPlaying(true);
      setIsMusicAutoplayBlocked(false);
    };

    const handlePause = () => {
      setIsMusicPlaying(false);
    };

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);

    // Immediately trigger playback on entrance
    soundManager
      .playPhaseAudio('PHASE_10', false)
      .then(() => {
        setIsMusicPlaying(!audio.paused);
        setIsMusicAutoplayBlocked(false);
      })
      .catch(() => {
        setIsMusicPlaying(false);
        setIsMusicAutoplayBlocked(true);
      });

    return () => {
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      soundManager.pausePhaseAudio('PHASE_10', true);
    };
  }, []);

  const toggleMusicMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const audio = soundManager.getAudio('PHASE_10');
    if (isMusicMuted) {
      audio.volume = 0.55;
      setIsMusicMuted(false);
    } else {
      audio.volume = 0;
      setIsMusicMuted(true);
    }
  };

  const handleEnableMusic = (e: React.MouseEvent) => {
    e.stopPropagation();
    soundManager
      .playPhaseAudio('PHASE_10', false)
      .then(() => {
        setIsMusicPlaying(true);
        setIsMusicAutoplayBlocked(false);
      })
      .catch(() => {
        setIsMusicAutoplayBlocked(true);
      });
  };

  // 2. Opening Intro Step Progression
  useEffect(() => {
    if (mode !== 'OPENING_INTRO') return;

    if (introStep <= 5) {
      const stepDuration = 3200;
      const t = registerTimeout(() => {
        setIntroFading(true);
        registerTimeout(() => {
          setIntroFading(false);
          if (introStep < 5) {
            setIntroStep((prev) => prev + 1);
          } else {
            // Reached after line 5 -> Reveal main title card
            setIsIntroTitleReady(true);
          }
        }, 400);
      }, stepDuration);

      return () => {
        window.clearTimeout(t);
      };
    }
  }, [mode, introStep, registerTimeout]);

  // Fast skip opening for user convenience
  const handleSkipOpening = () => {
    clearAllTimers();
    setIntroFading(false);
    setIsIntroTitleReady(true);
  };

  const handleStartArchive = () => {
    clearAllTimers();
    setMemoryFading(true);
    registerTimeout(() => {
      setMode('MEMORIES_VIEW');
      setCurrentIndex(0);
      setMemoryFading(false);
    }, 400);
  };

  // 3. Memory Navigation
  const handleNextMemory = () => {
    if (currentIndex < MEMORIES_DATA.length - 1) {
      setMemoryFading(true);
      registerTimeout(() => {
        setCurrentIndex((prev) => prev + 1);
        setMemoryFading(false);
      }, 300);
    } else {
      // Reached the end of memories -> Transition to Closing Outro
      setMemoryFading(true);
      registerTimeout(() => {
        setMode('CLOSING_OUTRO');
        setOutroStep(1);
        setIsOutroFinalReady(false);
        setMemoryFading(false);
      }, 450);
    }
  };

  const handlePrevMemory = () => {
    if (currentIndex > 0) {
      setMemoryFading(true);
      registerTimeout(() => {
        setCurrentIndex((prev) => prev - 1);
        setMemoryFading(false);
      }, 300);
    }
  };

  const handleSelectMemoryFromGrid = (idx: number) => {
    setIsGridOpen(false);
    setMemoryFading(true);
    registerTimeout(() => {
      setMode('MEMORIES_VIEW');
      setCurrentIndex(idx);
      setMemoryFading(false);
    }, 300);
  };

  // 4. Closing Outro Step Progression
  useEffect(() => {
    if (mode !== 'CLOSING_OUTRO') return;

    if (outroStep <= 6) {
      const stepDuration = 3000;
      const t = registerTimeout(() => {
        setOutroFading(true);
        registerTimeout(() => {
          setOutroFading(false);
          if (outroStep < 6) {
            setOutroStep((prev) => prev + 1);
          } else {
            setIsOutroFinalReady(true);
          }
        }, 400);
      }, stepDuration);

      return () => {
        window.clearTimeout(t);
      };
    }
  }, [mode, outroStep, registerTimeout]);

  // 5. Safe Exit Handlers ensuring audio stops and resets immediately
  const handleProceedToNextChapter = () => {
    if (isNavigating) return;
    setIsNavigating(true);
    clearAllTimers();
    soundManager.pausePhaseAudio('PHASE_10', true);
    onProceedToPhase11();
  };

  const handleBackToPhase9Safely = () => {
    clearAllTimers();
    soundManager.pausePhaseAudio('PHASE_10', true);
    onBackToPhase9();
  };

  const handleBackToLotusSafely = () => {
    clearAllTimers();
    soundManager.pausePhaseAudio('PHASE_10', true);
    onBackToLotus();
  };

  const handleRestartArchive = () => {
    clearAllTimers();
    setMemoryFading(true);
    registerTimeout(() => {
      setMode('MEMORIES_VIEW');
      setCurrentIndex(0);
      setMemoryFading(false);
    }, 350);
  };

  const currentMemory: MemoryItem = MEMORIES_DATA[currentIndex] || MEMORIES_DATA[0];

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: '100%',
        backgroundColor: '#020204',
        color: '#FFFFFF',
        fontFamily: "'Space Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        overflowX: 'hidden',
        overflowY: isViewerOpen ? 'hidden' : 'auto',
        WebkitOverflowScrolling: 'touch',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
      }}
    >
      <MemoriesAtmosphere />

      {/* Sticky Header Navigation Bar */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: 'max(10px, env(safe-area-inset-top, 10px)) 16px 10px 16px',
          background: 'rgba(2, 2, 4, 0.88)',
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid rgba(245, 186, 66, 0.12)',
          boxSizing: 'border-box',
          width: '100%',
        }}
      >
        {/* Back Button */}
        <button
          onClick={handleBackToPhase9Safely}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'transparent',
            border: '1px solid rgba(255, 255, 255, 0.14)',
            borderRadius: '6px',
            color: 'rgba(255, 255, 255, 0.8)',
            fontSize: '11px',
            fontWeight: 600,
            letterSpacing: '1px',
            padding: '6px 12px',
            cursor: 'pointer',
            gap: '5px',
            transition: 'all 0.2s ease',
          }}
          title="Return to Phase 9"
        >
          <ArrowLeft size={13} />
          <span>PHASE 9</span>
        </button>

        {/* Center Pill */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 12px',
            borderRadius: '999px',
            background: 'rgba(139, 92, 246, 0.12)',
            border: '1px solid rgba(139, 92, 246, 0.35)',
          }}
        >
          <Sparkles size={11} color="#A78BFA" />
          <span
            style={{
              fontSize: '10px',
              fontWeight: 700,
              letterSpacing: '1.5px',
              color: '#A78BFA',
              textTransform: 'uppercase',
            }}
          >
            {mode === 'MEMORIES_VIEW'
              ? `MEMORY ${String(currentIndex + 1).padStart(2, '0')} / ${MEMORIES_DATA.length}`
              : 'THE MEMORIES ARCHIVE // 10'}
          </span>
        </div>

        {/* Header Controls: Audio BGM + Grid Drawer + Reset */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Phase 10 Background Music Control */}
          {isMusicAutoplayBlocked ? (
            <button
              onClick={handleEnableMusic}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, rgba(245, 186, 66, 0.25), rgba(255, 215, 0, 0.15))',
                border: '1px solid rgba(245, 186, 66, 0.6)',
                borderRadius: '6px',
                color: '#FFD700',
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.8px',
                padding: '6px 10px',
                cursor: 'pointer',
                gap: '5px',
                boxShadow: '0 0 12px rgba(245, 186, 66, 0.35)',
              }}
              title="Tap to enable background music"
            >
              <Music size={12} />
              <span>MUSIC ♫</span>
            </button>
          ) : (
            <button
              onClick={toggleMusicMute}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: isMusicMuted ? 'rgba(255, 255, 255, 0.06)' : 'rgba(245, 186, 66, 0.12)',
                border: `1px solid ${isMusicMuted ? 'rgba(255, 255, 255, 0.15)' : 'rgba(245, 186, 66, 0.35)'}`,
                borderRadius: '6px',
                color: isMusicMuted ? 'rgba(255, 255, 255, 0.6)' : '#F5BA42',
                fontSize: '11px',
                fontWeight: 600,
                letterSpacing: '0.6px',
                padding: '6px 9px',
                cursor: 'pointer',
                gap: '4px',
              }}
              title={isMusicMuted ? 'Unmute Background Music' : 'Mute Background Music'}
            >
              {isMusicMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
              <span style={{ fontSize: '10px' }}>{isMusicMuted ? 'MUTED' : isMusicPlaying ? 'BGM ♫' : 'PAUSED'}</span>
            </button>
          )}

          {/* Grid Overview button */}
          <button
            onClick={() => setIsGridOpen(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              borderRadius: '6px',
              color: 'rgba(255, 255, 255, 0.75)',
              fontSize: '11px',
              padding: '6px 9px',
              cursor: 'pointer',
            }}
            title="Open Memory Index"
          >
            <Grid size={13} />
          </button>

          {/* Reset Button */}
          <button
            onClick={handleBackToLotusSafely}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'transparent',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '6px',
              color: 'rgba(255, 255, 255, 0.65)',
              fontSize: '11px',
              padding: '6px 9px',
              cursor: 'pointer',
            }}
            title="Restart from Beginning"
          >
            <RotateCcw size={12} />
          </button>
        </div>
      </header>

      {/* Main Container */}
      <div
        style={{
          position: 'relative',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
          boxSizing: 'border-box',
          padding: 'clamp(16px, 4vw, 32px) clamp(16px, 4vw, 24px) max(32px, env(safe-area-inset-bottom, 32px))',
          zIndex: 10,
        }}
      >
        {/* ========================================================= */}
        {/* SECTION 1: OPENING CINEMATIC INTRO SEQUENCE               */}
        {/* ========================================================= */}
        {mode === 'OPENING_INTRO' && !isIntroTitleReady && (
          <div
            style={{
              textAlign: 'center',
              maxWidth: '560px',
              padding: '0 16px',
              opacity: introFading ? 0 : 1,
              transition: 'opacity 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <div
              style={{
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '2px',
                color: '#A78BFA',
                marginBottom: '18px',
                textTransform: 'uppercase',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Heart size={12} color="#A78BFA" />
              <span>THE ARCHIVES OF FRIENDSHIP</span>
            </div>

            <p
              style={{
                fontSize: 'clamp(20px, 5.5vw, 32px)',
                fontWeight: 600,
                letterSpacing: '0.4px',
                lineHeight: 1.4,
                color: '#FFFFFF',
                margin: '0 0 28px 0',
                textShadow: '0 0 30px rgba(255, 255, 255, 0.2)',
              }}
            >
              {introStep === 1 && '“Some moments pass before we realise how beautiful they were.”'}
              {introStep === 2 && '“Some become memories we revisit with a quiet smile.”'}
              {introStep === 3 && '“And some make us wish time had a pause button.”'}
              {introStep === 4 && '“Not because we want to change the past...”'}
              {introStep === 5 && '“...but because a few moments feel too precious to experience only once.”'}
            </p>

            <button
              onClick={handleSkipOpening}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'rgba(255, 255, 255, 0.4)',
                fontSize: '12px',
                letterSpacing: '1px',
                cursor: 'pointer',
                padding: '6px 12px',
              }}
            >
              SKIP INTRO →
            </button>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION 1.2: OPENING TITLE & CTA CARD                    */}
        {/* ========================================================= */}
        {mode === 'OPENING_INTRO' && isIntroTitleReady && (
          <div
            style={{
              textAlign: 'center',
              maxWidth: '560px',
              animation: 'fadeInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 16px',
                borderRadius: '999px',
                background: 'rgba(245, 186, 66, 0.12)',
                border: '1px solid rgba(245, 186, 66, 0.35)',
                marginBottom: '20px',
              }}
            >
              <Sparkles size={14} color="#F5BA42" />
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  letterSpacing: '2px',
                  color: '#F5BA42',
                  textTransform: 'uppercase',
                }}
              >
                THE ARCHIVE IS UNSEALED
              </span>
            </div>

            <h1
              style={{
                fontSize: 'clamp(24px, 6.5vw, 40px)',
                fontWeight: 900,
                letterSpacing: '1px',
                lineHeight: 1.2,
                margin: '0 0 16px 0',
                background: 'linear-gradient(135deg, #FFFFFF 0%, #F5BA42 55%, #FFD700 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                textShadow: '0 0 40px rgba(245, 186, 66, 0.25)',
              }}
            >
              THE MEMORIES I WISH COULD LAST FOREVER
            </h1>

            <p
              style={{
                fontSize: 'clamp(14px, 4vw, 17px)',
                lineHeight: 1.5,
                color: 'rgba(255, 255, 255, 0.8)',
                margin: '0 0 20px 0',
                fontStyle: 'italic',
              }}
            >
              &ldquo;A little archive of the moments that made ordinary days feel special.&rdquo;
            </p>

            <div
              style={{
                padding: '12px 20px',
                borderRadius: '12px',
                background: 'rgba(139, 92, 246, 0.1)',
                border: '1px solid rgba(139, 92, 246, 0.25)',
                marginBottom: '28px',
              }}
            >
              <div
                style={{
                  fontSize: 'clamp(12px, 3.5vw, 14px)',
                  fontWeight: 800,
                  letterSpacing: '1.5px',
                  color: '#A78BFA',
                  textTransform: 'uppercase',
                  marginBottom: '4px',
                }}
              >
                {MEMORIES_DATA.length} FRAGMENTS. COUNTLESS FEELINGS. ONE LITTLE ARCHIVE.
              </div>
              <div
                style={{
                  fontSize: '12px',
                  color: 'rgba(255, 255, 255, 0.65)',
                }}
              >
                Let&apos;s go back, one memory at a time.
              </div>
            </div>

            <button
              onClick={handleStartArchive}
              style={{
                width: '100%',
                maxWidth: '380px',
                padding: '16px 28px',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, #F5BA42 0%, #FFD700 50%, #E5A835 100%)',
                color: '#080602',
                fontSize: '15px',
                fontWeight: 800,
                letterSpacing: '1.2px',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px',
                boxShadow: '0 10px 30px rgba(245, 186, 66, 0.4)',
                transition: 'transform 0.2s, box-shadow 0.2s',
              }}
            >
              <span>OPEN THE MEMORY ARCHIVE</span>
              <ArrowRight size={18} />
            </button>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION 2: MEMORIES EXHIBITION VIEW                       */}
        {/* ========================================================= */}
        {mode === 'MEMORIES_VIEW' && (
          <div
            style={{
              width: '100%',
              maxWidth: '920px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              opacity: memoryFading ? 0 : 1,
              transition: 'opacity 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {/* Step A: Chapter Tag & Title */}
            <div
              style={{
                textAlign: 'center',
                marginBottom: '20px',
                width: '100%',
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '4px 14px',
                  borderRadius: '999px',
                  background: 'rgba(245, 186, 66, 0.1)',
                  border: '1px solid rgba(245, 186, 66, 0.3)',
                  marginBottom: '10px',
                }}
              >
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    letterSpacing: '1.5px',
                    color: '#F5BA42',
                    textTransform: 'uppercase',
                  }}
                >
                  {currentMemory.tag}
                </span>
              </div>

              <h2
                style={{
                  fontSize: 'clamp(20px, 5.5vw, 32px)',
                  fontWeight: 900,
                  letterSpacing: '0.8px',
                  lineHeight: 1.25,
                  margin: '0 0 8px 0',
                  color: '#FFFFFF',
                }}
              >
                {currentMemory.title}
              </h2>

              <p
                style={{
                  fontSize: 'clamp(13px, 3.8vw, 15px)',
                  lineHeight: 1.5,
                  color: 'rgba(255, 255, 255, 0.72)',
                  margin: 0,
                  maxWidth: '640px',
                  marginLeft: 'auto',
                  marginRight: 'auto',
                }}
              >
                {currentMemory.intro}
              </p>
            </div>

            {/* Step B: The Prominent Screenshot with View Full Screen option */}
            <div
              style={{
                position: 'relative',
                width: '100%',
                maxWidth: '520px',
                borderRadius: '18px',
                overflow: 'hidden',
                background: 'rgba(8, 8, 12, 0.75)',
                border: '1px solid rgba(245, 186, 66, 0.25)',
                boxShadow: '0 12px 40px rgba(0, 0, 0, 0.7), 0 0 25px rgba(139, 92, 246, 0.15)',
                marginBottom: '24px',
                boxSizing: 'border-box',
              }}
            >
              {/* Image Frame */}
              <div
                onClick={() => {
                  setZoomLevel(1);
                  setIsViewerOpen(true);
                }}
                style={{
                  position: 'relative',
                  width: '100%',
                  maxHeight: 'min(58vh, 560px)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#000000',
                  cursor: 'pointer',
                  overflow: 'hidden',
                }}
                title="Tap to view full screen"
              >
                <img
                  src={currentMemory.imageSrc}
                  alt={currentMemory.title}
                  style={{
                    width: '100%',
                    height: '100%',
                    maxHeight: 'min(58vh, 560px)',
                    objectFit: 'contain',
                    display: 'block',
                    transition: 'transform 0.3s ease',
                  }}
                />

                {/* Subtle Hover / Tap Overlay hint */}
                <div
                  style={{
                    position: 'absolute',
                    top: '12px',
                    right: '12px',
                    background: 'rgba(0, 0, 0, 0.75)',
                    backdropFilter: 'blur(8px)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    borderRadius: '8px',
                    padding: '6px 10px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    color: '#FFFFFF',
                    fontSize: '11px',
                    fontWeight: 600,
                  }}
                >
                  <Maximize2 size={12} />
                  <span>FULL SCREEN</span>
                </div>
              </div>

              {/* Step C: Reflection Panel below screenshot */}
              <div
                style={{
                  padding: '16px 20px',
                  background: 'linear-gradient(180deg, rgba(16, 14, 22, 0.95), rgba(10, 8, 14, 0.98))',
                  borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                }}
              >
                <p
                  style={{
                    fontSize: 'clamp(13px, 3.8vw, 15px)',
                    lineHeight: 1.6,
                    color: 'rgba(255, 255, 255, 0.9)',
                    margin: '0 0 10px 0',
                  }}
                >
                  {currentMemory.reflection}
                </p>

                <div
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    letterSpacing: '1px',
                    color: '#F5BA42',
                    textTransform: 'uppercase',
                  }}
                >
                  ✦ {currentMemory.closingLine}
                </div>
              </div>
            </div>

            {/* Step D: Navigation Controls Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '100%',
                maxWidth: '520px',
                gap: '12px',
              }}
            >
              {/* Previous Memory */}
              <button
                onClick={handlePrevMemory}
                disabled={currentIndex === 0}
                style={{
                  flex: 1,
                  padding: '12px 16px',
                  borderRadius: '12px',
                  background: currentIndex === 0 ? 'rgba(255, 255, 255, 0.03)' : 'rgba(255, 255, 255, 0.08)',
                  border: `1px solid ${currentIndex === 0 ? 'rgba(255, 255, 255, 0.06)' : 'rgba(255, 255, 255, 0.18)'}`,
                  color: currentIndex === 0 ? 'rgba(255, 255, 255, 0.3)' : 'rgba(255, 255, 255, 0.85)',
                  fontSize: '12px',
                  fontWeight: 700,
                  letterSpacing: '0.8px',
                  cursor: currentIndex === 0 ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  transition: 'all 0.2s',
                }}
              >
                <ArrowLeft size={14} />
                <span>PREVIOUS</span>
              </button>

              {/* View Full Screen Quick button */}
              <button
                onClick={() => {
                  setZoomLevel(1);
                  setIsViewerOpen(true);
                }}
                style={{
                  padding: '12px 14px',
                  borderRadius: '12px',
                  background: 'rgba(245, 186, 66, 0.12)',
                  border: '1px solid rgba(245, 186, 66, 0.35)',
                  color: '#F5BA42',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
                title="Open zoomable viewer"
              >
                <Maximize2 size={14} />
              </button>

              {/* Next Memory / Complete */}
              <button
                onClick={handleNextMemory}
                style={{
                  flex: 1.4,
                  padding: '12px 18px',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #F5BA42, #E5A835)',
                  border: 'none',
                  color: '#080602',
                  fontSize: '13px',
                  fontWeight: 800,
                  letterSpacing: '0.8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  boxShadow: '0 6px 20px rgba(245, 186, 66, 0.35)',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                }}
              >
                <span>{currentIndex < MEMORIES_DATA.length - 1 ? 'NEXT MEMORY' : 'FINALE →'}</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION 3: CLOSING OUTRO SEQUENCE                         */}
        {/* ========================================================= */}
        {mode === 'CLOSING_OUTRO' && !isOutroFinalReady && (
          <div
            style={{
              textAlign: 'center',
              maxWidth: '560px',
              padding: '0 16px',
              opacity: outroFading ? 0 : 1,
              transition: 'opacity 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <div
              style={{
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '2px',
                color: '#F5BA42',
                marginBottom: '18px',
                textTransform: 'uppercase',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <CheckCircle2 size={13} color="#F5BA42" />
              <span>THE MEMORY ODYSSEY CONCLUDES</span>
            </div>

            <p
              style={{
                fontSize: 'clamp(20px, 5.5vw, 32px)',
                fontWeight: 700,
                letterSpacing: '0.5px',
                lineHeight: 1.35,
                color: '#FFFFFF',
                margin: 0,
                textTransform: 'uppercase',
                textShadow: '0 0 30px rgba(245, 186, 66, 0.25)',
              }}
            >
              {outroStep === 1 && 'AND THAT WAS OUR LITTLE JOURNEY BACK.'}
              {outroStep === 2 && 'TWENTY MOMENTS, OR HOWEVER MANY THIS ARCHIVE HOLDS...'}
              {outroStep === 3 && '...EACH WITH ITS OWN LITTLE STORY.'}
              {outroStep === 4 && "WE CAN'T ASK TIME TO STAND STILL."}
              {outroStep === 5 && 'BUT WE CAN KEEP THE HAPPINESS OF THESE MOMENTS WITH US.'}
              {outroStep === 6 && 'SOME MEMORIES DON’T NEED TO LAST FOREVER IN TIME TO REMAIN SPECIAL.'}
            </p>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION 3.2: FINAL CLOSING CARD & NEXT CHAPTER CTA        */}
        {/* ========================================================= */}
        {mode === 'CLOSING_OUTRO' && isOutroFinalReady && (
          <div
            style={{
              textAlign: 'center',
              maxWidth: '540px',
              animation: 'fadeInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <div
              style={{
                width: '72px',
                height: '72px',
                borderRadius: '20px',
                background: 'linear-gradient(135deg, rgba(245, 186, 66, 0.2), rgba(139, 92, 246, 0.2))',
                border: '1px solid rgba(245, 186, 66, 0.45)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '20px',
                boxShadow: '0 0 30px rgba(245, 186, 66, 0.3)',
              }}
            >
              <Heart size={32} color="#F5BA42" fill="#F5BA42" />
            </div>

            <h2
              style={{
                fontSize: 'clamp(22px, 6vw, 34px)',
                fontWeight: 900,
                letterSpacing: '1px',
                lineHeight: 1.25,
                margin: '0 0 14px 0',
                background: 'linear-gradient(135deg, #FFFFFF 0%, #F5BA42 50%, #FFD700 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              MOMENTS WORTH REMEMBERING
            </h2>

            <p
              style={{
                fontSize: 'clamp(14px, 4vw, 17px)',
                lineHeight: 1.6,
                color: 'rgba(255, 255, 255, 0.85)',
                margin: '0 0 32px 0',
                fontStyle: 'italic',
              }}
            >
              &ldquo;Thank you for being part of the moments worth remembering.&rdquo;
            </p>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                width: '100%',
              }}
            >
              {/* Continue to Next Chapter button */}
              <button
                onClick={handleProceedToNextChapter}
                disabled={isNavigating}
                style={{
                  width: '100%',
                  padding: '16px 24px',
                  borderRadius: '14px',
                  background: 'linear-gradient(135deg, #F5BA42, #E5A835)',
                  border: 'none',
                  color: '#080602',
                  fontSize: '15px',
                  fontWeight: 800,
                  letterSpacing: '1px',
                  cursor: isNavigating ? 'default' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  boxShadow: '0 8px 25px rgba(245, 186, 66, 0.4)',
                }}
              >
                <span>CONTINUE TO THE NEXT CHAPTER</span>
                <ArrowRight size={18} />
              </button>

              {/* Return to Archive button */}
              <button
                onClick={handleRestartArchive}
                style={{
                  width: '100%',
                  padding: '13px 20px',
                  borderRadius: '12px',
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid rgba(255, 255, 255, 0.18)',
                  color: 'rgba(255, 255, 255, 0.85)',
                  fontSize: '13px',
                  fontWeight: 700,
                  letterSpacing: '0.8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                }}
              >
                <RotateCcw size={14} />
                <span>RETURN TO THE ARCHIVE ↺</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* FULL-SCREEN ZOOMABLE VIEWER MODAL                         */}
      {/* ========================================================= */}
      {isViewerOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            backgroundColor: 'rgba(0, 0, 0, 0.94)',
            backdropFilter: 'blur(12px)',
            display: 'flex',
            flexDirection: 'column',
            boxSizing: 'border-box',
            animation: 'fadeIn 0.25s ease-out',
          }}
        >
          {/* Top Bar with Controls */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: 'max(12px, env(safe-area-inset-top, 12px)) 16px 12px 16px',
              borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
              background: 'rgba(5, 5, 8, 0.85)',
              zIndex: 1010,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#F5BA42',
                  letterSpacing: '1px',
                }}
              >
                {currentMemory.code} // {currentMemory.title}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {/* Zoom Out */}
              <button
                onClick={() => setZoomLevel((z) => Math.max(0.75, z - 0.25))}
                style={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '6px',
                  color: '#FFFFFF',
                  padding: '6px',
                  cursor: 'pointer',
                  display: 'flex',
                }}
                title="Zoom Out"
              >
                <ZoomOut size={16} />
              </button>

              {/* Zoom Level Indicator */}
              <span style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.6)', minWidth: '40px', textAlign: 'center' }}>
                {Math.round(zoomLevel * 100)}%
              </span>

              {/* Zoom In */}
              <button
                onClick={() => setZoomLevel((z) => Math.min(2.5, z + 0.25))}
                style={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '6px',
                  color: '#FFFFFF',
                  padding: '6px',
                  cursor: 'pointer',
                  display: 'flex',
                }}
                title="Zoom In"
              >
                <ZoomIn size={16} />
              </button>

              {/* Close Button */}
              <button
                onClick={() => setIsViewerOpen(false)}
                style={{
                  background: 'rgba(245, 186, 66, 0.15)',
                  border: '1px solid rgba(245, 186, 66, 0.4)',
                  borderRadius: '6px',
                  color: '#F5BA42',
                  padding: '6px 12px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '12px',
                  fontWeight: 700,
                  marginLeft: '8px',
                }}
              >
                <span>CLOSE</span>
                <X size={14} />
              </button>
            </div>
          </div>

          {/* Zoomable / Scrollable Image Viewport */}
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              overflowX: 'auto',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '16px',
              WebkitOverflowScrolling: 'touch',
            }}
          >
            <img
              src={currentMemory.imageSrc}
              alt={currentMemory.title}
              style={{
                maxWidth: zoomLevel <= 1 ? '100%' : 'none',
                maxHeight: zoomLevel <= 1 ? '100%' : 'none',
                width: zoomLevel > 1 ? `${zoomLevel * 100}%` : 'auto',
                height: zoomLevel > 1 ? 'auto' : '100%',
                objectFit: 'contain',
                transition: 'width 0.2s ease, max-width 0.2s ease',
              }}
            />
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* GRID OVERVIEW / ARCHIVE INDEX DRAWER                      */}
      {/* ========================================================= */}
      {isGridOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 900,
            backgroundColor: 'rgba(0, 0, 0, 0.88)',
            backdropFilter: 'blur(12px)',
            display: 'flex',
            flexDirection: 'column',
            boxSizing: 'border-box',
            animation: 'fadeIn 0.2s ease-out',
          }}
        >
          {/* Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: 'max(14px, env(safe-area-inset-top, 14px)) 20px 14px 20px',
              borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
              background: 'rgba(6, 5, 8, 0.9)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={14} color="#F5BA42" />
              <span style={{ fontSize: '13px', fontWeight: 800, color: '#F5BA42', letterSpacing: '1px' }}>
                MEMORY ARCHIVE CATALOG // {MEMORIES_DATA.length} FRAGMENTS
              </span>
            </div>
            <button
              onClick={() => setIsGridOpen(false)}
              style={{
                background: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '6px',
                color: '#FFFFFF',
                padding: '6px 12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '11px',
                fontWeight: 700,
              }}
            >
              <span>CLOSE</span>
              <X size={14} />
            </button>
          </div>

          {/* Grid Grid View */}
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '20px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
              gap: '14px',
              boxSizing: 'border-box',
              WebkitOverflowScrolling: 'touch',
            }}
          >
            {MEMORIES_DATA.map((mem, idx) => {
              const isSelected = idx === currentIndex && mode === 'MEMORIES_VIEW';
              return (
                <div
                  key={mem.id}
                  onClick={() => handleSelectMemoryFromGrid(idx)}
                  style={{
                    borderRadius: '12px',
                    overflow: 'hidden',
                    background: isSelected ? 'rgba(245, 186, 66, 0.18)' : 'rgba(20, 18, 28, 0.8)',
                    border: isSelected ? '2px solid #F5BA42' : '1px solid rgba(255, 255, 255, 0.1)',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'transform 0.2s, border-color 0.2s',
                  }}
                >
                  <div
                    style={{
                      height: '110px',
                      backgroundColor: '#000000',
                      overflow: 'hidden',
                      position: 'relative',
                    }}
                  >
                    <img
                      src={mem.imageSrc}
                      alt={mem.title}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        display: 'block',
                      }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        top: '6px',
                        left: '6px',
                        background: 'rgba(0, 0, 0, 0.75)',
                        borderRadius: '4px',
                        padding: '2px 6px',
                        fontSize: '9px',
                        fontWeight: 800,
                        color: '#F5BA42',
                      }}
                    >
                      #{String(mem.id).padStart(2, '0')}
                    </div>
                  </div>
                  <div style={{ padding: '8px 10px', flex: 1 }}>
                    <div
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        color: isSelected ? '#F5BA42' : '#FFFFFF',
                        lineHeight: 1.3,
                        marginBottom: '4px',
                      }}
                    >
                      {mem.title}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Scoped CSS animations */}
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(16px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
};
