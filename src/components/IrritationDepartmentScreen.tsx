import React, { useState, useEffect, useRef } from 'react';
import { IrritationAtmosphere } from './IrritationAtmosphere';

interface IrritationDepartmentScreenProps {
  onProceedToPhase7: () => void;
  onBackToRoast: () => void;
  onBackToLotus: () => void;
}

type InteractiveAction = 'NONE' | 'COMPLAIN' | 'STOP' | 'GIVE_UP';

interface ActionResponse {
  title: string;
  lines: string[];
  badge: string;
  badgeColor: string;
}

const ACTION_RESPONSES: Record<Exclude<InteractiveAction, 'NONE'>, ActionResponse> = {
  COMPLAIN: {
    title: 'COMPLAINT DISPATCH SYSTEM',
    badge: 'DISPATCH STATUS: REDIRECTED',
    badgeColor: '#FF4B72',
    lines: [
      'COMPLAINT RECEIVED.',
      'Unfortunately, the accused is also the administrator of this department.',
      'YOUR COMPLAINT HAS BEEN FORWARDED TO... OM KRISHNA MALLA HIMSELF. 📬',
    ],
  },
  STOP: {
    title: 'TERMINATION OVERRIDE PROTOCOL',
    badge: 'OVERRIDE FAILED',
    badgeColor: '#FF4BD8',
    lines: [
      'PROCESSING REQUEST...',
      'REQUEST DENIED.',
      "REASON: HE THINKS HE'S FUNNY. 💀",
    ],
  },
  GIVE_UP: {
    title: 'SURRENDER PROTOCOL ACCEPTED',
    badge: 'STATUS: RESIGNED TO FATE',
    badgeColor: '#315BFF',
    lines: [
      'WISE DECISION, HIPPOPOTAMUS. 🤝',
      'NOW PLEASE ACCEPT THAT THIS LEVEL OF NONSENSE IS PART OF THE FRIENDSHIP PACKAGE. ✨',
    ],
  },
};

const DUTIES = [
  'Appearing when you least expect it.',
  'Irritating you for absolutely no reason.',
  'Asking unnecessary questions at the worst possible time.',
  'Turning a peaceful day into a full comedy episode.',
  'Saying “I\'m not irritating you!” while actively irritating you.',
];

