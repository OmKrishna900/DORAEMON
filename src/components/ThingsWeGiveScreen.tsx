import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowLeft,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  Play,
  Pause,
  ChevronRight,
  ArrowRight,
  Heart,
  Eye,
} from 'lucide-react';
import { phase19Config } from '../config/phase19.config';
import { SilenceAtmosphere } from './SilenceAtmosphere';

type Phase19Stage =
  | 'OPENING_STILLNESS'
  | 'CHAPTER_1_VIDEO'
  | 'CHAPTER_1_REFLECTION'
  | 'CHAPTER_2_VIDEO'
  | 'CENTRAL_MESSAGE'
  | 'FINAL_THOUGHT';

interface ThingsWeGiveScreenProps {
  onProceedToPhase20: () => void;
  onBackToPhase18: () => void;
  onBackToLotus: () => void;
}

export const ThingsWeGiveScreen: React.FC<ThingsWeGiveScreenProps> = ({
  onProceedToPhase20,
  onBackToPhase18,
  onBackToLotus,
}) => {
  // Current active stage
  const [stage, setStage] = useState<Phase19Stage>('OPENING_STILLNESS');

  // Stage 1: Opening stillness state
  const [openingIndex, setOpeningIndex] = useState<number>(0);
  const [openingOpacity, setOpeningOpacity] = useState<number>(0);

  // Video states
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [video1Time, setVideo1Time] = useState<number>(0);
  const [video2Time, setVideo2Time] = useState<number>(0);

  // Central message revealed lines counter
  const [revealedLinesCount, setRevealedLinesCount] = useState<number>(1);

  // References
  const video1Ref = useRef<HTMLVideoElement | null>(null);
  const video2Ref = useRef<HTMLVideoElement | null>(null);
  const timerRef = useRef<number | null>(null);

  // Clear timers safely
  const clearActiveTimer = useCallback(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Safe media cleanup
  const stopAllMedia = useCallback(() => {
    clearActiveTimer();
    if (video1Ref.current) {
      video1Ref.current.pause();
      video1Ref.current.currentTime = 0;
    }
    if (video2Ref.current) {
      video2Ref.current.pause();
      video2Ref.current.currentTime = 0;
    }
  }, [clearActiveTimer]);

  useEffect(() => {
    return () => {
      stopAllMedia();
    };
  }, [stopAllMedia]);

  // =========================================================================
  // STAGE 1: OPENING STILLNESS SEQUENCE
  // =========================================================================
  useEffect(() => {
    if (stage !== 'OPENING_STILLNESS') return;

    // Fade in
    const fadeInTimer = window.setTimeout(() => {
      setOpeningOpacity(1);
    }, 150);

    // Hold and fade out
    const holdTimer = window.setTimeout(() => {
      setOpeningOpacity(0);

      const nextTimer = window.setTimeout(() => {
        if (openingIndex < phase19Config.opening.statements.length - 1) {
          setOpeningIndex((prev) => prev + 1);
        } else {
          // Transition to Chapter 1 Video
          setStage('CHAPTER_1_VIDEO');
        }
      }, 700);

      return () => window.clearTimeout(nextTimer);
    }, phase19Config.opening.holdDurationMs);

    return () => {
      window.clearTimeout(fadeInTimer);
      window.clearTimeout(holdTimer);
    };
  }, [stage, openingIndex]);

  const advanceOpening = () => {
    setOpeningOpacity(0);
    setTimeout(() => {
      if (openingIndex < phase19Config.opening.statements.length - 1) {
        setOpeningIndex((prev) => prev + 1);
      } else {
        setStage('CHAPTER_1_VIDEO');
      }
    }, 250);
  };

  // =========================================================================
  // STAGE 2: CHAPTER 1 VIDEO CONTROLLER
  // =========================================================================
  useEffect(() => {
    if (stage !== 'CHAPTER_1_VIDEO') return;

    const v1 = video1Ref.current;
    if (v1) {
      v1.currentTime = 0;
      v1.muted = isMuted;
      v1.play().then(() => {
        setIsPlaying(true);
      }).catch(() => {
        // Fallback if blocked: try muted
        v1.muted = true;
        setIsMuted(true);
        v1.play().catch(() => {});
      });
    }
  }, [stage, isMuted]);

  const handleVideo1TimeUpdate = () => {
    if (video1Ref.current) {
      setVideo1Time(video1Ref.current.currentTime);
    }
  };

  const handleVideo1Ended = () => {
    setIsPlaying(false);
    timerRef.current = window.setTimeout(() => {
      setStage('CHAPTER_1_REFLECTION');
    }, 900);
  };

  // =========================================================================
  // STAGE 3: CHAPTER 1 REFLECTION TIMER
  // =========================================================================
  useEffect(() => {
    if (stage !== 'CHAPTER_1_REFLECTION') return;

    const timer = window.setTimeout(() => {
      setStage('CHAPTER_2_VIDEO');
    }, 6000);

    return () => window.clearTimeout(timer);
  }, [stage]);

  // =========================================================================
  // STAGE 4: CHAPTER 2 VIDEO CONTROLLER
  // =========================================================================
  useEffect(() => {
    if (stage !== 'CHAPTER_2_VIDEO') return;

    const v2 = video2Ref.current;
    if (v2) {
      v2.currentTime = 0;
      v2.muted = isMuted;
      v2.play().then(() => {
        setIsPlaying(true);
      }).catch(() => {
        v2.muted = true;
        setIsMuted(true);
        v2.play().catch(() => {});
      });
    }
  }, [stage, isMuted]);

  const handleVideo2TimeUpdate = () => {
    if (video2Ref.current) {
      setVideo2Time(video2Ref.current.currentTime);
    }
  };

  const handleVideo2Ended = () => {
    setIsPlaying(false);
    timerRef.current = window.setTimeout(() => {
      setStage('CENTRAL_MESSAGE');
    }, 900);
  };

  // =========================================================================
  // STAGE 5: CENTRAL MESSAGE SEQUENCE
  // =========================================================================
  useEffect(() => {
    if (stage !== 'CENTRAL_MESSAGE') return;

    const interval = window.setInterval(() => {
      setRevealedLinesCount((prev) => {
        if (prev < phase19Config.centralMessage.sequentialLines.length) {
          return prev + 1;
        }
        window.clearInterval(interval);
        return prev;
      });
    }, 2400);

    return () => window.clearInterval(interval);
  }, [stage]);

  // =========================================================================
  // CONTROLS & NAVIGATION
  // =========================================================================
  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (video1Ref.current) video1Ref.current.muted = nextMuted;
    if (video2Ref.current) video2Ref.current.muted = nextMuted;
  };

  const togglePlayPause = () => {
    const activeVideo = stage === 'CHAPTER_1_VIDEO' ? video1Ref.current : video2Ref.current;
    if (!activeVideo) return;

    if (activeVideo.paused) {
      activeVideo.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      activeVideo.pause();
      setIsPlaying(false);
    }
  };

  const handleExitToPhase18 = () => {
    stopAllMedia();
    onBackToPhase18();
  };

  const handleExitToLotus = () => {
    stopAllMedia();
    onBackToLotus();
  };

  const handleProceedToPhase20 = () => {
    stopAllMedia();
    onProceedToPhase20();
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
        overflowY:
          stage === 'CENTRAL_MESSAGE' || stage === 'FINAL_THOUGHT' || stage === 'CHAPTER_1_REFLECTION'
            ? 'auto'
            : 'hidden',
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
          top: '25%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'clamp(320px, 80vw, 950px)',
          height: 'clamp(320px, 80vw, 950px)',
          borderRadius: '50%',
          background:
            stage === 'CHAPTER_1_VIDEO' || stage === 'CHAPTER_2_VIDEO'
              ? 'radial-gradient(circle, rgba(99, 102, 241, 0.08) 0%, rgba(15, 23, 42, 0.25) 60%, transparent 80%)'
              : 'radial-gradient(circle, rgba(251, 191, 36, 0.1) 0%, rgba(30, 27, 75, 0.3) 55%, transparent 80%)',
          pointerEvents: 'none',
          zIndex: 1,
          transition: 'background 1.5s ease',
        }}
      />

      {/* =================================================================== */}
      {/* PERSISTENT SLEEK TOP NAVIGATION BAR */}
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
        {/* Left: Back Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={handleExitToPhase18}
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
            title="Return to Phase 18 Divine Pause"
          >
            <ArrowLeft size={13} />
            <span>PHASE 18</span>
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
          <Sparkles size={11} color="#FDE68A" />
          <span>
            {stage === 'OPENING_STILLNESS' && 'I. STILLNESS'}
            {stage === 'CHAPTER_1_VIDEO' && 'II. CHAPTER I'}
            {stage === 'CHAPTER_1_REFLECTION' && 'III. BALANCE'}
            {stage === 'CHAPTER_2_VIDEO' && 'IV. CHAPTER II'}
            {stage === 'CENTRAL_MESSAGE' && 'V. MUTUAL GIVING'}
            {stage === 'FINAL_THOUGHT' && 'VI. OPEN HEART'}
          </span>
        </div>

        {/* Right: Quick Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {(stage === 'CHAPTER_1_VIDEO' || stage === 'CHAPTER_2_VIDEO') && (
            <>
              <button
                onClick={togglePlayPause}
                style={{
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid rgba(251, 191, 36, 0.25)',
                  color: '#FDE68A',
                  borderRadius: '8px',
                  padding: '7px 10px',
                  fontSize: '11px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  fontFamily: "'Space Grotesk', sans-serif",
                }}
                title={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <Pause size={13} /> : <Play size={13} />}
              </button>

              <button
                onClick={toggleMute}
                style={{
                  background: isMuted ? 'rgba(239, 68, 68, 0.15)' : 'rgba(251, 191, 36, 0.12)',
                  border: '1px solid rgba(251, 191, 36, 0.3)',
                  color: '#FDE68A',
                  borderRadius: '8px',
                  padding: '7px 10px',
                  fontSize: '11px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  fontFamily: "'Space Grotesk', sans-serif",
                }}
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
              </button>
            </>
          )}

          {/* Skip / Next stage button */}
          {stage !== 'FINAL_THOUGHT' && (
            <button
              onClick={() => {
                if (stage === 'OPENING_STILLNESS') setStage('CHAPTER_1_VIDEO');
                else if (stage === 'CHAPTER_1_VIDEO') {
                  if (video1Ref.current) video1Ref.current.pause();
                  setStage('CHAPTER_1_REFLECTION');
                } else if (stage === 'CHAPTER_1_REFLECTION') setStage('CHAPTER_2_VIDEO');
                else if (stage === 'CHAPTER_2_VIDEO') {
                  if (video2Ref.current) video2Ref.current.pause();
                  setStage('CENTRAL_MESSAGE');
                } else if (stage === 'CENTRAL_MESSAGE') setStage('FINAL_THOUGHT');
              }}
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
              title="Next stage"
            >
              <span>NEXT</span>
              <ChevronRight size={13} />
            </button>
          )}
        </div>
      </header>

      {/* =================================================================== */}
      {/* SCENE 1: OPENING — A MOMENT OF STILLNESS */}
      {/* =================================================================== */}
      {stage === 'OPENING_STILLNESS' && (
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
              <Eye size={14} color="#F59E0B" />
              <span>REFLECTION & AWARENESS</span>
            </div>

            <h1
              style={{
                fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                fontSize: 'clamp(28px, 6.5vw, 52px)',
                fontWeight: 700,
                letterSpacing: '0.03em',
                lineHeight: 1.35,
                color: '#FFFBEB',
                margin: 0,
                textShadow: '0 0 40px rgba(251, 191, 36, 0.4), 0 2px 20px rgba(0, 0, 0, 0.9)',
              }}
            >
              {phase19Config.opening.statements[openingIndex]}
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
      {/* SCENE 2: PART ONE — VIDEO 1 (WHEN CARE BECOMES TOO MUCH) */}
      {/* =================================================================== */}
      {stage === 'CHAPTER_1_VIDEO' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#02040A',
            zIndex: 10,
            overflow: 'hidden',
          }}
        >
          {/* Full-screen Video 1 */}
          <video
            ref={video1Ref}
            src={phase19Config.chapter1.videoPath}
            playsInline
            muted={isMuted}
            onTimeUpdate={handleVideo1TimeUpdate}
            onEnded={handleVideo1Ended}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: 'brightness(0.95) contrast(1.04)',
            }}
          />

          {/* Cinematic Vignette */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(to bottom, rgba(2, 4, 10, 0.7) 0%, transparent 25%, transparent 75%, rgba(2, 4, 10, 0.8) 100%)',
              pointerEvents: 'none',
            }}
          />

          {/* Chapter Opening Title (fades after 4 seconds) */}
          <div
            style={{
              position: 'absolute',
              top: '15%',
              left: '50%',
              transform: 'translateX(-50%)',
              textAlign: 'center',
              width: 'min(90vw, 680px)',
              pointerEvents: 'none',
              opacity: video1Time < 4.5 ? 1 : 0,
              transition: 'opacity 0.8s ease',
              zIndex: 20,
            }}
          >
            <span
              style={{
                fontSize: '11px',
                fontWeight: 800,
                letterSpacing: '0.2em',
                color: '#F59E0B',
                textTransform: 'uppercase',
                fontFamily: "'Space Grotesk', monospace",
                display: 'block',
                marginBottom: '8px',
              }}
            >
              {phase19Config.chapter1.label}
            </span>
            <h2
              style={{
                fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                fontSize: 'clamp(24px, 5.5vw, 42px)',
                fontWeight: 700,
                color: '#FFFBEB',
                margin: 0,
                textShadow: '0 0 35px rgba(0,0,0,0.95), 0 2px 10px rgba(251, 191, 36, 0.4)',
              }}
            >
              {phase19Config.chapter1.title}
            </h2>
          </div>

          {/* Thematic Overlays (OVERTHINKING, OVERSHARING, OVERCARE, OVERLOVE) */}
          <div
            style={{
              position: 'absolute',
              bottom: '10%',
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px',
              justifyContent: 'center',
              width: 'min(92vw, 600px)',
              pointerEvents: 'none',
              zIndex: 20,
            }}
          >
            {phase19Config.chapter1.thematicOverlays.map((term, idx) => {
              // Reveal one after another every few seconds
              const isVisible = video1Time >= 5 + idx * 3.5;
              return (
                <div
                  key={idx}
                  style={{
                    padding: '6px 16px',
                    borderRadius: '999px',
                    background: 'rgba(2, 4, 10, 0.75)',
                    border: '1px solid rgba(251, 191, 36, 0.4)',
                    color: '#FDE68A',
                    fontSize: '11px',
                    fontWeight: 800,
                    letterSpacing: '0.14em',
                    fontFamily: "'Space Grotesk', monospace",
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.8)',
                    backdropFilter: 'blur(8px)',
                    opacity: isVisible ? 1 : 0,
                    transform: isVisible ? 'translateY(0)' : 'translateY(8px)',
                    transition: 'opacity 0.6s ease, transform 0.6s ease',
                  }}
                >
                  {term}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SCENE 3: CHAPTER 1 REFLECTION (CARING DEEPLY IS HUMAN) */}
      {/* =================================================================== */}
      {stage === 'CHAPTER_1_REFLECTION' && (
        <div
          onClick={() => setStage('CHAPTER_2_VIDEO')}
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
              maxWidth: '740px',
              animation: 'fadeInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '28px',
                color: '#F59E0B',
                fontSize: '11px',
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                fontFamily: "'Space Grotesk', monospace",
              }}
            >
              <Heart size={14} color="#F59E0B" />
              <span>THE BALANCE OF CARE</span>
            </div>

            <h2
              style={{
                fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                fontSize: 'clamp(26px, 5.5vw, 42px)',
                fontWeight: 700,
                color: '#FFFBEB',
                lineHeight: 1.4,
                margin: '0 0 20px 0',
                textShadow: '0 0 35px rgba(251, 191, 36, 0.35)',
              }}
            >
              {phase19Config.chapter1.reflection.line1}
            </h2>

            <p
              style={{
                fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                fontSize: 'clamp(22px, 4.5vw, 34px)',
                fontWeight: 600,
                color: '#FDE68A',
                lineHeight: 1.4,
                margin: 0,
                textShadow: '0 0 30px rgba(245, 158, 11, 0.4)',
              }}
            >
              {phase19Config.chapter1.reflection.line2}
            </p>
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
            Tap anywhere to continue to Chapter II
          </p>
        </div>
      )}

      {/* =================================================================== */}
      {/* SCENE 4: PART TWO — VIDEO 2 (WHAT WE EXPECT & WHAT WE GIVE) */}
      {/* =================================================================== */}
      {stage === 'CHAPTER_2_VIDEO' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#02040A',
            zIndex: 10,
            overflow: 'hidden',
          }}
        >
          {/* Full-screen Video 2 */}
          <video
            ref={video2Ref}
            src={phase19Config.chapter2.videoPath}
            playsInline
            muted={isMuted}
            onTimeUpdate={handleVideo2TimeUpdate}
            onEnded={handleVideo2Ended}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: 'brightness(0.95) contrast(1.04)',
            }}
          />

          {/* Cinematic Vignette */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(to bottom, rgba(2, 4, 10, 0.7) 0%, transparent 25%, transparent 75%, rgba(2, 4, 10, 0.8) 100%)',
              pointerEvents: 'none',
            }}
          />

          {/* Chapter Opening Title */}
          <div
            style={{
              position: 'absolute',
              top: '15%',
              left: '50%',
              transform: 'translateX(-50%)',
              textAlign: 'center',
              width: 'min(90vw, 680px)',
              pointerEvents: 'none',
              opacity: video2Time < 4.5 ? 1 : 0,
              transition: 'opacity 0.8s ease',
              zIndex: 20,
            }}
          >
            <span
              style={{
                fontSize: '11px',
                fontWeight: 800,
                letterSpacing: '0.2em',
                color: '#F59E0B',
                textTransform: 'uppercase',
                fontFamily: "'Space Grotesk', monospace",
                display: 'block',
                marginBottom: '8px',
              }}
            >
              {phase19Config.chapter2.label}
            </span>
            <h2
              style={{
                fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                fontSize: 'clamp(24px, 5.5vw, 42px)',
                fontWeight: 700,
                color: '#FFFBEB',
                margin: 0,
                textShadow: '0 0 35px rgba(0,0,0,0.95), 0 2px 10px rgba(251, 191, 36, 0.4)',
              }}
            >
              {phase19Config.chapter2.title}
            </h2>
          </div>

          {/* Thoughtful Overlays */}
          <div
            style={{
              position: 'absolute',
              bottom: '12%',
              left: '50%',
              transform: 'translateX(-50%)',
              textAlign: 'center',
              width: 'min(92vw, 680px)',
              pointerEvents: 'none',
              zIndex: 20,
            }}
          >
            {phase19Config.chapter2.thematicOverlays.map((thought, idx) => {
              const start = 6 + idx * 6;
              const isCurrent = video2Time >= start && video2Time < start + 5.5;
              return (
                <div
                  key={idx}
                  style={{
                    display: isCurrent ? 'block' : 'none',
                    padding: '10px 24px',
                    borderRadius: '12px',
                    background: 'rgba(2, 4, 10, 0.8)',
                    border: '1px solid rgba(251, 191, 36, 0.45)',
                    color: '#FEF3C7',
                    fontSize: 'clamp(14px, 3.2vw, 20px)',
                    fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                    fontWeight: 700,
                    letterSpacing: '0.04em',
                    boxShadow: '0 6px 25px rgba(0, 0, 0, 0.9)',
                    backdropFilter: 'blur(10px)',
                    animation: 'fadeInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  {thought}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SCENE 5: THE CENTRAL MESSAGE — LEARN TO GIVE, TOO */}
      {/* =================================================================== */}
      {stage === 'CENTRAL_MESSAGE' && (
        <div
          style={{
            minHeight: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'max(90px, 12vh) 24px max(50px, env(safe-area-inset-bottom, 50px)) 24px',
            boxSizing: 'border-box',
            position: 'relative',
            zIndex: 10,
            textAlign: 'center',
          }}
        >
          <div
            style={{
              maxWidth: '780px',
              width: '100%',
            }}
          >
            {/* Eyebrow */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 16px',
                borderRadius: '999px',
                background: 'rgba(251, 191, 36, 0.1)',
                border: '1px solid rgba(251, 191, 36, 0.35)',
                color: '#FDE68A',
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                marginBottom: '32px',
                fontFamily: "'Space Grotesk', monospace",
              }}
            >
              <Sparkles size={13} color="#F59E0B" />
              <span>{phase19Config.centralMessage.eyebrow}</span>
            </div>

            {/* Sequential Lines */}
            <div style={{ marginBottom: '40px' }}>
              {phase19Config.centralMessage.sequentialLines.map((line, idx) => {
                const isRevealed = idx < revealedLinesCount;
                return (
                  <p
                    key={idx}
                    style={{
                      fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                      fontSize: 'clamp(22px, 4.5vw, 34px)',
                      fontWeight: 700,
                      lineHeight: 1.45,
                      color: idx % 2 === 1 ? '#FDE68A' : '#E2E8F0',
                      margin: '0 0 16px 0',
                      opacity: isRevealed ? 1 : 0,
                      transform: isRevealed ? 'translateY(0)' : 'translateY(12px)',
                      transition: 'all 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
                      textShadow:
                        idx % 2 === 1 ? '0 0 30px rgba(245, 158, 11, 0.4)' : 'none',
                    }}
                  >
                    {line}
                  </p>
                );
              })}
            </div>

            {/* Final Climax Thought Card */}
            <div
              style={{
                borderRadius: '16px',
                background: 'rgba(15, 23, 42, 0.8)',
                border: '1px solid rgba(251, 191, 36, 0.35)',
                padding: 'clamp(24px, 5vw, 36px)',
                boxShadow:
                  '0 15px 40px rgba(0, 0, 0, 0.7), inset 0 0 25px rgba(251, 191, 36, 0.08)',
                backdropFilter: 'blur(12px)',
                marginBottom: '36px',
              }}
            >
              <p
                style={{
                  fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                  fontSize: 'clamp(20px, 4vw, 30px)',
                  fontWeight: 700,
                  lineHeight: 1.5,
                  color: '#FFFBEB',
                  margin: 0,
                  textShadow: '0 0 35px rgba(251, 191, 36, 0.4)',
                }}
              >
                {phase19Config.centralMessage.finalThought}
              </p>
            </div>

            <button
              onClick={() => setStage('FINAL_THOUGHT')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                padding: '14px 28px',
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
                transition: 'all 0.25s ease',
              }}
            >
              <span>DEEPEN THE THOUGHT</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SCENE 6: FINAL SCREEN — A THOUGHT BEFORE THE NEXT CHAPTER */}
      {/* =================================================================== */}
      {stage === 'FINAL_THOUGHT' && (
        <div
          style={{
            minHeight: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'max(90px, 12vh) 24px max(50px, env(safe-area-inset-bottom, 50px)) 24px',
            boxSizing: 'border-box',
            position: 'relative',
            zIndex: 10,
            textAlign: 'center',
          }}
        >
          <div
            style={{
              maxWidth: '720px',
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            {/* Status Badge */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 16px',
                borderRadius: '999px',
                background: 'rgba(251, 191, 36, 0.1)',
                border: '1px solid rgba(251, 191, 36, 0.4)',
                color: '#FDE68A',
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                marginBottom: '32px',
                fontFamily: "'Space Grotesk', monospace",
              }}
            >
              <Heart size={13} color="#F59E0B" />
              <span>AN OPEN HEART</span>
            </div>

            {/* Statement 1 */}
            <h1
              style={{
                fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                fontSize: 'clamp(26px, 5.8vw, 44px)',
                fontWeight: 700,
                lineHeight: 1.35,
                color: '#FFFBEB',
                margin: '0 0 24px 0',
                textShadow: '0 0 35px rgba(251, 191, 36, 0.35)',
              }}
            >
              {phase19Config.finalScreen.statement1}
            </h1>

            {/* Statement 2 */}
            <p
              style={{
                fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                fontSize: 'clamp(20px, 4.2vw, 30px)',
                fontWeight: 600,
                color: '#FDE68A',
                lineHeight: 1.45,
                margin: '0 0 44px 0',
                textShadow: '0 0 25px rgba(245, 158, 11, 0.35)',
              }}
            >
              {phase19Config.finalScreen.statement2}
            </p>

            {/* Action Buttons: Navigate to Next Chapter (Phase 20) */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '14px',
                justifyContent: 'center',
              }}
            >
              <button
                onClick={handleProceedToPhase20}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '16px 36px',
                  borderRadius: '999px',
                  background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
                  color: '#0F172A',
                  fontSize: '13px',
                  fontWeight: 800,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: '0 0 40px rgba(245, 158, 11, 0.5)',
                  fontFamily: "'Space Grotesk', sans-serif",
                  transition: 'all 0.25s ease',
                }}
              >
                <span>{phase19Config.finalScreen.buttonPrompt}</span>
                <ArrowRight size={16} />
              </button>

              <button
                onClick={() => setStage('OPENING_STILLNESS')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '16px 24px',
                  borderRadius: '999px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(251, 191, 36, 0.3)',
                  color: '#FDE68A',
                  fontSize: '12px',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  cursor: 'pointer',
                  fontFamily: "'Space Grotesk', sans-serif",
                  transition: 'all 0.2s ease',
                }}
              >
                <RotateCcw size={14} />
                <span>REPLAY REFLECTION</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
