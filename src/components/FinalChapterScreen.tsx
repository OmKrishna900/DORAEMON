import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowLeft,
  RotateCcw,
  Volume2,
  VolumeX,
  ChevronRight,
  ChevronLeft,
  Heart,
  Feather,
  Sparkles,
  Compass,
} from 'lucide-react';
import { phase21Config } from '../config/phase21.config';
import { SilenceAtmosphere } from './SilenceAtmosphere';
import { soundManager } from '../utils/soundManager';

type Phase21Stage =
  | 'OPENING_VIDEO'
  | 'TRANSITION_QUIET'
  | 'FIRST_LETTER'
  | 'ONE_LINE_MESSAGE'
  | 'FINAL_LETTER'
  | 'FAREWELL_GOODBYE'
  | 'VERY_LAST_DARSHAN'
  | 'FADE_TO_BLACK';

interface FinalChapterScreenProps {
  onBackToPhase20: () => void;
  onBackToLotus: () => void;
}

export const FinalChapterScreen: React.FC<FinalChapterScreenProps> = ({
  onBackToPhase20,
  onBackToLotus,
}) => {
  const [stage, setStage] = useState<Phase21Stage>('OPENING_VIDEO');

  // Stage 1: Opening Video & Lines
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoLoaded, setVideoLoaded] = useState<boolean>(false);
  const [videoError, setVideoError] = useState<boolean>(false);
  const [isVideoMuted, setIsVideoMuted] = useState<boolean>(false);
  const [openingLineIndex, setOpeningLineIndex] = useState<number>(0);
  const [openingLineOpacity, setOpeningLineOpacity] = useState<number>(0);

  // Stage 2: Quiet Transition Lines
  const [transitionIndex, setTransitionIndex] = useState<number>(0);
  const [transitionOpacity, setTransitionOpacity] = useState<number>(0);

  // Stage 3: First Letter (“I Remember When…”)
  const [firstLetterIndex, setFirstLetterIndex] = useState<number>(0);
  const [firstLetterOpacity, setFirstLetterOpacity] = useState<number>(1);

  // Stage 4: One-Line Message
  const [oneLineStep, setOneLineStep] = useState<number>(0); // 0: part1, 1: part2, 2: fullThought
  const [oneLineOpacity, setOneLineOpacity] = useState<number>(0);

  // Stage 5: Final Letter (“No Matter What, You Were Dear to Me”)
  const [finalLetterIndex, setFinalLetterIndex] = useState<number>(0);
  const [finalLetterOpacity, setFinalLetterOpacity] = useState<number>(1);
  const [quoteStep, setQuoteStep] = useState<number>(0); // For 2-part quote passage

  // Stage 6: Farewell Goodbye to the Website
  const [farewellIndex, setFarewellIndex] = useState<number>(0);
  const [farewellOpacity, setFarewellOpacity] = useState<number>(0);

  // Stage 7: Very Last Screen (Reprise & Radhe Radhe)
  const [lastScreenStep, setLastScreenStep] = useState<number>(0);
  const [lastScreenOpacity, setLastScreenOpacity] = useState<number>(0);

  // Fade to black opacity
  const [blackOverlayOpacity, setBlackOverlayOpacity] = useState<number>(0);

  // Master cleanup on mount/unmount: Stop all previous phase audio immediately
  useEffect(() => {
    soundManager.stopAllPhaseAudio();
    return () => {
      soundManager.stopAllPhaseAudio();
    };
  }, []);

  // =========================================================================
  // SCENE 1: OPENING VIDEO & DEVOTIONAL LINES
  // =========================================================================
  useEffect(() => {
    if (stage !== 'OPENING_VIDEO') return;

    const fadeInTimer = setTimeout(() => {
      setOpeningLineOpacity(1);
    }, 200);

    // Auto advance opening lines every 4.6 seconds
    const lineHoldTimer = setTimeout(() => {
      setOpeningLineOpacity(0);
      const nextTimer = setTimeout(() => {
        if (openingLineIndex < phase21Config.openingVideoLines.length - 1) {
          setOpeningLineIndex((prev) => prev + 1);
        }
      }, 600);
      return () => clearTimeout(nextTimer);
    }, 4400);

    return () => {
      clearTimeout(fadeInTimer);
      clearTimeout(lineHoldTimer);
    };
  }, [stage, openingLineIndex]);

  // Video playback attempt
  useEffect(() => {
    if (stage !== 'OPENING_VIDEO') return;
    const video = videoRef.current;
    if (!video) return;

    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // If browser restricts audio autoplay, mute and continue playing video
        video.muted = true;
        setIsVideoMuted(true);
        video.play().catch(() => {});
      });
    }
  }, [stage]);

  // Handle video natural finish event (Never cut off with hardcoded timer)
  const handleVideoEnded = useCallback(() => {
    setStage('TRANSITION_QUIET');
  }, []);

  const toggleVideoSound = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.muted) {
      video.muted = false;
      setIsVideoMuted(false);
      video.play().catch(() => {});
    } else {
      video.muted = true;
      setIsVideoMuted(true);
    }
  };

  // =========================================================================
  // SCENE 2: THE TRANSITION — WHEN WORDS BECOME QUIET
  // =========================================================================
  useEffect(() => {
    if (stage !== 'TRANSITION_QUIET') return;

    const fadeIn = setTimeout(() => {
      setTransitionOpacity(1);
    }, 250);

    const holdTimer = setTimeout(() => {
      setTransitionOpacity(0);
      const nextTimer = setTimeout(() => {
        if (transitionIndex < phase21Config.transitionLines.length - 1) {
          setTransitionIndex((prev) => prev + 1);
        } else {
          // Proceed to First Letter
          setStage('FIRST_LETTER');
        }
      }, 700);
      return () => clearTimeout(nextTimer);
    }, 3800);

    return () => {
      clearTimeout(fadeIn);
      clearTimeout(holdTimer);
    };
  }, [stage, transitionIndex]);

  const advanceTransition = () => {
    setTransitionOpacity(0);
    setTimeout(() => {
      if (transitionIndex < phase21Config.transitionLines.length - 1) {
        setTransitionIndex((prev) => prev + 1);
      } else {
        setStage('FIRST_LETTER');
      }
    }, 300);
  };

  // =========================================================================
  // SCENE 3: THE FIRST LETTER — “I REMEMBER WHEN…”
  // =========================================================================
  const nextFirstLetterPassage = () => {
    setFirstLetterOpacity(0);
    setTimeout(() => {
      if (firstLetterIndex < phase21Config.firstLetterPassages.length - 1) {
        setFirstLetterIndex((prev) => prev + 1);
        setFirstLetterOpacity(1);
      } else {
        // First Letter finished -> Transition to One-Line Message
        setStage('ONE_LINE_MESSAGE');
      }
    }, 350);
  };

  const prevFirstLetterPassage = () => {
    if (firstLetterIndex > 0) {
      setFirstLetterOpacity(0);
      setTimeout(() => {
        setFirstLetterIndex((prev) => prev - 1);
        setFirstLetterOpacity(1);
      }, 300);
    }
  };

  // =========================================================================
  // SCENE 4: THE ONE-LINE MESSAGE — A THOUGHT THAT STAYS
  // =========================================================================
  useEffect(() => {
    if (stage !== 'ONE_LINE_MESSAGE') return;

    // Sequence: Part 1 -> Part 2 -> Full thought
    const t1 = setTimeout(() => {
      setOneLineStep(0);
      setOneLineOpacity(1);
    }, 500);

    const t2 = setTimeout(() => {
      setOneLineOpacity(0);
      setTimeout(() => {
        setOneLineStep(1);
        setOneLineOpacity(1);
      }, 500);
    }, 4200);

    const t3 = setTimeout(() => {
      setOneLineOpacity(0);
      setTimeout(() => {
        setOneLineStep(2);
        setOneLineOpacity(1);
      }, 600);
    }, 8500);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [stage]);

  const advanceOneLineMessage = () => {
    if (oneLineStep < 2) {
      setOneLineStep(2);
      setOneLineOpacity(1);
    } else {
      setStage('FINAL_LETTER');
    }
  };

  // =========================================================================
  // SCENE 5: THE FINAL LETTER — “NO MATTER WHAT, YOU WERE DEAR TO ME”
  // =========================================================================
  const currentFinalPassage = phase21Config.finalLetterPassages[finalLetterIndex];

  const nextFinalLetterPassage = () => {
    // If on quote passage and haven't shown secondary yet, reveal secondary first
    if (currentFinalPassage.isQuote && quoteStep === 0) {
      setQuoteStep(1);
      return;
    }

    setFinalLetterOpacity(0);
    setTimeout(() => {
      setQuoteStep(0);
      if (finalLetterIndex < phase21Config.finalLetterPassages.length - 1) {
        setFinalLetterIndex((prev) => prev + 1);
        setFinalLetterOpacity(1);
      } else {
        // Move to farewell message
        setStage('FAREWELL_GOODBYE');
      }
    }, 400);
  };

  const prevFinalLetterPassage = () => {
    if (finalLetterIndex > 0) {
      setFinalLetterOpacity(0);
      setTimeout(() => {
        setQuoteStep(0);
        setFinalLetterIndex((prev) => prev - 1);
        setFinalLetterOpacity(1);
      }, 300);
    }
  };

  // =========================================================================
  // SCENE 6: FAREWELL GOODBYE TO THE WEBSITE
  // =========================================================================
  useEffect(() => {
    if (stage !== 'FAREWELL_GOODBYE') return;

    const fadeIn = setTimeout(() => {
      setFarewellOpacity(1);
    }, 300);

    const holdTimer = setTimeout(() => {
      setFarewellOpacity(0);
      const nextTimer = setTimeout(() => {
        if (farewellIndex < phase21Config.finalWebsiteFarewell.statements.length) {
          setFarewellIndex((prev) => prev + 1);
        } else {
          // Signature complete -> Move to Very Last Darshan
          setStage('VERY_LAST_DARSHAN');
        }
      }, 700);
      return () => clearTimeout(nextTimer);
    }, 4600);

    return () => {
      clearTimeout(fadeIn);
      clearTimeout(holdTimer);
    };
  }, [stage, farewellIndex]);

  const advanceFarewell = () => {
    setFarewellOpacity(0);
    setTimeout(() => {
      if (farewellIndex < phase21Config.finalWebsiteFarewell.statements.length) {
        setFarewellIndex((prev) => prev + 1);
      } else {
        setStage('VERY_LAST_DARSHAN');
      }
    }, 300);
  };

  // =========================================================================
  // SCENE 7: VERY LAST SCREEN — END WHERE WE BEGAN
  // =========================================================================
  useEffect(() => {
    if (stage !== 'VERY_LAST_DARSHAN') return;

    const t0 = setTimeout(() => {
      setLastScreenStep(0);
      setLastScreenOpacity(1);
    }, 500);

    const t1 = setTimeout(() => {
      setLastScreenOpacity(0);
      setTimeout(() => {
        setLastScreenStep(1);
        setLastScreenOpacity(1);
      }, 600);
    }, 4500);

    const t2 = setTimeout(() => {
      setLastScreenOpacity(0);
      setTimeout(() => {
        setLastScreenStep(2);
        setLastScreenOpacity(1);
      }, 600);
    }, 9000);

    const t3 = setTimeout(() => {
      setLastScreenOpacity(0);
      setTimeout(() => {
        setLastScreenStep(3); // Radhe Radhe
        setLastScreenOpacity(1);
      }, 700);
    }, 14500);

    // Fade to eternal black
    const t4 = setTimeout(() => {
      setBlackOverlayOpacity(1);
      setTimeout(() => {
        setStage('FADE_TO_BLACK');
      }, 2500);
    }, 22000);

    return () => {
      clearTimeout(t0);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [stage]);

  // Is navigation header allowed?
  // Only during interactive letter/reading stages, never during very last darshan or fade to black
  const showHeader =
    stage !== 'VERY_LAST_DARSHAN' &&
    stage !== 'FADE_TO_BLACK' &&
    stage !== 'OPENING_VIDEO';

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
        overflowY: stage === 'FIRST_LETTER' || stage === 'FINAL_LETTER' ? 'auto' : 'hidden',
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
          width: 'clamp(320px, 85vw, 1000px)',
          height: 'clamp(320px, 85vw, 1000px)',
          borderRadius: '50%',
          background:
            stage === 'FINAL_LETTER' || stage === 'FAREWELL_GOODBYE'
              ? 'radial-gradient(circle, rgba(251, 191, 36, 0.14) 0%, rgba(30, 27, 75, 0.35) 55%, transparent 80%)'
              : 'radial-gradient(circle, rgba(99, 102, 241, 0.12) 0%, rgba(15, 23, 42, 0.35) 55%, transparent 80%)',
          pointerEvents: 'none',
          zIndex: 1,
          transition: 'background 2s ease',
        }}
      />

      {/* =================================================================== */}
      {/* RESTRICTED DISCREET TOP NAVIGATION BAR */}
      {/* =================================================================== */}
      {showHeader && (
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
              onClick={onBackToPhase20}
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
              title="Return to Phase 20"
            >
              <ArrowLeft size={13} />
              <span>PHASE 20</span>
            </button>

            <button
              onClick={onBackToLotus}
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
              {stage === 'TRANSITION_QUIET' && 'QUIET REFLECTION'}
              {stage === 'FIRST_LETTER' && `LETTER I · ${firstLetterIndex + 1}/${phase21Config.firstLetterPassages.length}`}
              {stage === 'ONE_LINE_MESSAGE' && 'A THOUGHT THAT STAYS'}
              {stage === 'FINAL_LETTER' && `LETTER II · ${finalLetterIndex + 1}/${phase21Config.finalLetterPassages.length}`}
              {stage === 'FAREWELL_GOODBYE' && 'FAREWELL'}
            </span>
          </div>

          {/* Right: Quick Advance / Skip */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {stage === 'FIRST_LETTER' && (
              <button
                onClick={nextFirstLetterPassage}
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
                <span>NEXT</span>
                <ChevronRight size={12} />
              </button>
            )}

            {stage === 'FINAL_LETTER' && (
              <button
                onClick={nextFinalLetterPassage}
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
                <span>NEXT</span>
                <ChevronRight size={12} />
              </button>
            )}
          </div>
        </header>
      )}

      {/* =================================================================== */}
      {/* SCENE 1: OPENING — RETURN TO THE SUPREME PERSONALITY OF GODHEAD */}
      {/* =================================================================== */}
      {stage === 'OPENING_VIDEO' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            overflow: 'hidden',
            backgroundColor: '#02040A',
            zIndex: 10,
          }}
        >
          {/* Full-screen video element */}
          {!videoError ? (
            <video
              ref={videoRef}
              src={phase21Config.assets.krishnaVideo}
              playsInline
              autoPlay
              muted={isVideoMuted}
              onEnded={handleVideoEnded}
              onLoadedData={() => setVideoLoaded(true)}
              onError={() => setVideoError(true)}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                filter: 'brightness(0.9) contrast(1.05)',
                transition: 'opacity 1s ease',
                opacity: videoLoaded ? 1 : 0,
              }}
            />
          ) : (
            // Graceful fallback to Krishna image with Ken Burns push if video unavailable
            <div
              style={{
                position: 'absolute',
                inset: 0,
                backgroundImage: `url(${phase21Config.assets.krishnaFallbackImage})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center 28%',
                transform: 'scale(1.04)',
                animation: 'kenBurnsSlow 30s ease-in-out infinite alternate',
                filter: 'brightness(0.9) contrast(1.05)',
              }}
            />
          )}

          {/* Vignette Gradients for Text Contrast */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'radial-gradient(circle at center, rgba(2, 4, 10, 0.25) 0%, rgba(2, 4, 10, 0.75) 75%, rgba(2, 4, 10, 0.95) 100%)',
              pointerEvents: 'none',
            }}
          />

          {/* Top Bar for Opening: Discreet Unmute & Skip */}
          <div
            style={{
              position: 'absolute',
              top: 'max(16px, env(safe-area-inset-top, 16px))',
              left: 0,
              right: 0,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '0 20px',
              zIndex: 30,
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '5px 12px',
                borderRadius: '999px',
                background: 'rgba(2, 4, 10, 0.75)',
                border: '1px solid rgba(251, 191, 36, 0.3)',
                color: '#FDE68A',
                fontSize: '10px',
                fontWeight: 700,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                fontFamily: "'Space Grotesk', monospace",
                backdropFilter: 'blur(10px)',
              }}
            >
              <Feather size={12} color="#F59E0B" />
              <span>PHASE 21 · THE FINAL CHAPTER</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {!videoError && (
                <button
                  onClick={toggleVideoSound}
                  style={{
                    background: 'rgba(2, 4, 10, 0.75)',
                    border: '1px solid rgba(251, 191, 36, 0.3)',
                    color: isVideoMuted ? '#94A3B8' : '#FDE68A',
                    borderRadius: '8px',
                    padding: '6px 10px',
                    fontSize: '11px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    backdropFilter: 'blur(10px)',
                    transition: 'all 0.2s ease',
                  }}
                  title={isVideoMuted ? 'Unmute video audio' : 'Mute video audio'}
                >
                  {isVideoMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
                  <span style={{ fontSize: '10px' }}>{isVideoMuted ? 'UNMUTE' : 'AUDIO'}</span>
                </button>
              )}

              <button
                onClick={handleVideoEnded}
                style={{
                  background: 'rgba(2, 4, 10, 0.75)',
                  border: '1px solid rgba(148, 163, 184, 0.25)',
                  color: '#CBD5E1',
                  borderRadius: '8px',
                  padding: '6px 12px',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  backdropFilter: 'blur(10px)',
                }}
              >
                <span>SKIP</span>
                <ChevronRight size={13} />
              </button>
            </div>
          </div>

          {/* Devotional Lines Overlay */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              padding: '24px',
              textAlign: 'center',
              zIndex: 20,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                maxWidth: '820px',
                width: '100%',
                opacity: openingLineOpacity,
                transform: `translateY(${openingLineOpacity === 1 ? '0px' : '15px'})`,
                transition: 'all 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <h2
                style={{
                  fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                  fontSize: 'clamp(26px, 6vw, 48px)',
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  lineHeight: 1.35,
                  color: '#FFFBEB',
                  margin: 0,
                  textShadow:
                    '0 0 40px rgba(251, 191, 36, 0.5), 0 2px 20px rgba(0, 0, 0, 0.95)',
                }}
              >
                {phase21Config.openingVideoLines[openingLineIndex]}
              </h2>
            </div>
          </div>

          {/* Bottom Prompt */}
          <div
            style={{
              position: 'absolute',
              bottom: 'max(24px, env(safe-area-inset-bottom, 24px))',
              left: 0,
              right: 0,
              textAlign: 'center',
              zIndex: 20,
              pointerEvents: 'none',
            }}
          >
            <p
              style={{
                fontSize: '11px',
                color: 'rgba(253, 230, 138, 0.7)',
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                margin: 0,
                fontFamily: "'Space Grotesk', monospace",
              }}
            >
              Listening to the natural completion of His presence
            </p>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SCENE 2: THE TRANSITION — WHEN WORDS BECOME QUIET */}
      {/* =================================================================== */}
      {stage === 'TRANSITION_QUIET' && (
        <div
          onClick={advanceTransition}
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
            backgroundColor: '#02040A',
          }}
        >
          <div
            style={{
              maxWidth: '780px',
              width: '100%',
              opacity: transitionOpacity,
              transform: `translateY(${transitionOpacity === 1 ? '0px' : '12px'})`,
              transition: 'all 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 14px',
                borderRadius: '999px',
                background: 'rgba(251, 191, 36, 0.08)',
                border: '1px solid rgba(251, 191, 36, 0.25)',
                color: '#FDE68A',
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                marginBottom: '24px',
                fontFamily: "'Space Grotesk', monospace",
              }}
            >
              <Sparkles size={12} color="#F59E0B" />
              <span>WHEN WORDS BECOME QUIET</span>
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
                textShadow: '0 0 45px rgba(251, 191, 36, 0.45)',
              }}
            >
              {phase21Config.transitionLines[transitionIndex]}
            </h1>
          </div>

          <p
            style={{
              position: 'absolute',
              bottom: 'max(36px, env(safe-area-inset-bottom, 36px))',
              fontSize: '11px',
              color: '#64748B',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              fontFamily: "'Space Grotesk', monospace",
            }}
          >
            Tap anywhere to proceed
          </p>
        </div>
      )}

      {/* =================================================================== */}
      {/* SCENE 3: THE FIRST LETTER — “I REMEMBER WHEN…” */}
      {/* =================================================================== */}
      {stage === 'FIRST_LETTER' && (
        <div
          style={{
            minHeight: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: 'max(90px, 12vh) 20px max(80px, env(safe-area-inset-bottom, 80px)) 20px',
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
              padding: 'clamp(28px, 6vw, 48px)',
              boxShadow:
                '0 25px 60px rgba(0, 0, 0, 0.85), inset 0 0 30px rgba(251, 191, 36, 0.08)',
              backdropFilter: 'blur(16px)',
              marginBottom: '32px',
              opacity: firstLetterOpacity,
              transform: `translateY(${firstLetterOpacity === 1 ? '0px' : '15px'})`,
              transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {/* Header Badge */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '24px',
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
                <span>
                  {phase21Config.firstLetterPassages[firstLetterIndex].label || 'I REMEMBER WHEN…'}
                </span>
              </div>

              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 800,
                  color: '#94A3B8',
                  fontFamily: "'Space Grotesk', monospace",
                  letterSpacing: '0.08em',
                }}
              >
                {String(firstLetterIndex + 1).padStart(2, '0')} /{' '}
                {String(phase21Config.firstLetterPassages.length).padStart(2, '0')}
              </span>
            </div>

            {/* Letter Passage Content */}
            <p
              style={{
                fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                fontSize: 'clamp(22px, 5vw, 32px)',
                fontWeight: 600,
                lineHeight: 1.65,
                color: phase21Config.firstLetterPassages[firstLetterIndex].isKeyPause
                  ? '#FEF08A'
                  : phase21Config.firstLetterPassages[firstLetterIndex].isConclusion
                  ? '#FFFBEB'
                  : '#E2E8F0',
                margin: '0 0 24px 0',
                textShadow: phase21Config.firstLetterPassages[firstLetterIndex].isConclusion
                  ? '0 0 35px rgba(251, 191, 36, 0.4)'
                  : 'none',
              }}
            >
              {phase21Config.firstLetterPassages[firstLetterIndex].text}
            </p>

            {/* Subtle Divider */}
            <div
              style={{
                width: '100%',
                height: '1px',
                background: 'linear-gradient(90deg, transparent, rgba(251, 191, 36, 0.3), transparent)',
                margin: '28px 0 20px 0',
              }}
            />

            {/* Controls */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px',
              }}
            >
              <button
                onClick={prevFirstLetterPassage}
                disabled={firstLetterIndex === 0}
                style={{
                  background: 'transparent',
                  border: '1px solid rgba(148, 163, 184, 0.2)',
                  color: firstLetterIndex === 0 ? '#475569' : '#CBD5E1',
                  borderRadius: '999px',
                  padding: '9px 18px',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: firstLetterIndex === 0 ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontFamily: "'Space Grotesk', sans-serif",
                }}
              >
                <ChevronLeft size={13} />
                <span>PREVIOUS</span>
              </button>

              <button
                onClick={nextFirstLetterPassage}
                style={{
                  background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
                  border: 'none',
                  color: '#0F172A',
                  borderRadius: '999px',
                  padding: '11px 26px',
                  fontSize: '12px',
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  boxShadow: '0 0 25px rgba(245, 158, 11, 0.4)',
                  fontFamily: "'Space Grotesk', sans-serif",
                  transition: 'all 0.2s ease',
                }}
              >
                <span>
                  {firstLetterIndex < phase21Config.firstLetterPassages.length - 1
                    ? 'CONTINUE'
                    : 'A THOUGHT THAT STAYS →'}
                </span>
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SCENE 4: THE ONE-LINE MESSAGE — A THOUGHT THAT STAYS */}
      {/* =================================================================== */}
      {stage === 'ONE_LINE_MESSAGE' && (
        <div
          onClick={advanceOneLineMessage}
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '28px',
            textAlign: 'center',
            zIndex: 10,
            cursor: 'pointer',
            backgroundColor: '#02040A',
          }}
        >
          <div
            style={{
              maxWidth: '820px',
              width: '100%',
              opacity: oneLineOpacity,
              transform: `translateY(${oneLineOpacity === 1 ? '0px' : '15px'})`,
              transition: 'all 0.9s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 14px',
                borderRadius: '999px',
                background: 'rgba(251, 191, 36, 0.08)',
                border: '1px solid rgba(251, 191, 36, 0.25)',
                color: '#FDE68A',
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                marginBottom: '28px',
                fontFamily: "'Space Grotesk', monospace",
              }}
            >
              <Sparkles size={12} color="#F59E0B" />
              <span>A THOUGHT THAT STAYS</span>
            </div>

            {oneLineStep === 0 && (
              <h2
                style={{
                  fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                  fontSize: 'clamp(28px, 6vw, 48px)',
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  lineHeight: 1.4,
                  color: '#FFFBEB',
                  margin: 0,
                  textShadow: '0 0 35px rgba(251, 191, 36, 0.4)',
                }}
              >
                {phase21Config.oneLineMessage.part1}
              </h2>
            )}

            {oneLineStep === 1 && (
              <h2
                style={{
                  fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                  fontSize: 'clamp(28px, 6vw, 48px)',
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  lineHeight: 1.4,
                  color: '#FEF08A',
                  margin: 0,
                  textShadow: '0 0 35px rgba(251, 191, 36, 0.4)',
                }}
              >
                {phase21Config.oneLineMessage.part2}
              </h2>
            )}

            {oneLineStep === 2 && (
              <h2
                style={{
                  fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                  fontSize: 'clamp(24px, 5.2vw, 38px)',
                  fontWeight: 600,
                  fontStyle: 'italic',
                  lineHeight: 1.6,
                  color: '#FEF3C7',
                  margin: 0,
                  textShadow: '0 0 40px rgba(251, 191, 36, 0.45)',
                }}
              >
                {phase21Config.oneLineMessage.fullThought}
              </h2>
            )}
          </div>

          <p
            style={{
              position: 'absolute',
              bottom: 'max(36px, env(safe-area-inset-bottom, 36px))',
              fontSize: '11px',
              color: '#64748B',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              fontFamily: "'Space Grotesk', monospace",
            }}
          >
            {oneLineStep < 2 ? 'Listening quietly...' : 'Tap anywhere to read the closing letter'}
          </p>
        </div>
      )}

      {/* =================================================================== */}
      {/* SCENE 5: THE FINAL LETTER — “NO MATTER WHAT, YOU WERE DEAR TO ME” */}
      {/* =================================================================== */}
      {stage === 'FINAL_LETTER' && (
        <div
          style={{
            minHeight: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: 'max(90px, 12vh) 20px max(80px, env(safe-area-inset-bottom, 80px)) 20px',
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
              background: 'rgba(20, 24, 45, 0.88)',
              border: currentFinalPassage.isPeak
                ? '1px solid rgba(251, 191, 36, 0.6)'
                : '1px solid rgba(251, 191, 36, 0.35)',
              padding: 'clamp(28px, 6vw, 48px)',
              boxShadow: currentFinalPassage.isPeak
                ? '0 25px 70px rgba(0, 0, 0, 0.9), 0 0 40px rgba(251, 191, 36, 0.2)'
                : '0 25px 60px rgba(0, 0, 0, 0.85), inset 0 0 30px rgba(251, 191, 36, 0.08)',
              backdropFilter: 'blur(16px)',
              marginBottom: '32px',
              opacity: finalLetterOpacity,
              transform: `translateY(${finalLetterOpacity === 1 ? '0px' : '15px'})`,
              transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {/* Header Badge */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '24px',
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
                  background: 'rgba(251, 191, 36, 0.12)',
                  border: '1px solid rgba(251, 191, 36, 0.4)',
                  color: '#FDE68A',
                  fontSize: '11px',
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  fontFamily: "'Space Grotesk', monospace",
                }}
              >
                <Heart size={12} color="#F59E0B" />
                <span>{currentFinalPassage.label || 'NO MATTER WHAT'}</span>
              </div>

              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 800,
                  color: '#94A3B8',
                  fontFamily: "'Space Grotesk', monospace",
                  letterSpacing: '0.08em',
                }}
              >
                {String(finalLetterIndex + 1).padStart(2, '0')} /{' '}
                {String(phase21Config.finalLetterPassages.length).padStart(2, '0')}
              </span>
            </div>

            {/* Passage Text */}
            <div style={{ marginBottom: '24px' }}>
              <p
                style={{
                  fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                  fontSize: currentFinalPassage.isPeak
                    ? 'clamp(24px, 5.5vw, 34px)'
                    : 'clamp(22px, 5vw, 30px)',
                  fontWeight: currentFinalPassage.isPeak ? 700 : 600,
                  lineHeight: 1.65,
                  color: currentFinalPassage.isPeak
                    ? '#FFFBEB'
                    : currentFinalPassage.isPromise
                    ? '#FEF3C7'
                    : '#E2E8F0',
                  margin: '0 0 16px 0',
                  textShadow: currentFinalPassage.isPeak
                    ? '0 0 35px rgba(251, 191, 36, 0.5)'
                    : 'none',
                }}
              >
                {currentFinalPassage.text}
              </p>

              {/* Secondary line for Quotation passage */}
              {currentFinalPassage.isQuote && quoteStep === 1 && (
                <p
                  style={{
                    fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                    fontSize: 'clamp(22px, 5vw, 30px)',
                    fontWeight: 600,
                    lineHeight: 1.65,
                    color: '#FEF08A',
                    margin: '16px 0 0 0',
                    animation: 'fadeInUp 0.5s ease-out',
                  }}
                >
                  {currentFinalPassage.quoteSecondary}
                </p>
              )}
            </div>

            {/* Subtle Divider */}
            <div
              style={{
                width: '100%',
                height: '1px',
                background: 'linear-gradient(90deg, transparent, rgba(251, 191, 36, 0.3), transparent)',
                margin: '28px 0 20px 0',
              }}
            />

            {/* Controls */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px',
              }}
            >
              <button
                onClick={prevFinalLetterPassage}
                disabled={finalLetterIndex === 0}
                style={{
                  background: 'transparent',
                  border: '1px solid rgba(148, 163, 184, 0.2)',
                  color: finalLetterIndex === 0 ? '#475569' : '#CBD5E1',
                  borderRadius: '999px',
                  padding: '9px 18px',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: finalLetterIndex === 0 ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontFamily: "'Space Grotesk', sans-serif",
                }}
              >
                <ChevronLeft size={13} />
                <span>PREVIOUS</span>
              </button>

              <button
                onClick={nextFinalLetterPassage}
                style={{
                  background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
                  border: 'none',
                  color: '#0F172A',
                  borderRadius: '999px',
                  padding: '11px 26px',
                  fontSize: '12px',
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  boxShadow: '0 0 25px rgba(245, 158, 11, 0.4)',
                  fontFamily: "'Space Grotesk', sans-serif",
                  transition: 'all 0.2s ease',
                }}
              >
                <span>
                  {currentFinalPassage.isQuote && quoteStep === 0
                    ? 'READ ON'
                    : finalLetterIndex < phase21Config.finalLetterPassages.length - 1
                    ? 'CONTINUE'
                    : 'FINAL FAREWELL →'}
                </span>
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SCENE 6: FAREWELL GOODBYE TO THE WEBSITE */}
      {/* =================================================================== */}
      {stage === 'FAREWELL_GOODBYE' && (
        <div
          onClick={advanceFarewell}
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
            backgroundColor: '#02040A',
          }}
        >
          <div
            style={{
              maxWidth: '800px',
              width: '100%',
              opacity: farewellOpacity,
              transform: `translateY(${farewellOpacity === 1 ? '0px' : '12px'})`,
              transition: 'all 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {farewellIndex < phase21Config.finalWebsiteFarewell.statements.length ? (
              <>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '6px 14px',
                    borderRadius: '999px',
                    background: 'rgba(251, 191, 36, 0.08)',
                    border: '1px solid rgba(251, 191, 36, 0.25)',
                    color: '#FDE68A',
                    fontSize: '11px',
                    fontWeight: 700,
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    marginBottom: '28px',
                    fontFamily: "'Space Grotesk', monospace",
                  }}
                >
                  <Feather size={12} color="#F59E0B" />
                  <span>A FINAL GOODBYE</span>
                </div>

                <h1
                  style={{
                    fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                    fontSize: 'clamp(26px, 5.5vw, 44px)',
                    fontWeight: 600,
                    lineHeight: 1.5,
                    color: '#FFFBEB',
                    margin: 0,
                    textShadow: '0 0 35px rgba(251, 191, 36, 0.35)',
                  }}
                >
                  {phase21Config.finalWebsiteFarewell.statements[farewellIndex]}
                </h1>
              </>
            ) : (
              // Final Signature Screen
              <div>
                <p
                  style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    fontSize: 'clamp(18px, 4vw, 24px)',
                    fontWeight: 600,
                    fontStyle: 'italic',
                    color: '#FDE68A',
                    marginBottom: '24px',
                  }}
                >
                  {phase21Config.finalWebsiteFarewell.signatureIntro}
                </p>

                <h1
                  style={{
                    fontFamily: "'Caveat', cursive",
                    fontSize: 'clamp(42px, 8vw, 68px)',
                    fontWeight: 700,
                    color: '#FFFBEB',
                    margin: '0 0 32px 0',
                    textShadow: '0 0 45px rgba(251, 191, 36, 0.55)',
                  }}
                >
                  {phase21Config.finalWebsiteFarewell.signatureName}
                </h1>
              </div>
            )}
          </div>

          <p
            style={{
              position: 'absolute',
              bottom: 'max(36px, env(safe-area-inset-bottom, 36px))',
              fontSize: '11px',
              color: '#64748B',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              fontFamily: "'Space Grotesk', monospace",
            }}
          >
            Tap anywhere to continue
          </p>
        </div>
      )}

      {/* =================================================================== */}
      {/* SCENE 7: THE VERY LAST SCREEN — END WHERE WE BEGAN */}
      {/* =================================================================== */}
      {(stage === 'VERY_LAST_DARSHAN' || stage === 'FADE_TO_BLACK') && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            overflow: 'hidden',
            backgroundColor: '#02040A',
            zIndex: 50,
          }}
        >
          {/* Subtle Divine Krishna visual in the background */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `url(${phase21Config.assets.krishnaFallbackImage})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center 28%',
              transform: 'scale(1.05)',
              animation: 'kenBurnsSlow 35s ease-in-out infinite alternate',
              filter: 'brightness(0.65) contrast(1.1)',
            }}
          />

          {/* Golden radial aura */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'radial-gradient(circle at center, rgba(2, 4, 10, 0.45) 0%, rgba(2, 4, 10, 0.85) 75%, #02040A 100%)',
            }}
          />

          {/* Central Sacred Text */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              padding: '24px',
              textAlign: 'center',
              zIndex: 60,
            }}
          >
            <div
              style={{
                maxWidth: '780px',
                width: '100%',
                opacity: lastScreenOpacity,
                transform: `translateY(${lastScreenOpacity === 1 ? '0px' : '15px'})`,
                transition: 'all 1.2s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              {lastScreenStep === 0 && (
                <h1
                  style={{
                    fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                    fontSize: 'clamp(28px, 6.5vw, 54px)',
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    lineHeight: 1.35,
                    color: '#FFFBEB',
                    margin: 0,
                    textShadow: '0 0 50px rgba(251, 191, 36, 0.6)',
                  }}
                >
                  {phase21Config.veryLastScreen.blessing}
                </h1>
              )}

              {lastScreenStep === 1 && (
                <h1
                  style={{
                    fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                    fontSize: 'clamp(26px, 6vw, 48px)',
                    fontWeight: 700,
                    letterSpacing: '0.05em',
                    lineHeight: 1.4,
                    color: '#FEF08A',
                    margin: 0,
                    textShadow: '0 0 45px rgba(251, 191, 36, 0.5)',
                  }}
                >
                  {phase21Config.veryLastScreen.future1}
                </h1>
              )}

              {lastScreenStep === 2 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <h1
                    style={{
                      fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                      fontSize: 'clamp(24px, 5.5vw, 42px)',
                      fontWeight: 600,
                      lineHeight: 1.45,
                      color: '#FFFBEB',
                      margin: 0,
                    }}
                  >
                    {phase21Config.veryLastScreen.future2}
                  </h1>

                  <div
                    style={{
                      marginTop: '16px',
                      paddingTop: '20px',
                      borderTop: '1px solid rgba(251, 191, 36, 0.2)',
                    }}
                  >
                    <p
                      style={{
                        fontFamily: "'Cormorant Garamond', serif",
                        fontSize: 'clamp(20px, 4.5vw, 30px)',
                        fontWeight: 700,
                        color: '#FDE68A',
                        margin: '0 0 8px 0',
                      }}
                    >
                      {phase21Config.veryLastScreen.storyEnds}
                    </p>
                    <p
                      style={{
                        fontFamily: "'Cormorant Garamond', serif",
                        fontSize: 'clamp(18px, 4vw, 26px)',
                        fontStyle: 'italic',
                        color: '#CBD5E1',
                        margin: 0,
                      }}
                    >
                      {phase21Config.veryLastScreen.wishesRemain}
                    </p>
                  </div>
                </div>
              )}

              {lastScreenStep === 3 && (
                <div>
                  <h1
                    style={{
                      fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                      fontSize: 'clamp(44px, 11vw, 84px)',
                      fontWeight: 700,
                      letterSpacing: '0.12em',
                      color: '#FFFBEB',
                      margin: 0,
                      textShadow:
                        '0 0 60px rgba(251, 191, 36, 0.8), 0 0 30px rgba(251, 191, 36, 0.4)',
                    }}
                  >
                    {phase21Config.veryLastScreen.radheRadhe}
                  </h1>
                </div>
              )}
            </div>
          </div>

          {/* Fade to Black Full Screen Overlay */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: '#000000',
              opacity: blackOverlayOpacity,
              transition: 'opacity 2.5s ease-in-out',
              pointerEvents: blackOverlayOpacity === 1 ? 'auto' : 'none',
              zIndex: 70,
            }}
          />
        </div>
      )}
    </div>
  );
};
