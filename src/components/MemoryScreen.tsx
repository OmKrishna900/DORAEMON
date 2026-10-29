import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Volume2, VolumeX, ArrowLeft, Music } from 'lucide-react';
import { MemoryAtmosphere } from './MemoryAtmosphere';
import { soundManager } from '../utils/soundManager';

interface MemoryScreenProps {
  onBackToDetective: () => void;
  onBackToLotus: () => void;
  onProceedToPhase4?: () => void;
}

export const MemoryScreen: React.FC<MemoryScreenProps> = ({
  onBackToDetective,
  onBackToLotus,
  onProceedToPhase4,
}) => {
  // Timeline stages:
  // 'INTRO_MSG' -> 'PHOTO_AWAKEN' -> 'PHOTO_EMERGE' -> 'PHOTO_ALIVE' -> 'COMPLETE'
  const [stage, setStage] = useState<'INTRO_MSG' | 'PHOTO_AWAKEN' | 'PHOTO_EMERGE' | 'PHOTO_ALIVE' | 'COMPLETE'>('INTRO_MSG');

  // Staggered intro message lines
  const [showIntroLine1, setShowIntroLine1] = useState(false);
  const [showIntroLine2, setShowIntroLine2] = useState(false);
  const [hideIntroMsg, setHideIntroMsg] = useState(false);

  // Staggered supporting message lines
  const [showSupportLine1, setShowSupportLine1] = useState(false);
  const [showSupportLine2, setShowSupportLine2] = useState(false);

  // Audio state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  // Audio setup and cleanup
  useEffect(() => {
    const audio = soundManager.getAudio('MEMORY');
    audioRef.current = audio;

    // Track audio events
    const handlePlay = () => {
      setIsPlaying(true);
      setAutoplayBlocked(false);
    };
    const handlePause = () => setIsPlaying(false);

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);

    // Immediately trigger playback on screen appearance
    soundManager.playPhaseAudio('MEMORY', false).catch(() => {
      setAutoplayBlocked(true);
    });

    return () => {
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      soundManager.pausePhaseAudio('MEMORY', true);
    };
  }, []);

  // Play audio safely with autoplay rejection fallback
  const startAudioPlayback = () => {
    soundManager.playPhaseAudio('MEMORY', false).catch(() => {
      setAutoplayBlocked(true);
      setIsPlaying(false);
    });
  };

  // Timeline choreography
  useEffect(() => {
    // 1. Reveal Intro Message
    const t1 = setTimeout(() => setShowIntroLine1(true), 250);
    const t2 = setTimeout(() => setShowIntroLine2(true), 900);

    // 2. Fade away Intro Message
    const t3 = setTimeout(() => setHideIntroMsg(true), 3200);

    // 3. Stage A: Memory Awakens (Golden light point)
    const t4 = setTimeout(() => {
      setStage('PHOTO_AWAKEN');
      soundManager.playPhaseAudio('MEMORY', false).catch(() => {});
    }, 3900);

    // 4. Stage B: Photograph Emerges
    const t5 = setTimeout(() => {
      setStage('PHOTO_EMERGE');
    }, 4700);

    // 5. Stage C: Memory Comes Alive (Light sweep across photo)
    const t6 = setTimeout(() => {
      setStage('PHOTO_ALIVE');
    }, 6000);

    // 6. Complete: Reveal Supporting Message Lines
    const t7 = setTimeout(() => {
      setStage('COMPLETE');
      setShowSupportLine1(true);
    }, 7200);

    const t8 = setTimeout(() => {
      setShowSupportLine2(true);
    }, 8200);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(t5);
      clearTimeout(t6);
      clearTimeout(t7);
      clearTimeout(t8);
    };
  }, []);

  // Audio Controls Handlers
  const togglePlayPause = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      soundManager.pausePhaseAudio('MEMORY', false);
      setIsPlaying(false);
    } else {
      startAudioPlayback();
    }
  };

  const toggleMute = () => {
    if (!audioRef.current) return;
    audioRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleProceed = () => {
    soundManager.pausePhaseAudio('MEMORY', true);
    if (onProceedToPhase4) {
      onProceedToPhase4();
    }
  };

  const handleBackDetective = () => {
    soundManager.pausePhaseAudio('MEMORY', true);
    onBackToDetective();
  };

  const handleBackLotus = () => {
    soundManager.pausePhaseAudio('MEMORY', true);
    onBackToLotus();
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '100vw',
        minHeight: '100vh',
        height: '100%',
        backgroundColor: '#030206',
        color: '#FFFFFF',
        overflowX: 'hidden',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '16px 16px 40px 16px',
        zIndex: 20,
        boxSizing: 'border-box',
      }}
    >
      {/* Background Midnight & Warm Gold Atmosphere */}
      <MemoryAtmosphere />

      {/* Top Navigation Bar */}
      <div
        style={{
          width: '100%',
          maxWidth: '520px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '10px',
          zIndex: 50,
        }}
      >
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            onClick={handleBackDetective}
            style={{
              background: 'rgba(18, 10, 24, 0.7)',
              border: '1px solid rgba(255, 217, 138, 0.35)',
              color: '#FFD98A',
              borderRadius: '20px',
              padding: '6px 14px',
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: '0.72rem',
              fontWeight: 600,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              backdropFilter: 'blur(8px)',
              transition: 'all 0.3s ease',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#FFA3C7';
              e.currentTarget.style.boxShadow = '0 0 14px rgba(255, 163, 199, 0.4)';
              e.currentTarget.style.color = '#FFFFFF';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'rgba(255, 217, 138, 0.35)';
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.color = '#FFD98A';
            }}
          >
            <ArrowLeft size={13} />
            <span>DETECTIVE</span>
          </button>

          <button
            type="button"
            onClick={handleBackLotus}
            style={{
              background: 'rgba(18, 10, 24, 0.7)',
              border: '1px solid rgba(152, 92, 255, 0.35)',
              color: '#B8C7FF',
              borderRadius: '20px',
              padding: '6px 14px',
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: '0.72rem',
              fontWeight: 600,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              backdropFilter: 'blur(8px)',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#FF4BD8';
              e.currentTarget.style.color = '#FFFFFF';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'rgba(152, 92, 255, 0.35)';
              e.currentTarget.style.color = '#B8C7FF';
            }}
          >
            LOTUS
          </button>
        </div>

        {/* Minimal Audio Equalizer Indicator (Top Right) */}
        {isPlaying && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '6px 12px',
              background: 'rgba(255, 217, 138, 0.1)',
              borderRadius: '16px',
              border: '1px solid rgba(255, 217, 138, 0.3)',
            }}
          >
            <Music size={12} color="#FFD98A" />
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '2px', height: '14px' }}>
              <span style={{ width: '2.5px', background: '#FFD98A', animation: 'equalizerWave 0.8s ease-in-out infinite' }} />
              <span style={{ width: '2.5px', background: '#FFA3C7', animation: 'equalizerWave 0.95s ease-in-out infinite 0.2s' }} />
              <span style={{ width: '2.5px', background: '#FFD98A', animation: 'equalizerWave 0.75s ease-in-out infinite 0.4s' }} />
              <span style={{ width: '2.5px', background: '#FFA3C7', animation: 'equalizerWave 0.9s ease-in-out infinite 0.1s' }} />
            </div>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <div
        style={{
          width: '100%',
          maxWidth: '480px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          zIndex: 30,
          margin: 'auto 0',
        }}
      >
        {/* ========================================================
            1. THE OPENING MESSAGE (Displayed before photograph reveal)
        ======================================================== */}
        {stage === 'INTRO_MSG' && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 24px',
              textAlign: 'center',
              zIndex: 40,
              pointerEvents: 'none',
              opacity: hideIntroMsg ? 0 : 1,
              filter: hideIntroMsg ? 'blur(10px)' : 'none',
              transform: hideIntroMsg ? 'scale(0.96)' : 'scale(1)',
              transition: 'opacity 0.7s cubic-bezier(0.16, 1, 0.3, 1), filter 0.7s ease, transform 0.7s ease',
            }}
          >
            {/* Line 1 */}
            <p
              style={{
                fontFamily: "'Space Grotesk', 'Sora', sans-serif",
                fontWeight: 600,
                fontSize: 'clamp(0.92rem, 3.2vw, 1.3rem)',
                letterSpacing: '0.2em',
                lineHeight: 1.45,
                color: 'rgba(255, 255, 255, 0.9)',
                textTransform: 'uppercase',
                margin: '0 0 16px 0',
                textShadow: '0 0 14px rgba(255, 217, 138, 0.65)',
                opacity: showIntroLine1 ? 1 : 0,
                transform: showIntroLine1 ? 'translateY(0px)' : 'translateY(16px)',
                transition: 'opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1), transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              BEFORE YOU BECAME THE HIPPOPOTAMUS...
            </p>

            {/* Line 2 */}
            <p
              style={{
                fontFamily: "'Space Grotesk', 'Sora', sans-serif",
                fontWeight: 800,
                fontSize: 'clamp(1.2rem, 4.4vw, 1.85rem)',
                letterSpacing: '0.16em',
                lineHeight: 1.3,
                color: '#FFFFFF',
                textTransform: 'uppercase',
                margin: 0,
                textShadow:
                  '0 0 18px rgba(255, 217, 138, 0.85), 0 0 32px rgba(255, 163, 199, 0.5), 0 0 50px rgba(255, 217, 138, 0.3)',
                opacity: showIntroLine2 ? 1 : 0,
                transform: showIntroLine2 ? 'translateY(0px)' : 'translateY(18px)',
                transition: 'opacity 0.75s cubic-bezier(0.16, 1, 0.3, 1), transform 0.75s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              YOU WERE THIS LITTLE SOUL. ♡
            </p>
          </div>
        )}

        {/* ========================================================
            2. STAGE A: THE MEMORY AWAKENS (Golden Central Light Point)
        ======================================================== */}
        {stage === 'PHOTO_AWAKEN' && (
          <div
            style={{
              position: 'absolute',
              width: '16px',
              height: '16px',
              borderRadius: '50%',
              backgroundColor: '#FFFFFF',
              boxShadow: '0 0 25px #FFD98A, 0 0 50px #FFA3C7, 0 0 90px #FFD98A',
              animation: 'goldenPointPulse 1.2s ease-in-out infinite',
            }}
          />
        )}

        {/* ========================================================
            3. THE CHILDHOOD PHOTOGRAPH (Framed & Treasured Memory)
        ======================================================== */}
        {(stage === 'PHOTO_EMERGE' || stage === 'PHOTO_ALIVE' || stage === 'COMPLETE') && (
          <div
            style={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              width: '100%',
              opacity: stage === 'PHOTO_EMERGE' ? 0.95 : 1,
              transform: stage === 'PHOTO_EMERGE' ? 'scale(0.97)' : 'scale(1)',
              transition: 'opacity 1.2s cubic-bezier(0.16, 1, 0.3, 1), transform 1.2s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {/* Ambient Warm Golden Halo behind photo */}
            <div
              style={{
                position: 'absolute',
                inset: '-20px',
                borderRadius: '24px',
                background:
                  'radial-gradient(circle, rgba(255, 217, 138, 0.22) 0%, rgba(255, 140, 180, 0.12) 50%, rgba(3, 2, 6, 0) 80%)',
                filter: 'blur(20px)',
                zIndex: -1,
              }}
            />

            {/* Treasured Gallery Frame */}
            <div
              style={{
                position: 'relative',
                borderRadius: '16px',
                padding: '6px',
                background:
                  'linear-gradient(145deg, rgba(255, 217, 138, 0.85) 0%, rgba(180, 120, 60, 0.35) 50%, rgba(255, 163, 199, 0.75) 100%)',
                boxShadow:
                  '0 0 35px rgba(255, 217, 138, 0.35), 0 0 70px rgba(255, 120, 160, 0.2), 0 20px 45px rgba(0, 0, 0, 0.85)',
                overflow: 'hidden',
                userSelect: 'none',
              }}
            >
              {/* Shimmer Light Sweep across frame (Stage C) */}
              {stage === 'PHOTO_ALIVE' && (
                <div
                  style={{
                    position: 'absolute',
                    top: '-50%',
                    bottom: '-50%',
                    width: '60px',
                    background:
                      'linear-gradient(90deg, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.7) 50%, rgba(255, 255, 255, 0) 100%)',
                    filter: 'blur(8px)',
                    zIndex: 10,
                    animation: 'frameLightSweep 1.1s cubic-bezier(0.16, 1, 0.3, 1) forwards',
                  }}
                />
              )}

              {/* Exact Childhood Photograph Asset */}
              <img
                src="/images/friend-childhood.jpg"
                alt="Childhood memory of best friend in red dress"
                style={{
                  display: 'block',
                  maxHeight: 'min(48vh, 440px)',
                  width: 'auto',
                  maxWidth: '100%',
                  borderRadius: '12px',
                  objectFit: 'contain',
                }}
              />
            </div>

            {/* ========================================================
                4. SUPPORTING MESSAGE (Underneath photograph)
            ======================================================== */}
            {stage === 'COMPLETE' && (
              <div
                style={{
                  textAlign: 'center',
                  marginTop: 'clamp(14px, 2.5vh, 22px)',
                  padding: '0 12px',
                  width: '100%',
                }}
              >
                {/* Line 1 */}
                <p
                  style={{
                    fontFamily: "'Space Grotesk', 'Sora', sans-serif",
                    fontWeight: 700,
                    fontSize: 'clamp(0.85rem, 2.4vw, 1.05rem)',
                    letterSpacing: '0.18em',
                    lineHeight: 1.4,
                    color: '#FFD98A',
                    textTransform: 'uppercase',
                    margin: '0 0 8px 0',
                    textShadow: '0 0 12px rgba(255, 217, 138, 0.65)',
                    opacity: showSupportLine1 ? 1 : 0,
                    transform: showSupportLine1 ? 'translateY(0px)' : 'translateY(12px)',
                    transition:
                      'opacity 0.7s cubic-bezier(0.16, 1, 0.3, 1), transform 0.7s cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  EVERY LEGEND HAS A BEGINNING.
                </p>

                {/* Line 2 */}
                <p
                  style={{
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontWeight: 600,
                    fontSize: 'clamp(0.72rem, 1.9vw, 0.86rem)',
                    letterSpacing: '0.14em',
                    lineHeight: 1.45,
                    color: 'rgba(255, 255, 255, 0.85)',
                    textTransform: 'uppercase',
                    margin: 0,
                    textShadow: '0 0 10px rgba(255, 163, 199, 0.45)',
                    opacity: showSupportLine2 ? 1 : 0,
                    transform: showSupportLine2 ? 'translateY(0px)' : 'translateY(12px)',
                    transition:
                      'opacity 0.85s cubic-bezier(0.16, 1, 0.3, 1), transform 0.85s cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  AND THIS ONE STARTED LONG BEFORE THE HIPPOPOTAMUS ERA. ♡
                </p>
              </div>
            )}
          </div>
        )}

        {/* ========================================================
            5. REFINED AUDIO PLAYER CONTROLS (Bottom)
        ======================================================== */}
        <div
          style={{
            marginTop: 'clamp(18px, 3vh, 28px)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '10px',
            zIndex: 40,
          }}
        >
          {/* Autoplay blocked banner / button */}
          {autoplayBlocked && (
            <button
              type="button"
              onClick={startAudioPlayback}
              style={{
                background: 'rgba(255, 217, 138, 0.18)',
                border: '1.5px solid #FFD98A',
                color: '#FFD98A',
                borderRadius: '24px',
                padding: '10px 24px',
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: '0.85rem',
                fontWeight: 700,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                cursor: 'pointer',
                boxShadow: '0 0 25px rgba(255, 217, 138, 0.5)',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 217, 138, 0.3)';
                e.currentTarget.style.boxShadow = '0 0 35px rgba(255, 217, 138, 0.7)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 217, 138, 0.18)';
                e.currentTarget.style.boxShadow = '0 0 25px rgba(255, 217, 138, 0.5)';
              }}
            >
              <Music size={16} />
              <span>PLAY OUR MEMORY ♫</span>
            </button>
          )}

          {/* Minimal Audio Controls bar */}
          {!autoplayBlocked && (stage === 'PHOTO_EMERGE' || stage === 'PHOTO_ALIVE' || stage === 'COMPLETE') && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '8px 18px',
                borderRadius: '24px',
                background: 'rgba(18, 12, 28, 0.65)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(255, 217, 138, 0.35)',
                boxShadow: '0 4px 18px rgba(0, 0, 0, 0.5), 0 0 14px rgba(255, 217, 138, 0.15)',
              }}
            >
              {/* Play/Pause Toggle */}
              <button
                type="button"
                onClick={togglePlayPause}
                aria-label={isPlaying ? 'Pause song' : 'Play song'}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#FFD98A',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '4px',
                  transition: 'color 0.25s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#FFFFFF')}
                onMouseLeave={(e) => (e.currentTarget.style.color = '#FFD98A')}
              >
                {isPlaying ? <Pause size={16} /> : <Play size={16} />}
              </button>

              {/* Minimal Animated Soundwave Indicator */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  gap: '3px',
                  height: '16px',
                  padding: '0 4px',
                }}
              >
                <span
                  style={{
                    width: '3px',
                    height: isPlaying ? '12px' : '4px',
                    background: '#FFD98A',
                    borderRadius: '2px',
                    animation: isPlaying ? 'equalizerWave 0.85s ease-in-out infinite' : 'none',
                    transition: 'height 0.3s ease',
                  }}
                />
                <span
                  style={{
                    width: '3px',
                    height: isPlaying ? '16px' : '4px',
                    background: '#FFA3C7',
                    borderRadius: '2px',
                    animation: isPlaying ? 'equalizerWave 0.95s ease-in-out infinite 0.2s' : 'none',
                    transition: 'height 0.3s ease',
                  }}
                />
                <span
                  style={{
                    width: '3px',
                    height: isPlaying ? '10px' : '4px',
                    background: '#FFD98A',
                    borderRadius: '2px',
                    animation: isPlaying ? 'equalizerWave 0.75s ease-in-out infinite 0.4s' : 'none',
                    transition: 'height 0.3s ease',
                  }}
                />
                <span
                  style={{
                    width: '3px',
                    height: isPlaying ? '14px' : '4px',
                    background: '#FFA3C7',
                    borderRadius: '2px',
                    animation: isPlaying ? 'equalizerWave 0.9s ease-in-out infinite 0.1s' : 'none',
                    transition: 'height 0.3s ease',
                  }}
                />
              </div>

              {/* Mute Toggle */}
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Unmute song' : 'Mute song'}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: isMuted ? 'rgba(255, 255, 255, 0.4)' : '#FFD98A',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '4px',
                  transition: 'color 0.25s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#FFFFFF')}
                onMouseLeave={(e) => (e.currentTarget.style.color = isMuted ? 'rgba(255, 255, 255, 0.4)' : '#FFD98A')}
              >
                {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>
            </div>
          )}

          {/* Proceed to Phase 4 Button */}
          {stage === 'COMPLETE' && onProceedToPhase4 && (
            <button
              type="button"
              onClick={handleProceed}
              style={{
                marginTop: '16px',
                background: 'rgba(255, 217, 138, 0.16)',
                border: '1.5px solid #FFD98A',
                color: '#FFFFFF',
                borderRadius: '26px',
                padding: '12px 30px',
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: '0.84rem',
                fontWeight: 700,
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
                cursor: 'pointer',
                boxShadow: '0 0 24px rgba(255, 217, 138, 0.35)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 217, 138, 0.28)';
                e.currentTarget.style.boxShadow = '0 0 35px rgba(255, 217, 138, 0.65)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 217, 138, 0.16)';
                e.currentTarget.style.boxShadow = '0 0 24px rgba(255, 217, 138, 0.35)';
                e.currentTarget.style.transform = 'translateY(0px)';
              }}
            >
              <span>CONTINUE  →</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