export const IrritationDepartmentScreen: React.FC<IrritationDepartmentScreenProps> = ({
  onProceedToPhase7,
  onBackToRoast,
  onBackToLotus,
}) => {
  // Stage state machine:
  // 0: connecting
  // 1: warning typed
  // 2: identity confirmed
  // 3: alert flash done + badge
  // 4: messages ready & interactive buttons active
  const [stage, setStage] = useState<number>(0);
  const [typedWarning, setTypedWarning] = useState<string>('');
  const [showIdentity, setShowIdentity] = useState<boolean>(false);
  const [showAlertFlash, setShowAlertFlash] = useState<boolean>(false);
  const [showBadge, setShowBadge] = useState<boolean>(false);

  // Messages progression
  const [msg1Complete, setMsg1Complete] = useState<boolean>(false);
  const [msg2Complete, setMsg2Complete] = useState<boolean>(false);
  const [msg3Complete, setMsg3Complete] = useState<boolean>(false);

  // Interactive complaint action
  const [activeAction, setActiveAction] = useState<InteractiveAction>('NONE');

  // Guard against double taps on navigation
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

  // Instant skip to reveal everything
  const handleSkipIntro = () => {
    clearAllTimers();
    setStage(4);
    setTypedWarning('WARNING: AN UNSTOPPABLE HUMAN HAS BEEN DETECTED.');
    setShowIdentity(true);
    setShowAlertFlash(false);
    setShowBadge(true);
    setMsg1Complete(true);
    setMsg2Complete(true);
    setMsg3Complete(true);
  };

  // Snappy opening sequence
  useEffect(() => {
    const fullWarning = 'WARNING: AN UNSTOPPABLE HUMAN HAS BEEN DETECTED.';
    let charIdx = 0;

    // Stage 0 -> Stage 1: snappy connect (350ms)
    registerTimeout(() => {
      setStage(1);

      // Fast typewriter for warning (~14ms per char)
      const typeInterval = window.setInterval(() => {
        charIdx += 2;
        if (charIdx >= fullWarning.length) {
          charIdx = fullWarning.length;
          window.clearInterval(typeInterval);
          setTypedWarning(fullWarning);

          // Pause briefly (250ms), show identity
          registerTimeout(() => {
            setStage(2);
            setShowIdentity(true);

            // Subdued alert flash
            registerTimeout(() => {
              setShowAlertFlash(true);

              registerTimeout(() => {
                setShowAlertFlash(false);
                setShowBadge(true);
                setStage(3);

                // Reveal messages in rapid sequence
                registerTimeout(() => {
                  setMsg1Complete(true);

                  registerTimeout(() => {
                    setMsg2Complete(true);

                    registerTimeout(() => {
                      setMsg3Complete(true);
                      setStage(4); // Fully unlocked
                    }, 400);
                  }, 400);
                }, 350);
              }, 300);
            }, 180);
          }, 250);
        } else {
          setTypedWarning(fullWarning.slice(0, charIdx));
        }
      }, 16);
    }, 350);

    return () => {
      clearAllTimers();
    };
  }, []);

  // Action button tap handler
  const handleSelectAction = (action: Exclude<InteractiveAction, 'NONE'>) => {
    setActiveAction(action);
  };

  // Navigation to Phase 7 with double-tap protection
  const handleProceed = () => {
    if (isNavigating) return;
    setIsNavigating(true);
    onProceedToPhase7();
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: '100%',
        backgroundColor: '#020205',
        color: '#FFFFFF',
        fontFamily: "'Space Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        overflowX: 'hidden',
        overflowY: 'auto',
        WebkitOverflowScrolling: 'touch',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
      }}
    >
      {/* Background Cyber Canvas */}
      <IrritationAtmosphere />

      {/* Screen Glitch / Flash Overlay */}
      {showAlertFlash && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(255, 75, 114, 0.14)',
            boxShadow: 'inset 0 0 80px rgba(255, 75, 114, 0.4)',
            pointerEvents: 'none',
            zIndex: 60,
          }}
        />
      )}

      {/* Sticky Top Bar for Safe Android APK Navigation */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 30,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: 'max(10px, env(safe-area-inset-top, 10px)) 16px 10px 16px',
          background: 'rgba(2, 2, 5, 0.92)',
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid rgba(139, 92, 255, 0.2)',
          boxSizing: 'border-box',
          width: '100%',
        }}
      >
        <button
          onClick={onBackToRoast}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(139, 92, 255, 0.1)',
            border: '1px solid rgba(139, 92, 255, 0.35)',
            borderRadius: '8px',
            color: '#FFD98A',
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '1px',
            padding: '8px 12px',
            minHeight: '36px',
            cursor: 'pointer',
            touchAction: 'manipulation',
          }}
          aria-label="Back to Roast Archive"
        >
          ← ARCHIVE
        </button>

        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              fontSize: '10px',
              letterSpacing: '2px',
              color: '#8B5CFF',
              fontWeight: 800,
              textTransform: 'uppercase',
            }}
          >
            PHASE 6
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {stage < 4 && (
            <button
              onClick={handleSkipIntro}
              style={{
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                borderRadius: '8px',
                color: 'rgba(255, 255, 255, 0.85)',
                fontSize: '10px',
                fontWeight: 600,
                letterSpacing: '1px',
                padding: '8px 10px',
                minHeight: '36px',
                cursor: 'pointer',
                touchAction: 'manipulation',
              }}
              title="Skip intro"
            >
              SKIP ⏭
            </button>
          )}

          <button
            onClick={onBackToLotus}
            style={{
              background: 'transparent',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '8px',
              color: 'rgba(255, 255, 255, 0.6)',
              fontSize: '10px',
              fontWeight: 600,
              letterSpacing: '1px',
              padding: '8px 10px',
              minHeight: '36px',
              cursor: 'pointer',
              touchAction: 'manipulation',
            }}
            aria-label="Back to Lotus opening screen"
          >
            🌸
          </button>
        </div>
      </header>

      {/* Main Content: Organized in the EXACT 7-part sequence requested */}
      <main
        style={{
          position: 'relative',
          zIndex: 10,
          flex: 1,
          width: '100%',
          maxWidth: '560px',
          margin: '0 auto',
          padding: '16px 16px max(36px, env(safe-area-inset-bottom, 36px)) 16px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '16px',
          boxSizing: 'border-box',
        }}
      >
        {/* ITEM 1: Small status label: IRRITATION DEPARTMENT */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(139, 92, 255, 0.12)',
            border: '1px solid rgba(139, 92, 255, 0.4)',
            borderRadius: '20px',
            padding: '5px 14px',
            fontSize: '11px',
            fontWeight: 800,
            letterSpacing: '2px',
            color: '#8B5CFF',
            textTransform: 'uppercase',
            textAlign: 'center',
          }}
        >
          <span
            style={{
              width: '7px',
              height: '7px',
              borderRadius: '50%',
              background: '#00F0FF',
              boxShadow: '0 0 8px #00F0FF',
              display: 'inline-block',
            }}
          />
          <span>IRRITATION DEPARTMENT</span>
        </div>

        {/* ITEM 2: Compact Shinchan Image */}
        {/* 
            - 3:4 portrait frame
            - object-fit: contain (NOT cover so Shinchan is NOT cropped)
            - 30-40% of visible screen height on phone
            - Subtle violet/blue neon border and restrained glow
            - Centered, does not steal the screen or overlap anything
        */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            width: '100%',
          }}
        >
          <div
            style={{
              position: 'relative',
              height: 'clamp(180px, 34vh, 250px)',
              aspectRatio: '3 / 4',
              borderRadius: '16px',
              overflow: 'hidden',
              background: 'linear-gradient(180deg, rgba(16, 12, 32, 0.95), rgba(8, 6, 18, 0.98))',
              border: '1.5px solid rgba(139, 92, 255, 0.65)',
              boxShadow: '0 0 20px rgba(139, 92, 255, 0.35), 0 8px 24px rgba(0, 0, 0, 0.7)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxSizing: 'border-box',
            }}
          >
            {/* Shinchan Pointing Image (object-fit: contain ensures no cropping) */}
            <img
              src="/images/shinchan-pointing.jpg"
              alt="Shinchan pointing at the viewer"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                display: 'block',
              }}
              loading="eager"
            />

            {/* Subtle animated scanline */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                height: '2px',
                background: 'linear-gradient(90deg, transparent, #8B5CFF, #FF4BD8, transparent)',
                boxShadow: '0 0 8px #FF4BD8',
                animation: 'scanLineAnimation 3.5s linear infinite',
                pointerEvents: 'none',
              }}
            />

            {/* Corner cyber markers */}
            <div
              style={{
                position: 'absolute',
                top: '6px',
                left: '6px',
                width: '10px',
                height: '10px',
                borderTop: '2px solid #8B5CFF',
                borderLeft: '2px solid #8B5CFF',
                pointerEvents: 'none',
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: '6px',
                right: '6px',
                width: '10px',
                height: '10px',
                borderBottom: '2px solid #315BFF',
                borderRight: '2px solid #315BFF',
                pointerEvents: 'none',
              }}
            />
          </div>

          {/* Subtitle tag under Shinchan */}
          <div
            style={{
              marginTop: '6px',
              fontSize: '10px',
              letterSpacing: '1px',
              color: 'rgba(255, 217, 138, 0.9)',
              fontWeight: 700,
              textTransform: 'uppercase',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <span>🫵</span>
            <span>CHIEF ENFORCER: SHINCHAN</span>
          </div>
        </div>

        {/* ITEM 3: Main heading: OFFICIAL IRRITATION NOTICE 💀 */}
        <div style={{ textAlign: 'center', width: '100%' }}>
          <h1
            style={{
              fontSize: 'clamp(1.2rem, 5vw, 1.55rem)',
              fontWeight: 800,
              letterSpacing: '1.2px',
              color: '#FFFFFF',
              margin: '0 0 4px 0',
              textTransform: 'uppercase',
              textShadow: '0 0 18px rgba(139, 92, 255, 0.75), 0 0 35px rgba(255, 75, 216, 0.4)',
            }}
          >
            OFFICIAL IRRITATION NOTICE 💀
          </h1>
          <div
            style={{
              fontSize: '10px',
              letterSpacing: '1.5px',
              color: 'rgba(255, 255, 255, 0.5)',
              fontFamily: 'monospace',
            }}
          >
            CASE: OM KRISHNA MALLA VS. HIPPOPOTAMUS
          </div>
        </div>

        {/* ITEM 4: The existing animated messages about Om Krishna Malla being her official irritator */}
        <section
          aria-label="Official Report Messages"
          style={{
            width: '100%',
            background: 'rgba(14, 11, 28, 0.85)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(139, 92, 255, 0.35)',
            borderRadius: '14px',
            padding: '16px',
            boxShadow: '0 8px 28px rgba(0, 0, 0, 0.55)',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          {/* Status & Identity Alert Line */}
          <div
            style={{
              paddingBottom: '10px',
              borderBottom: '1px solid rgba(139, 92, 255, 0.2)',
            }}
          >
            <div
              style={{
                fontSize: '11px',
                color: '#FF4B72',
                fontWeight: 700,
                letterSpacing: '0.8px',
                fontFamily: 'monospace',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                flexWrap: 'wrap',
              }}
            >
              <span>{typedWarning || 'WARNING: AN UNSTOPPABLE HUMAN HAS BEEN DETECTED.'}</span>
              {stage === 1 && (
                <span
                  style={{
                    display: 'inline-block',
                    width: '6px',
                    height: '12px',
                    backgroundColor: '#FF4B72',
                    animation: 'terminalBlink 0.75s infinite',
                  }}
                />
              )}
            </div>

            {showIdentity && (
              <div
                style={{
                  marginTop: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '8px',
                }}
              >
                <div
                  style={{
                    fontSize: '13px',
                    fontWeight: 800,
                    color: '#FFFFFF',
                  }}
                >
                  IDENTITY CONFIRMED:{' '}
                  <span
                    style={{
                      color: '#FFD98A',
                      textShadow: '0 0 12px rgba(255, 217, 138, 0.8)',
                    }}
                  >
                    OM KRISHNA MALLA
                  </span>
                </div>

                {showBadge && (
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      background: 'rgba(255, 75, 114, 0.18)',
                      border: '1px solid #FF4B72',
                      borderRadius: '12px',
                      padding: '3px 10px',
                      fontSize: '10px',
                      fontWeight: 800,
                      letterSpacing: '0.8px',
                      color: '#FFFFFF',
                    }}
                  >
                    <span>💀</span>
                    <span>PERMANENTLY ACTIVE</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* MESSAGE 01 */}
          <div
            style={{
              opacity: msg1Complete ? 1 : 0.4,
              transition: 'opacity 0.4s ease',
            }}
          >
            <div
              style={{
                fontSize: '10px',
                fontWeight: 800,
                color: '#8B5CFF',
                letterSpacing: '1.5px',
                marginBottom: '4px',
              }}
            >
              MESSAGE 01
            </div>
            <p
              style={{
                fontSize: '13px',
                fontWeight: 700,
                color: '#FFD98A',
                margin: '0 0 4px 0',
              }}
            >
              Dear HIPPOPOTAMUS,
            </p>
            <p
              style={{
                fontSize: '13px',
                lineHeight: '1.55',
                color: 'rgba(255, 255, 255, 0.92)',
                margin: 0,
              }}
            >
              We regret to inform you that <strong>Om Krishna Malla</strong> has been appointed
              as your full-time irritator. Unfortunately, the appointment has no expiry date.{' '}
              <span style={{ fontSize: '14px' }}>😭</span>
            </p>
          </div>

          {/* MESSAGE 02 */}
          {msg1Complete && (
            <div
              style={{
                paddingTop: '10px',
                borderTop: '1px dashed rgba(139, 92, 255, 0.2)',
                opacity: msg2Complete ? 1 : 0.4,
                transition: 'opacity 0.4s ease',
              }}
            >
              <div
                style={{
                  fontSize: '10px',
                  fontWeight: 800,
                  color: '#315BFF',
                  letterSpacing: '1.5px',
                  marginBottom: '4px',
                }}
              >
                MESSAGE 02
              </div>
              <p
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#FFFFFF',
                  margin: '0 0 6px 0',
                }}
              >
                His duties include:
              </p>
              <ul
                style={{
                  margin: 0,
                  paddingLeft: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '5px',
                  fontSize: '12.5px',
                  lineHeight: '1.45',
                  color: 'rgba(255, 255, 255, 0.88)',
                }}
              >
                {DUTIES.map((duty, idx) => (
                  <li key={idx} style={{ paddingLeft: '2px' }}>
                    {duty}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* MESSAGE 03 */}
          {msg2Complete && (
            <div
              style={{
                paddingTop: '10px',
                borderTop: '1px dashed rgba(139, 92, 255, 0.2)',
              }}
            >
              <div
                style={{
                  fontSize: '10px',
                  fontWeight: 800,
                  color: '#FF4B72',
                  letterSpacing: '1.5px',
                  marginBottom: '4px',
                }}
              >
                MESSAGE 03
              </div>
              <p
                style={{
                  fontSize: '12.5px',
                  fontStyle: 'italic',
                  color: 'rgba(255, 255, 255, 0.8)',
                  margin: '0 0 6px 0',
                }}
              >
                If you think blocking him will solve the problem...
              </p>
              {msg3Complete ? (
                <div
                  style={{
                    fontSize: '12.5px',
                    fontWeight: 800,
                    letterSpacing: '0.6px',
                    color: '#FF4BD8',
                    textShadow: '0 0 12px rgba(255, 75, 216, 0.6)',
                  }}
                >
                  CONGRATULATIONS. YOU HAVE UNLOCKED THE NEXT LEVEL OF HIS NONSENSE. 💀
                </div>
              ) : (
                <div
                  style={{
                    fontSize: '11px',
                    color: '#FFD98A',
                    fontFamily: 'monospace',
                  }}
                >
                  [CALCULATING COUNTERMEASURE...]
                </div>
              )}
            </div>
          )}
        </section>

        {/* ITEM 5: The existing complaint interaction buttons */}
        <section
          aria-label="Interactive Complaint Terminal"
          style={{
            width: '100%',
            background: 'rgba(12, 10, 24, 0.85)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(139, 92, 255, 0.3)',
            borderRadius: '14px',
            padding: '16px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <div>
            <div
              style={{
                fontSize: '11px',
                fontWeight: 800,
                letterSpacing: '1.5px',
                color: '#FFD98A',
                textTransform: 'uppercase',
                marginBottom: '2px',
              }}
            >
              INTERACTIVE COMPLAINT COUNTER
            </div>
            <div
              style={{
                fontSize: '11px',
                color: 'rgba(255, 255, 255, 0.65)',
              }}
            >
              Select an official countermeasure:
            </div>
          </div>

          {/* Three Complaint Buttons (Touch target: minHeight 48px, mobile-first column stack) */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              width: '100%',
            }}
          >
            {/* Button 1: COMPLAIN TO SHINCHAN 😤 */}
            <button
              onClick={() => handleSelectAction('COMPLAIN')}
              style={{
                width: '100%',
                minHeight: '48px',
                padding: '12px 14px',
                background:
                  activeAction === 'COMPLAIN'
                    ? 'rgba(255, 75, 114, 0.22)'
                    : 'rgba(255, 75, 114, 0.08)',
                border:
                  activeAction === 'COMPLAIN'
                    ? '1.5px solid #FF4B72'
                    : '1px solid rgba(255, 75, 114, 0.35)',
                boxShadow:
                  activeAction === 'COMPLAIN'
                    ? '0 0 16px rgba(255, 75, 114, 0.5)'
                    : 'none',
                borderRadius: '10px',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '12.5px',
                letterSpacing: '0.6px',
                cursor: 'pointer',
                textAlign: 'center',
                touchAction: 'manipulation',
                transition: 'transform 0.1s ease',
              }}
              onMouseDown={(e) => {
                e.currentTarget.style.transform = 'scale(0.98)';
              }}
              onMouseUp={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
              }}
              onTouchStart={(e) => {
                e.currentTarget.style.transform = 'scale(0.98)';
              }}
              onTouchEnd={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              COMPLAIN TO SHINCHAN 😤
            </button>

            {/* Button 2: MAKE HIM STOP 🛑 */}
            <button
              onClick={() => handleSelectAction('STOP')}
              style={{
                width: '100%',
                minHeight: '48px',
                padding: '12px 14px',
                background:
                  activeAction === 'STOP'
                    ? 'rgba(255, 67, 215, 0.22)'
                    : 'rgba(255, 67, 215, 0.08)',
                border:
                  activeAction === 'STOP'
                    ? '1.5px solid #FF4BD8'
                    : '1px solid rgba(255, 67, 215, 0.35)',
                boxShadow:
                  activeAction === 'STOP'
                    ? '0 0 16px rgba(255, 67, 215, 0.5)'
                    : 'none',
                borderRadius: '10px',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '12.5px',
                letterSpacing: '0.6px',
                cursor: 'pointer',
                textAlign: 'center',
                touchAction: 'manipulation',
                transition: 'transform 0.1s ease',
              }}
              onMouseDown={(e) => {
                e.currentTarget.style.transform = 'scale(0.98)';
              }}
              onMouseUp={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
              }}
              onTouchStart={(e) => {
                e.currentTarget.style.transform = 'scale(0.98)';
              }}
              onTouchEnd={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              MAKE HIM STOP 🛑
            </button>

            {/* Button 3: FINE, I GIVE UP 😭 */}
            <button
              onClick={() => handleSelectAction('GIVE_UP')}
              style={{
                width: '100%',
                minHeight: '48px',
                padding: '12px 14px',
                background:
                  activeAction === 'GIVE_UP'
                    ? 'rgba(49, 91, 255, 0.22)'
                    : 'rgba(49, 91, 255, 0.08)',
                border:
                  activeAction === 'GIVE_UP'
                    ? '1.5px solid #315BFF'
                    : '1px solid rgba(49, 91, 255, 0.35)',
                boxShadow:
                  activeAction === 'GIVE_UP'
                    ? '0 0 16px rgba(49, 91, 255, 0.5)'
                    : 'none',
                borderRadius: '10px',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '12.5px',
                letterSpacing: '0.6px',
                cursor: 'pointer',
                textAlign: 'center',
                touchAction: 'manipulation',
                transition: 'transform 0.1s ease',
              }}
              onMouseDown={(e) => {
                e.currentTarget.style.transform = 'scale(0.98)';
              }}
              onMouseUp={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
              }}
              onTouchStart={(e) => {
                e.currentTarget.style.transform = 'scale(0.98)';
              }}
              onTouchEnd={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              FINE, I GIVE UP 😭
            </button>
          </div>

          {/* Active Response Card */}
          {activeAction !== 'NONE' && (
            <div
              style={{
                background: 'rgba(7, 5, 15, 0.95)',
                border: `1.5px solid ${ACTION_RESPONSES[activeAction].badgeColor}`,
                borderRadius: '10px',
                padding: '12px 14px',
                boxShadow: `0 0 20px ${ACTION_RESPONSES[activeAction].badgeColor}33`,
                animation: 'frameLightSweep 0.4s ease',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '6px',
                  marginBottom: '8px',
                  paddingBottom: '6px',
                  borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 800,
                    letterSpacing: '1px',
                    color: ACTION_RESPONSES[activeAction].badgeColor,
                  }}
                >
                  {ACTION_RESPONSES[activeAction].title}
                </span>
                <span
                  style={{
                    fontSize: '9px',
                    fontFamily: 'monospace',
                    padding: '2px 6px',
                    borderRadius: '8px',
                    background: 'rgba(255, 255, 255, 0.08)',
                    color: '#FFD98A',
                  }}
                >
                  {ACTION_RESPONSES[activeAction].badge}
                </span>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                }}
              >
                {ACTION_RESPONSES[activeAction].lines.map((line, idx) => (
                  <div
                    key={idx}
                    style={{
                      fontSize: '12.5px',
                      lineHeight: '1.45',
                      fontWeight:
                        idx === ACTION_RESPONSES[activeAction].lines.length - 1 ? 700 : 500,
                      color:
                        idx === ACTION_RESPONSES[activeAction].lines.length - 1
                          ? '#FFFFFF'
                          : 'rgba(255, 255, 255, 0.82)',
                      fontFamily: idx === 0 ? 'monospace' : 'inherit',
                    }}
                  >
                    {line}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* ITEM 6: The final friendship message */}
        <section
          aria-label="Official Department Final Notice"
          style={{
            width: '100%',
            background: 'linear-gradient(135deg, rgba(20, 15, 42, 0.85), rgba(10, 8, 22, 0.9))',
            backdropFilter: 'blur(16px)',
            border: '1.5px solid rgba(139, 92, 255, 0.45)',
            borderRadius: '14px',
            padding: '18px 16px',
            textAlign: 'center',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.6), 0 0 25px rgba(139, 92, 255, 0.2)',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <div
            style={{
              fontSize: '10px',
              fontWeight: 800,
              letterSpacing: '2px',
              color: '#FFD98A',
              textTransform: 'uppercase',
            }}
          >
            OFFICIAL DEPARTMENT NOTICE
          </div>

          <p
            style={{
              fontSize: '14px',
              fontWeight: 600,
              lineHeight: '1.5',
              color: '#FFFFFF',
              margin: 0,
            }}
          >
            Om Krishna Malla is responsible for <strong>99.9%</strong> of your unnecessary irritation.
          </p>

          <p
            style={{
              fontSize: '13px',
              fontWeight: 500,
              color: 'rgba(255, 255, 255, 0.75)',
              margin: 0,
            }}
          >
            The remaining 0.1% is reserved for Shinchan. <span style={{ fontSize: '14px' }}>😭</span>
          </p>

          <div
            style={{
              marginTop: '4px',
              padding: '6px 16px',
              borderRadius: '20px',
              background: 'rgba(139, 92, 255, 0.18)',
              border: '1px solid rgba(139, 92, 255, 0.45)',
              fontSize: '12.5px',
              fontWeight: 800,
              letterSpacing: '1.2px',
              animation: 'friendshipIntactPulse 3s infinite',
            }}
          >
            CASE STATUS: FRIENDSHIP STILL INTACT. 💜
          </div>
        </section>

        {/* ITEM 7: Clearly visible primary navigation button: OKAY, WHAT NOW? → */}
        {/*
            - Prominent, full-width, touch-friendly (minHeight 52px)
            - Violet-to-magenta gradient
            - Rounded corners, readable text
            - Small press animation on active
            - Triggers actual routing to Phase 7 placeholder
            - Protected against repeated rapid taps
        */}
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
              background: 'linear-gradient(135deg, #8B5CFF 0%, #FF4BD8 100%)',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '14px',
              padding: '14px 20px',
              fontSize: '15px',
              fontWeight: 800,
              letterSpacing: '1.6px',
              cursor: isNavigating ? 'wait' : 'pointer',
              opacity: isNavigating ? 0.75 : 1,
              boxShadow:
                '0 0 25px rgba(139, 92, 255, 0.65), 0 8px 20px rgba(0, 0, 0, 0.5)',
              transition: 'transform 0.1s ease, box-shadow 0.2s ease',
              textTransform: 'uppercase',
              boxSizing: 'border-box',
              touchAction: 'manipulation',
            }}
            onMouseDown={(e) => {
              if (!isNavigating) e.currentTarget.style.transform = 'scale(0.98)';
            }}
            onMouseUp={(e) => {
              if (!isNavigating) e.currentTarget.style.transform = 'scale(1)';
            }}
            onTouchStart={(e) => {
              if (!isNavigating) e.currentTarget.style.transform = 'scale(0.98)';
            }}
            onTouchEnd={(e) => {
              if (!isNavigating) e.currentTarget.style.transform = 'scale(1)';
            }}
            aria-label="Proceed to Phase 7"
          >
            <span>OKAY, WHAT NOW?</span>
            <span style={{ fontSize: '18px', fontWeight: 900 }}>→</span>
          </button>
        </div>
      </main>
    </div>
  );
};

export default IrritationDepartmentScreen;
