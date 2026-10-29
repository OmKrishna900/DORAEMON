import React, { useState, useEffect, useRef } from 'react';

interface ClassifiedIncidentScreenProps {
  onProceedToPhase9: () => void;
  onBackToPhase7: () => void;
  onBackToLotus: () => void;
}

type CinematicScene =
  | 'AMBIENT_EMERGENCE'     // 0: Deep obsidian darkness slowly awakens
  | 'LABEL_ARCHIVE'         // 1: Small refined label "HIPPOPOTAMUS ARCHIVE"
  | 'SCENE_1_LOOK'          // 2: "OH... LOOK WHAT WE HAVE HERE."
  | 'SCENE_2_REMEMBER'      // 3: "YOU REMEMBER THIS, DON'T YOU?" (shifts to cool violet)
  | 'SCENE_3_WAY_BACK'      // 4: "SOME MEMORIES HAVE A WAY OF FINDING THEIR WAY BACK." (light sweep)
  | 'SCENE_4_HISTORY'       // 5: "AND THIS ONE HAS A LITTLE HISTORY." -> "RETRIEVING A MEMORY YOU MIGHT RECOGNIZE."
  | 'PRE_PHOTO_PAUSE'       // 6: Deliberate stillness, center light source wakes up
  | 'PHOTO_FRAME_FORMING'   // 7: Thin outline forms, single delicate scan line
  | 'PHOTO_REVEALED';       // 8: Photo emerges, ordinary stationary caption, final commentary & next button

