import React, { useState, useEffect, useRef } from 'react';

interface DoraemonProtocolScreenProps {
  onProceedToPhase8: () => void;
  onBackToPhase6: () => void;
  onBackToLotus: () => void;
}

type DoraemonScene =
  | 'INITIAL_DARKNESS'        // 0: Faint indigo light emerges from near-black darkness (no text)
  | 'LABEL_SILENCE'           // 1: Small label "A MOMENT OF SILENCE" (fades in, holds, dissolves)
  | 'SCENE_1_THOUGHT_OVER'    // 2: "YOU THOUGHT IT WAS OVER." (deepens, emerges, sharp focus, dissolves)
  | 'SCENE_2_ASSUMPTION'      // 3: "THAT WAS AN INTERESTING ASSUMPTION." (cool violet-blue shift, holds, dissolves)
  | 'SCENE_3_DETAIL'          // 4: "BUT YOU FORGOT ONE IMPORTANT DETAIL." (narrow soft light beam behind text, dissolves)
  | 'SCENE_4_OM_KRISHNA'      // 5: "OM KRISHNA MALLA ISN'T FINISHED YET." (environment breathes, sharp, holds, dissolves)
  | 'SCENE_5_DORAEMON_JOINED' // 6: "AND THIS TIME..." -> "DORAEMON HAS JOINED THE OPERATION." (subtle light sweep, dissolves)
  | 'SCENE_6_UNNECESSARY'     // 7: "PLEASE WELCOME YOUR NEXT SOURCE OF UNNECESSARY IRRITATION." (cleanest background, builds anticipation, fades out)
  | 'PRE_REVEAL_BEAT'         // 8: Brief cinematic stillness with indigo light pool forming in center
  | 'REVEAL_FORMING'          // 9: Delicate outline forms, Doraemon emerges with smooth opacity & depth
  | 'DORAEMON_REVEALED';      // 10: Doraemon completely still, post-reveal messages & primary action button

export const DoraemonProtocolScreen: React.FC<DoraemonProtocolScreenProps> = ({
  onProceedToPhase8,
  onBackToPhase6,
  onBackToLotus,
}) => {
  const [scene, setScene] = useState<DoraemonScene>('INITIAL_DARKNESS');
  const [isFadingOut, setIsFadingOut] = useState<boolean>(false);

  // Scene 5 two-phase text
  const [scene5TextPhase, setScene5TextPhase] = useState<'INITIAL' | 'REPLACED'>('INITIAL');

  // Post-reveal secondary message
  const [showSecondaryMessage, setShowSecondaryMessage] = useState<boolean>(false);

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

  // Instant skip to reveal Doraemon directly (does not navigate to Phase 8)
  const handleSkipIntro = () => {
    clearAllTimers();
    setIsFadingOut(false);
    setScene('DORAEMON_REVEALED');
    setShowSecondaryMessage(true);
  };

  // Orchestrate the art-directed cinematic sequence
  useEffect(() => {
    // 0. Ambient emergence: faint indigo emerges for 750ms
    registerTimeout(() => {
      // 1. "A MOMENT OF SILENCE"
      setScene('LABEL_SILENCE');

      registerTimeout(() => {
        setIsFadingOut(true);

        registerTimeout(() => {
          setIsFadingOut(false);
          // 2. Scene 1: "YOU THOUGHT IT WAS OVER."
          setScene('SCENE_1_THOUGHT_OVER');

          registerTimeout(() => {
            setIsFadingOut(true);

            registerTimeout(() => {
              setIsFadingOut(false);
              // 3. Scene 2: "THAT WAS AN INTERESTING ASSUMPTION." (cool violet-blue shift)
              setScene('SCENE_2_ASSUMPTION');

              registerTimeout(() => {
                setIsFadingOut(true);

                registerTimeout(() => {
                  setIsFadingOut(false);
                  // 4. Scene 3: "BUT YOU FORGOT ONE IMPORTANT DETAIL." (narrow soft beam behind)
                  setScene('SCENE_3_DETAIL');

                  registerTimeout(() => {
                    setIsFadingOut(true);

                    registerTimeout(() => {
                      setIsFadingOut(false);
                      // 5. Scene 4: "OM KRISHNA MALLA ISN'T FINISHED YET." (environment breathes)
                      setScene('SCENE_4_OM_KRISHNA');

                      registerTimeout(() => {
                        setIsFadingOut(true);

                        registerTimeout(() => {
                          setIsFadingOut(false);
                          // 6. Scene 5: "AND THIS TIME..."
                          setScene('SCENE_5_DORAEMON_JOINED');
                          setScene5TextPhase('INITIAL');

                          registerTimeout(() => {
                            // Replace with "DORAEMON HAS JOINED THE OPERATION."
                            setScene5TextPhase('REPLACED');

                            registerTimeout(() => {
                              setIsFadingOut(true);

                              registerTimeout(() => {
                                setIsFadingOut(false);
                                // 7. Scene 6: "PLEASE WELCOME YOUR NEXT SOURCE OF UNNECESSARY IRRITATION."
                                setScene('SCENE_6_UNNECESSARY');

                                registerTimeout(() => {
                                  setIsFadingOut(true);

                                  registerTimeout(() => {
                                    setIsFadingOut(false);
                                    // 8. Pre-reveal beat: brief cinematic stillness (700ms)
                                    setScene('PRE_REVEAL_BEAT');

                                    registerTimeout(() => {
                                      // 9. Delicate outline forms & Doraemon emerges (1200ms)
                                      setScene('REVEAL_FORMING');

                                      registerTimeout(() => {
                                        // 10. Doraemon completely still, revealed state
                                        setScene('DORAEMON_REVEALED');

                                        // Reveal secondary message after short pause (500ms)
                                        registerTimeout(() => {
                                          setShowSecondaryMessage(true);
                                        }, 500);
                                      }, 1200);
                                    }, 700);
                                  }, 650);
                                }, 2300);
                              }, 650);
                            }, 2100);
                          }, 1400);
                        }, 650);
                      }, 2200);
                    }, 650);
                  }, 2000);
                }, 650);
              }, 2000);
            }, 650);
          }, 2000);
        }, 650);
      }, 1400);
    }, 750);

    return () => {
      clearAllTimers();
    };
  }, []);

  // Safe proceed to Phase 8
  const handleProceed = () => {
    if (isNavigating) return;
    setIsNavigating(true);
    onProceedToPhase8();
  };

  // Atmospheric background gradient evolving with each scene
  const getAtmosphereBackground = () => {
    switch (scene) {
      case 'SCENE_2_ASSUMPTION':
        // Cool violet-blue highlight
        return 'radial-gradient(ellipse at 50% 46%, rgba(139, 92, 255, 0.1) 0%, rgba(49, 91, 255, 0.05) 50%, #030306 88%)';
      case 'SCENE_3_DETAIL':
        // Momentarily darker with subtle central focus
        return 'radial-gradient(circle at 50% 50%, rgba(30, 27, 75, 0.12) 0%, rgba(15, 23, 42, 0.04) 55%, #030306 92%)';
      case 'SCENE_4_OM_KRISHNA':
        // Defined, sharper, breathing environment
        return 'radial-gradient(ellipse at 50% 48%, rgba(79, 70, 229, 0.14) 0%, rgba(99, 102, 241, 0.05) 50%, #030306 88%)';
      case 'SCENE_5_DORAEMON_JOINED':
        // Deep indigo with light sweep passing through
        return 'radial-gradient(ellipse at 50% 50%, rgba(49, 91, 255, 0.12) 0%, rgba(139, 92, 255, 0.06) 55%, #030306 90%)';
      case 'SCENE_6_UNNECESSARY':
      case 'PRE_REVEAL_BEAT':
        // Cleanest, most refined near-black version
        return 'radial-gradient(circle at 50% 45%, rgba(49, 91, 255, 0.08) 0%, rgba(2, 6, 23, 0.04) 55%, #030306 90%)';
      case 'REVEAL_FORMING':
      case 'DORAEMON_REVEALED':
        // Refined violet-blue pool centered around Doraemon
        return 'radial-gradient(ellipse at 50% 38%, rgba(79, 70, 229, 0.14) 0%, rgba(49, 91, 255, 0.06) 55%, #030306 92%)';
      default:
        // Initial darkness & Scene 1
        return 'radial-gradient(ellipse at 50% 45%, rgba(49, 91, 255, 0.07) 0%, rgba(30, 27, 75, 0.03) 60%, #030306 90%)';
    }
  };

  const isIntroPlaying = scene !== 'DORAEMON_REVEALED';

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
        transition: 'background 1.5s cubic-bezier(0.16, 1, 0.3, 1)',
        background: getAtmosphereBackground(),
      }}
    >
      {/* Scene 3: Narrow beam of soft light gradually visible behind text */}
      {scene === 'SCENE_3_DETAIL' && (
        <div
          style={{
            position: 'absolute',
            top: '30%',
            left: '50%',
            width: 'clamp(200px, 60vw, 360px)',
            height: '2px',
            transform: 'translateX(-50%)',
            background:
              'linear-gradient(90deg, transparent, rgba(99, 102, 241, 0.6), transparent)',
            boxShadow: '0 0 25px rgba(99, 102, 241, 0.45)',
            pointerEvents: 'none',
            zIndex: 1,
            animation: 'cinematicFadeIn 0.9s ease',
          }}
        />
      )}

      {/* Scene 5: Subtle light sweep passing through background */}
      {scene === 'SCENE_5_DORAEMON_JOINED' && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background:
              'linear-gradient(90deg, transparent 0%, rgba(79, 70, 229, 0.08) 50%, transparent 100%)',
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
          onClick={onBackToPhase6}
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
          aria-label="Back to Phase 6"
        >
          ← PHASE 6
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
          PHASE 7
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
              title="Skip intro to Doraemon reveal"
            >
              SKIP INTRO ⏭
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
            {/* 1. Small Elegant Label: A MOMENT OF SILENCE */}
            {scene === 'LABEL_SILENCE' && (
              <div
                style={{
                  fontSize: '11px',
                  letterSpacing: '4px',
                  fontWeight: 700,
                  color: 'rgba(255, 255, 255, 0.8)',
                  textTransform: 'uppercase',
                  opacity: isFadingOut ? 0 : 1,
                  transform: isFadingOut ? 'translateY(-6px)' : 'translateY(0)',
                  transition: 'opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1), transform 0.65s ease',
                  textShadow: '0 0 16px rgba(255, 255, 255, 0.3)',
                }}
              >
                A MOMENT OF SILENCE
              </div>
            )}

            {/* 2. Scene One: YOU THOUGHT IT WAS OVER. */}
            {scene === 'SCENE_1_THOUGHT_OVER' && (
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
                  animation: 'cinematicFadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                YOU THOUGHT IT WAS OVER.
              </h1>
            )}

            {/* 3. Scene Two: THAT WAS AN INTERESTING ASSUMPTION. */}
            {scene === 'SCENE_2_ASSUMPTION' && (
              <h2
                style={{
                  fontSize: 'clamp(1.3rem, 5.2vw, 1.8rem)',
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
                THAT WAS AN INTERESTING ASSUMPTION.
              </h2>
            )}

            {/* 4. Scene Three: BUT YOU FORGOT ONE IMPORTANT DETAIL. */}
            {scene === 'SCENE_3_DETAIL' && (
              <p
                style={{
                  fontSize: 'clamp(1.25rem, 5vw, 1.7rem)',
                  fontWeight: 600,
                  letterSpacing: '0.07em',
                  color: 'rgba(255, 255, 255, 0.95)',
                  margin: 0,
                  lineHeight: '1.5',
                  textTransform: 'uppercase',
                  opacity: isFadingOut ? 0 : 1,
                  transform: isFadingOut ? 'translateY(-8px)' : 'translateY(0)',
                  transition: 'opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1), transform 0.65s ease',
                  textShadow: '0 0 30px rgba(99, 102, 241, 0.45)',
                  animation: 'cinematicFadeIn 0.85s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                BUT YOU FORGOT ONE IMPORTANT DETAIL.
              </p>
            )}

            {/* 5. Scene Four: OM KRISHNA MALLA ISN'T FINISHED YET. */}
            {scene === 'SCENE_4_OM_KRISHNA' && (
              <div
                style={{
                  fontSize: 'clamp(1.3rem, 5.4vw, 1.85rem)',
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                  color: '#FFFFFF',
                  textTransform: 'uppercase',
                  lineHeight: '1.45',
                  opacity: isFadingOut ? 0 : 1,
                  transform: isFadingOut ? 'translateY(-8px)' : 'translateY(0)',
                  transition: 'opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1), transform 0.65s ease',
                  textShadow: '0 0 25px rgba(255, 217, 138, 0.45)',
                  animation: 'cinematicFadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                OM KRISHNA MALLA ISN'T FINISHED YET.
              </div>
            )}

            {/* 6. Scene Five: AND THIS TIME... -> DORAEMON HAS JOINED THE OPERATION. */}
            {scene === 'SCENE_5_DORAEMON_JOINED' && (
              <div
                style={{
                  fontSize: 'clamp(1.25rem, 5.2vw, 1.75rem)',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  color: '#FFFFFF',
                  textTransform: 'uppercase',
                  lineHeight: '1.45',
                  opacity: isFadingOut ? 0 : 1,
                  transform: isFadingOut ? 'translateY(-8px)' : 'translateY(0)',
                  transition: 'opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1), transform 0.65s ease',
                }}
              >
                {scene5TextPhase === 'INITIAL' ? (
                  <span style={{ animation: 'cinematicFadeIn 0.6s ease' }}>
                    AND THIS TIME...
                  </span>
                ) : (
                  <span
                    style={{
                      color: 'rgba(255, 217, 138, 0.95)',
                      textShadow: '0 0 20px rgba(255, 217, 138, 0.4)',
                      animation: 'cinematicFadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  >
                    DORAEMON HAS JOINED THE OPERATION.
                  </span>
                )}
              </div>
            )}

            {/* 7. Scene Six: PLEASE WELCOME YOUR NEXT SOURCE OF UNNECESSARY IRRITATION. */}
            {scene === 'SCENE_6_UNNECESSARY' && (
              <div
                style={{
                  fontSize: 'clamp(1.15rem, 4.6vw, 1.55rem)',
                  fontWeight: 700,
                  letterSpacing: '0.07em',
                  color: 'rgba(255, 255, 255, 0.92)',
                  textTransform: 'uppercase',
                  lineHeight: '1.5',
                  opacity: isFadingOut ? 0 : 1,
                  transform: isFadingOut ? 'translateY(-8px)' : 'translateY(0)',
                  transition: 'opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1), transform 0.65s ease',
                  animation: 'cinematicFadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
                  textShadow: '0 0 25px rgba(139, 92, 255, 0.35)',
                }}
              >
                PLEASE WELCOME YOUR NEXT SOURCE OF UNNECESSARY IRRITATION.
              </div>
            )}

            {/* 8. Pre-reveal beat: Brief Stillness with Indigo Pool Forming */}
            {scene === 'PRE_REVEAL_BEAT' && (
              <div
                style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  background: 'rgba(79, 70, 229, 0.15)',
                  boxShadow: '0 0 40px rgba(79, 70, 229, 0.5)',
                  animation: 'cinematicFadeIn 0.6s ease',
                }}
              />
            )}

            {/* 9. Reveal Forming: Delicate outline forms */}
            {scene === 'REVEAL_FORMING' && (
              <div
                style={{
                  width: 'min(85vw, 260px)',
                  aspectRatio: '682 / 1024',
                  borderRadius: '16px',
                  border: '1px solid rgba(79, 70, 229, 0.45)',
                  boxShadow: '0 0 35px rgba(79, 70, 229, 0.25)',
                  animation: 'cinematicFadeIn 0.7s cubic-bezier(0.16, 1, 0.3, 1)',
                  background: 'rgba(10, 8, 22, 0.6)',
                }}
              />
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* DORAEMON REVEALED (Full-Body Centerpiece, Stationary Message & Button)   */}
        {/* ========================================================================= */}
        {scene === 'DORAEMON_REVEALED' && (
          <div
            style={{
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '18px',
              animation: 'cinematicFadeIn 1s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {/* Top Status Badge */}
            <div
              style={{
                fontSize: '10px',
                letterSpacing: '3px',
                color: 'rgba(255, 217, 138, 0.85)',
                fontWeight: 700,
                textTransform: 'uppercase',
              }}
            >
              OPERATION STATUS: ACTIVE
            </div>

            {/* Full-Body Doraemon Image Centerpiece */}
            {/*
                Requirements:
                - Preserve entire character (head, hands, feet, bell, body)
                - Preserve original aspect ratio (682 / 1024)
                - object-fit: contain (no cropping, no distortion)
                - Completely still character allowing user to appreciate image
                - Balanced portion on phones, doesn't push text/button out of viewport
            */}
            <div
              style={{
                position: 'relative',
                height: 'clamp(200px, 36vh, 290px)',
                aspectRatio: '682 / 1024',
                borderRadius: '16px',
                overflow: 'hidden',
                background: 'linear-gradient(180deg, rgba(14, 12, 28, 0.98), rgba(6, 5, 14, 0.98))',
                border: '1px solid rgba(79, 70, 229, 0.45)',
                boxShadow:
                  '0 20px 50px rgba(0, 0, 0, 0.85), 0 0 35px rgba(79, 70, 229, 0.18)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxSizing: 'border-box',
              }}
            >
              <img
                src="/images/doraemon-irritating.png"
                alt="Full-body Doraemon pointing forward with a mischievous teasing expression"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  display: 'block',
                }}
                loading="eager"
              />

              {/* Minimal corner markings for refined architectural framing */}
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

            {/* POST-REVEAL MESSAGES (Ordinary Stationary Text) */}
            {/*
                Requirements:
                - Line 1: THE OPERATION IS NOW UNDERWAY. (Authoritative & polished)
                - Line 2: Please remain calm. Doraemon has absolutely no intention of helping you escape. 💀
                - Ordinary stationary text, NOT typed letter-by-letter.
            */}
            <div
              style={{
                width: '100%',
                textAlign: 'center',
                padding: '0 8px',
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <p
                style={{
                  fontSize: 'clamp(0.95rem, 4vw, 1.15rem)',
                  fontWeight: 700,
                  color: '#FFFFFF',
                  lineHeight: '1.45',
                  margin: 0,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                }}
              >
                THE OPERATION IS NOW UNDERWAY.
              </p>

              {showSecondaryMessage && (
                <p
                  style={{
                    fontSize: 'clamp(0.82rem, 3.4vw, 0.92rem)',
                    fontWeight: 400,
                    color: 'rgba(255, 255, 255, 0.72)',
                    lineHeight: '1.5',
                    margin: 0,
                    letterSpacing: '0.02em',
                    animation: 'cinematicFadeIn 0.8s ease',
                  }}
                >
                  Please remain calm. Doraemon has absolutely no intention of helping you escape.{' '}
                  <span style={{ fontSize: '14px' }}>💀</span>
                </p>
              )}
            </div>

            {/* PRIMARY ACTION BUTTON */}
            {/*
                Requirements:
                - LET ME SHOW YOU ONE MORE THING →
                - Elegant rounded rectangle
                - Refined violet-to-indigo gradient
                - At least 48 CSS pixels of touch-target height
                - Smoothly navigates to Phase 8 (ClassifiedIncidentScreen)
            */}
            {showSecondaryMessage && (
              <div style={{ width: '100%', marginTop: '6px' }}>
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
                  aria-label="Proceed to Phase 8"
                >
                  <span>LET ME SHOW YOU ONE MORE THING</span>
                  <span style={{ fontSize: '17px', fontWeight: 900 }}>→</span>
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default DoraemonProtocolScreen;