export const ClassifiedIncidentScreen: React.FC<ClassifiedIncidentScreenProps> = ({
  onProceedToPhase9,
  onBackToPhase7,
  onBackToLotus,
}) => {
  const [scene, setScene] = useState<CinematicScene>('AMBIENT_EMERGENCE');

  // Typing state for Scene 1
  const [typedScene1, setTypedScene1] = useState<string>('');
  // Scene 4 two-part reveal
  const [showScene4SecondLine, setShowScene4SecondLine] = useState<boolean>(false);

  // Fade out state for sentence transitions
  const [isFadingOut, setIsFadingOut] = useState<boolean>(false);

  // Double-tap navigation guard
  const [isNavigating, setIsNavigating] = useState<boolean>(false);

  const timersRef = useRef<number[]>([]);

  const registerTimeout = (fn: () => void, ms: number) => {
    const t = window.setTimeout(fn, ms);
    timersRef.current.push(t);
    return t;
  };

  const clearAllTimers = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  };

  // Instant skip to revealed photo for immediate interaction or testing
  const handleSkipIntro = () => {
    clearAllTimers();
    setIsFadingOut(false);
    setScene('PHOTO_REVEALED');
  };

  // Orchestrate the luxury cinematic sequence
  useEffect(() => {
    // 0. Ambient emergence for 700ms
    registerTimeout(() => {
      // 1. Reveal small label: "HIPPOPOTAMUS ARCHIVE"
      setScene('LABEL_ARCHIVE');

      // Hold label for 1400ms, then fade out
      registerTimeout(() => {
        setIsFadingOut(true);

        registerTimeout(() => {
          setIsFadingOut(false);
          // 2. Scene 1: "OH... LOOK WHAT WE HAVE HERE."
          setScene('SCENE_1_LOOK');

          const s1Text = 'OH... LOOK WHAT WE HAVE HERE.';
          let charIdx = 0;
          const t1 = window.setInterval(() => {
            charIdx++;
            setTypedScene1(s1Text.slice(0, charIdx));
            if (charIdx >= s1Text.length) {
              window.clearInterval(t1);

              // Hold sentence in sharp focus for 1600ms, then dissolve
              registerTimeout(() => {
                setIsFadingOut(true);

                registerTimeout(() => {
                  setIsFadingOut(false);
                  // 3. Scene 2: "YOU REMEMBER THIS, DON'T YOU?" (cool violet lighting shift)
                  setScene('SCENE_2_REMEMBER');

                  // Hold Scene 2 for 2100ms, then fade away
                  registerTimeout(() => {
                    setIsFadingOut(true);

                    registerTimeout(() => {
                      setIsFadingOut(false);
                      // 4. Scene 3: "SOME MEMORIES HAVE A WAY OF FINDING THEIR WAY BACK."
                      setScene('SCENE_3_WAY_BACK');

                      // Hold Scene 3 for 2400ms, then fade away
                      registerTimeout(() => {
                        setIsFadingOut(true);

                        registerTimeout(() => {
                          setIsFadingOut(false);
                          // 5. Scene 4: "AND THIS ONE HAS A LITTLE HISTORY."
                          setScene('SCENE_4_HISTORY');

                          // After 1400ms, reveal second line: "RETRIEVING A MEMORY YOU MIGHT RECOGNIZE."
                          registerTimeout(() => {
                            setShowScene4SecondLine(true);

                            // Hold both lines for 1800ms, then dissolve
                            registerTimeout(() => {
                              setIsFadingOut(true);

                              registerTimeout(() => {
                                setIsFadingOut(false);
                                // 6. Pre-photo pause: deliberate silence (600ms)
                                setScene('PRE_PHOTO_PAUSE');

                                registerTimeout(() => {
                                  // 7. Outline forms & scan line travels once (1100ms)
                                  setScene('PHOTO_FRAME_FORMING');

                                  registerTimeout(() => {
                                    // 8. Photo fully revealed with ordinary stationary caption & controls
                                    setScene('PHOTO_REVEALED');
                                  }, 1100);
                                }, 650);
                              }, 650);
                            }, 1800);
                          }, 1400);
                        }, 650);
                      }, 2400);
                    }, 650);
                  }, 2100);
                }, 650);
              }, 1600);
            }
          }, 32);
        }, 650);
      }, 1400);
    }, 700);

    return () => {
      clearAllTimers();
    };
  }, []);

  // Safe navigation to Phase 9
  const handleProceed = () => {
    if (isNavigating) return;
    setIsNavigating(true);
    onProceedToPhase9();
  };

  // Dynamic atmospheric gradient based on scene
  const getAtmosphereBackground = () => {
    switch (scene) {
      case 'SCENE_2_REMEMBER':
        // Cool violet shift
        return 'radial-gradient(ellipse at 50% 45%, rgba(139, 92, 255, 0.1) 0%, rgba(49, 91, 255, 0.04) 50%, #030306 85%)';
      case 'SCENE_3_WAY_BACK':
        // Deepening indigo
        return 'radial-gradient(ellipse at 50% 50%, rgba(49, 91, 255, 0.12) 0%, rgba(30, 27, 75, 0.06) 55%, #030306 90%)';
      case 'SCENE_4_HISTORY':
      case 'PRE_PHOTO_PAUSE':
      case 'PHOTO_FRAME_FORMING':
        // Focused central illumination
        return 'radial-gradient(circle at 50% 48%, rgba(99, 102, 241, 0.14) 0%, rgba(49, 91, 255, 0.05) 50%, #030306 85%)';
      case 'PHOTO_REVEALED':
        // Refined gallery spotlight
        return 'radial-gradient(ellipse at 50% 40%, rgba(139, 92, 255, 0.11) 0%, rgba(49, 91, 255, 0.05) 55%, #030306 90%)';
      default:
        // Ambient emergence & Scene 1
        return 'radial-gradient(ellipse at 50% 45%, rgba(79, 70, 229, 0.08) 0%, rgba(30, 58, 138, 0.03) 60%, #030306 90%)';
    }
  };

  const isIntroPlaying = scene !== 'PHOTO_REVEALED';

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: '100%',
        backgroundColor: '#030306',
        color: '#FFFFFF',
        fontFamily: "'Space Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        overflowX: 'hidden',
        overflowY: 'auto',
        WebkitOverflowScrolling: 'touch',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
        transition: 'background 1.4s cubic-bezier(0.16, 1, 0.3, 1)',
        background: getAtmosphereBackground(),
      }}
    >
      {/* Subtle Central Light Sweep in Scene 3 */}
      {scene === 'SCENE_3_WAY_BACK' && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background:
              'linear-gradient(90deg, transparent 0%, rgba(139, 92, 255, 0.08) 50%, transparent 100%)',
            pointerEvents: 'none',
            zIndex: 1,
            animation: 'subtleSweepSlow 3.2s cubic-bezier(0.4, 0, 0.2, 1) infinite',
          }}
        />
      )}

      {/* Top Refined Utility Bar */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: 'max(12px, env(safe-area-inset-top, 12px)) 20px 10px 20px',
          background: 'rgba(3, 3, 6, 0.85)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
          boxSizing: 'border-box',
          width: '100%',
        }}
      >
        <button
          onClick={onBackToPhase7}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'transparent',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            borderRadius: '6px',
            color: 'rgba(255, 255, 255, 0.75)',
            fontSize: '11px',
            fontWeight: 600,
            letterSpacing: '1px',
            padding: '6px 12px',
            minHeight: '34px',
            cursor: 'pointer',
            touchAction: 'manipulation',
            transition: 'all 0.2s ease',
          }}
          aria-label="Back to Phase 7"
        >
          ← PHASE 7
        </button>

        <div
          style={{
            fontSize: '10px',
            letterSpacing: '2.5px',
            color: 'rgba(255, 255, 255, 0.45)',
            fontWeight: 700,
            textTransform: 'uppercase',
          }}
        >
          FILE // 008
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {isIntroPlaying && (
            <button
              onClick={handleSkipIntro}
              style={{
                background: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '6px',
                color: 'rgba(255, 255, 255, 0.8)',
                fontSize: '10px',
                fontWeight: 600,
                letterSpacing: '1px',
                padding: '6px 10px',
                minHeight: '34px',
                cursor: 'pointer',
                touchAction: 'manipulation',
              }}
              title="Skip intro to photograph"
            >
              SKIP ⏭
            </button>
          )}

          <button
            onClick={onBackToLotus}
            style={{
              background: 'transparent',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '6px',
              color: 'rgba(255, 255, 255, 0.55)',
              fontSize: '11px',
              padding: '6px 10px',
              minHeight: '34px',
              cursor: 'pointer',
              touchAction: 'manipulation',
            }}
            aria-label="Back to Lotus opening screen"
          >
            🌸
          </button>
        </div>
      </header>

      {/* Main Experience Container */}
      <main
        style={{
          position: 'relative',
          zIndex: 10,
          flex: 1,
          width: '100%',
          maxWidth: '540px',
          margin: '0 auto',
          padding: '24px 20px max(40px, env(safe-area-inset-bottom, 40px)) 20px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: isIntroPlaying ? 'center' : 'flex-start',
          boxSizing: 'border-box',
          minHeight: isIntroPlaying ? 'calc(100vh - 70px)' : 'auto',
        }}
      >
        {/* ========================================================================= */}
        {/* CINEMATIC INTRODUCTORY SEQUENCE (Sentence-by-Sentence Directed Reveal)   */}
        {/* ========================================================================= */}
        {isIntroPlaying && (
          <div
            style={{
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: '30px 10px',
              boxSizing: 'border-box',
              minHeight: '260px',
            }}
          >
            {/* 1. Small Elegant Label: HIPPOPOTAMUS ARCHIVE */}
            {scene === 'LABEL_ARCHIVE' && (
              <div
                style={{
                  fontSize: '11px',
                  letterSpacing: '4px',
                  fontWeight: 700,
                  color: 'rgba(255, 217, 138, 0.9)',
                  textTransform: 'uppercase',
                  opacity: isFadingOut ? 0 : 1,
                  transform: isFadingOut ? 'translateY(-6px)' : 'translateY(0)',
                  transition: 'opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1), transform 0.65s ease',
                  textShadow: '0 0 16px rgba(255, 217, 138, 0.4)',
                }}
              >
                HIPPOPOTAMUS ARCHIVE
              </div>
            )}

            {/* 2. Scene 1 — The Unexpected Opening */}
            {scene === 'SCENE_1_LOOK' && (
              <h1
                style={{
                  fontSize: 'clamp(1.35rem, 5.5vw, 1.85rem)',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  color: '#FFFFFF',
                  margin: 0,
                  lineHeight: '1.45',
                  textTransform: 'uppercase',
                  opacity: isFadingOut ? 0 : 1,
                  transform: isFadingOut ? 'translateY(-8px) scale(0.98)' : 'translateY(0) scale(1)',
                  transition: 'opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1), transform 0.65s ease',
                  textShadow: '0 0 25px rgba(255, 255, 255, 0.35)',
                }}
              >
                <span>{typedScene1}</span>
                <span
                  style={{
                    display: 'inline-block',
                    width: '6px',
                    height: '18px',
                    backgroundColor: '#8B5CFF',
                    marginLeft: '6px',
                    verticalAlign: 'middle',
                    animation: 'terminalBlink 0.75s infinite',
                  }}
                />
              </h1>
            )}

            {/* 3. Scene 2 — The Reminder */}
            {scene === 'SCENE_2_REMEMBER' && (
              <h2
                style={{
                  fontSize: 'clamp(1.35rem, 5.5vw, 1.85rem)',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  color: '#FFFFFF',
                  margin: 0,
                  lineHeight: '1.45',
                  textTransform: 'uppercase',
                  opacity: isFadingOut ? 0 : 1,
                  transform: isFadingOut ? 'translateY(-8px)' : 'translateY(0)',
                  transition: 'opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1), transform 0.65s ease',
                  textShadow: '0 0 25px rgba(139, 92, 255, 0.45)',
                  animation: 'cinematicFadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                YOU REMEMBER THIS, DON'T YOU?
              </h2>
            )}

            {/* 4. Scene 3 — The Suspense */}
            {scene === 'SCENE_3_WAY_BACK' && (
              <p
                style={{
                  fontSize: 'clamp(1.2rem, 4.8vw, 1.65rem)',
                  fontWeight: 600,
                  letterSpacing: '0.06em',
                  color: 'rgba(255, 255, 255, 0.95)',
                  margin: 0,
                  lineHeight: '1.55',
                  textTransform: 'uppercase',
                  opacity: isFadingOut ? 0 : 1,
                  transform: isFadingOut ? 'translateY(-8px)' : 'translateY(0)',
                  transition: 'opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1), transform 0.65s ease',
                  textShadow: '0 0 30px rgba(99, 102, 241, 0.4)',
                  animation: 'cinematicFadeIn 0.9s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                SOME MEMORIES HAVE A WAY OF FINDING THEIR WAY BACK.
              </p>
            )}

            {/* 5. Scene 4 — The Personal Reveal */}
            {scene === 'SCENE_4_HISTORY' && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  alignItems: 'center',
                  opacity: isFadingOut ? 0 : 1,
                  transform: isFadingOut ? 'translateY(-8px)' : 'translateY(0)',
                  transition: 'opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1), transform 0.65s ease',
                }}
              >
                <div
                  style={{
                    fontSize: 'clamp(1.2rem, 5vw, 1.65rem)',
                    fontWeight: 700,
                    letterSpacing: '0.07em',
                    color: '#FFFFFF',
                    textTransform: 'uppercase',
                    lineHeight: '1.45',
                    animation: 'cinematicFadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  AND THIS ONE HAS A LITTLE HISTORY.
                </div>

                {showScene4SecondLine && (
                  <div
                    style={{
                      fontSize: 'clamp(0.95rem, 3.8vw, 1.15rem)',
                      fontWeight: 600,
                      letterSpacing: '0.12em',
                      color: 'rgba(255, 217, 138, 0.95)',
                      textTransform: 'uppercase',
                      animation: 'cinematicFadeIn 0.7s cubic-bezier(0.16, 1, 0.3, 1)',
                      textShadow: '0 0 16px rgba(255, 217, 138, 0.4)',
                    }}
                  >
                    RETRIEVING A MEMORY YOU MIGHT RECOGNIZE.
                  </div>
                )}
              </div>
            )}

            {/* 6. Pre-Photo Pause */}
            {scene === 'PRE_PHOTO_PAUSE' && (
              <div
                style={{
                  fontSize: '11px',
                  letterSpacing: '3px',
                  color: 'rgba(255, 255, 255, 0.5)',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  animation: 'cinematicFadeIn 0.5s ease',
                }}
              >
                MEMORY RETRIEVED
              </div>
            )}

            {/* 7. Photo Frame Forming & Scanning Line Travels Once */}
            {scene === 'PHOTO_FRAME_FORMING' && (
              <div
                style={{
                  width: 'min(90vw, 340px)',
                  aspectRatio: '814 / 787',
                  borderRadius: '16px',
                  border: '1px solid rgba(139, 92, 255, 0.5)',
                  position: 'relative',
                  overflow: 'hidden',
                  background: 'rgba(10, 8, 20, 0.6)',
                  boxShadow: '0 0 30px rgba(99, 102, 241, 0.15)',
                  animation: 'cinematicFadeIn 0.6s ease',
                }}
              >
                {/* Single scanning line passes top to bottom once */}
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    height: '2px',
                    background:
                      'linear-gradient(90deg, transparent, #8B5CFF, #FFD98A, transparent)',
                    boxShadow: '0 0 12px #8B5CFF',
                    animation: 'scanLineOnce 1.1s cubic-bezier(0.4, 0, 0.2, 1) forwards',
                  }}
                />
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* FULL PHOTO REVEAL (Atmospheric, Stationary Editorial Presentation)        */}
        {/* ========================================================================= */}
        {scene === 'PHOTO_REVEALED' && (
          <div
            style={{
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '20px',
              animation: 'cinematicFadeIn 1s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {/* Top Refined Status Label */}
            <div
              style={{
                fontSize: '10px',
                letterSpacing: '3px',
                color: 'rgba(255, 217, 138, 0.85)',
                fontWeight: 700,
                textTransform: 'uppercase',
              }}
            >
              MEMORY RETRIEVED
            </div>

            {/* Centered Photograph Frame */}
            {/*
                - Preserves original aspect ratio (814 / 787)
                - object-fit: contain (never cropped or distorted)
                - Sophisticated, subtle frame rather than thick glowing neon
                - Centered visual centerpiece
            */}
            <div
              style={{
                position: 'relative',
                width: '100%',
                maxWidth: '340px',
                aspectRatio: '814 / 787',
                maxHeight: 'min(44vh, 360px)',
                borderRadius: '16px',
                overflow: 'hidden',
                background: 'linear-gradient(180deg, rgba(14, 12, 24, 0.98), rgba(6, 5, 12, 0.98))',
                border: '1px solid rgba(139, 92, 255, 0.38)',
                boxShadow:
                  '0 24px 60px rgba(0, 0, 0, 0.85), 0 0 35px rgba(99, 102, 241, 0.12)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxSizing: 'border-box',
              }}
            >
              <img
                src="/images/classified-memory.jpg"
                alt="Secret recovered memory from HIPPOPOTAMUS archives"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  display: 'block',
                }}
                loading="eager"
              />

              {/* Minimal corner markings for architectural precision */}
              <div
                style={{
                  position: 'absolute',
                  top: '8px',
                  left: '8px',
                  width: '8px',
                  height: '8px',
                  borderTop: '1px solid rgba(255, 255, 255, 0.4)',
                  borderLeft: '1px solid rgba(255, 255, 255, 0.4)',
                  pointerEvents: 'none',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  bottom: '8px',
                  right: '8px',
                  width: '8px',
                  height: '8px',
                  borderBottom: '1px solid rgba(255, 255, 255, 0.4)',
                  borderRight: '1px solid rgba(255, 255, 255, 0.4)',
                  pointerEvents: 'none',
                }}
              />
            </div>

            {/* ORDINARY STATIONARY CAPTION BENEATH THE PHOTO */}
            {/*
                Important distinction: This is ORDINARY stationary interface text.
                NO character-by-character typing. NO blinking cursor. NO flashing effect.
            */}
            <div
              style={{
                width: '100%',
                textAlign: 'center',
                padding: '0 8px',
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              <p
                style={{
                  fontSize: 'clamp(0.92rem, 3.8vw, 1.05rem)',
                  fontWeight: 700,
                  color: 'rgba(255, 255, 255, 0.95)',
                  lineHeight: '1.5',
                  margin: 0,
                  letterSpacing: '0.04em',
                }}
              >
                THE PHOTO YOU PROBABLY DIDN'T EXPECT TO SEE AGAIN. <span style={{ fontSize: '15px' }}>😭</span>
              </p>

              <p
                style={{
                  fontSize: 'clamp(0.78rem, 3.2vw, 0.88rem)',
                  fontWeight: 400,
                  color: 'rgba(255, 255, 255, 0.65)',
                  lineHeight: '1.5',
                  margin: 0,
                  letterSpacing: '0.02em',
                }}
              >
                Somewhere in the HIPPOPOTAMUS archives, this little memory survived.
              </p>
            </div>

            {/* FINAL PLAYFUL COMMENTARY (Subtle, refined fade-in) */}
            <div
              style={{
                width: '100%',
                maxWidth: '440px',
                padding: '14px 18px',
                borderRadius: '12px',
                background: 'rgba(12, 10, 24, 0.65)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                textAlign: 'center',
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                marginTop: '4px',
              }}
            >
              <div
                style={{
                  fontSize: '9.5px',
                  letterSpacing: '2px',
                  color: 'rgba(139, 92, 255, 0.9)',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                }}
              >
                ARCHIVE STATUS: SUCCESSFULLY RECOVERED.
              </div>

              <div
                style={{
                  fontSize: '12.5px',
                  fontWeight: 700,
                  letterSpacing: '0.05em',
                  color: '#FFFFFF',
                }}
              >
                OM KRISHNA MALLA'S MEMORY IS SUSPICIOUSLY GOOD. 💀
              </div>
            </div>

            {/* PRIMARY NAVIGATION BUTTON */}
            {/*
                - Sits naturally after the photo, caption, and commentary
                - Violet-to-indigo luxury gradient
                - Full-width on mobile (min-height 52px)
                - Tasteful press animation
                - Smoothly navigates to Phase 9 placeholder
            */}
            <div style={{ width: '100%', marginTop: '8px' }}>
              <button
                onClick={handleProceed}
                disabled={isNavigating}
                style={{
                  width: '100%',
                  minHeight: '52px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  background: 'linear-gradient(135deg, #6366F1 0%, #8B5CFF 50%, #EC4899 100%)',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '14px 24px',
                  fontSize: '14px',
                  fontWeight: 700,
                  letterSpacing: '1.4px',
                  cursor: isNavigating ? 'wait' : 'pointer',
                  opacity: isNavigating ? 0.75 : 1,
                  boxShadow:
                    '0 12px 30px rgba(0, 0, 0, 0.6), 0 0 24px rgba(99, 102, 241, 0.35)',
                  transition: 'transform 0.12s ease, opacity 0.2s ease',
                  textTransform: 'uppercase',
                  boxSizing: 'border-box',
                  touchAction: 'manipulation',
                }}
                onMouseDown={(e) => {
                  if (!isNavigating) e.currentTarget.style.transform = 'scale(0.985)';
                }}
                onMouseUp={(e) => {
                  if (!isNavigating) e.currentTarget.style.transform = 'scale(1)';
                }}
                onTouchStart={(e) => {
                  if (!isNavigating) e.currentTarget.style.transform = 'scale(0.985)';
                }}
                onTouchEnd={(e) => {
                  if (!isNavigating) e.currentTarget.style.transform = 'scale(1)';
                }}
                aria-label="Proceed to Phase 9"
              >
                <span>OKAY, ENOUGH INVESTIGATION</span>
                <span style={{ fontSize: '17px', fontWeight: 900 }}>→</span>
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ClassifiedIncidentScreen;
