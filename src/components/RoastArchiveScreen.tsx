import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, Volume2, VolumeX, ArrowLeft, RotateCcw, Music, Terminal, ShieldAlert } from 'lucide-react';
import { RoastAtmosphere } from './RoastAtmosphere';
import { soundManager } from '../utils/soundManager';

interface RoastArchiveScreenProps {
  onProceedToPhase6: () => void;
  onBackToPrevious: () => void;
  onBackToLotus: () => void;
}

// Configurable Asset Paths
export const ROAST_SONG_SRC = '/audio/kalyani-song.mp3';
export const PHOTO_1_SRC = '/images/roast-1-original.png';
export const PHOTO_2_SRC = '/images/roast-2-fancy.jpg';
export const PHOTO_3_SRC = '/images/roast-3-rajasthani.jpg';

type ArchiveStep = 'INTRO' | 'PHOTO_1' | 'PHOTO_2' | 'PHOTO_3' | 'FINAL_VERDICT';

interface PhotoData {
  src: string;
  label: string;
  lines: string[];
  verdict: string;
}

const PHOTOS: Record<'PHOTO_1' | 'PHOTO_2' | 'PHOTO_3', PhotoData> = {
  PHOTO_1: {
    src: PHOTO_1_SRC,
    label: 'ARCHIVE FILE 01 — ORIGINAL VERSION',
    lines: [
      'Scanning subject...',
      'Wait. This is the original version?',
      'No filters. No special effects. Just pure, unedited HIPPOPOTAMUS energy.',
    ],
    verdict: 'SUSPICIOUSLY CONFIDENT. 💀',
  },
  PHOTO_2: {
    src: PHOTO_2_SRC,
    label: 'ARCHIVE FILE 02 — ENHANCED EDITION',
    lines: [
      'Enhancement detected...',
      'Someone opened the editing app and forgot to stop. 😭',
      'The confidence is at 100%. The effects department deserves a holiday.',
    ],
    verdict: 'MAIN CHARACTER MODE ACTIVATED. ✨',
  },
  PHOTO_3: {
    src: PHOTO_3_SRC,
    label: 'ARCHIVE FILE 03 — ROYAL RAJASTHANI EDITION',
    lines: [
      'Unexpected transformation detected...',
      'EXCUSE ME?! WHEN DID THE ROYAL COURT ARRIVE? 💀',
      'One moustache, one beard, and suddenly the family tree has a royal dynasty.',
    ],
    verdict: 'MAHARAJA HIPPOPOTAMUS. 👑',
  },
};

// Intro terminal lines
const INTRO_LINES = [
  'INITIALIZING HIPPOPOTAMUS ARCHIVE...',
  'SUBJECT DETECTED: ONE PARTICULAR LEGEND',
  'EMBARRASSING MEMORIES: 03 FILES FOUND',
];

export const RoastArchiveScreen: React.FC<RoastArchiveScreenProps> = ({
  onProceedToPhase6,
  onBackToPrevious,
  onBackToLotus,
}) => {
  const [step, setStep] = useState<ArchiveStep>('INTRO');

  const [introTypedLines, setIntroTypedLines] = useState<string[]>([]);
  const [currentIntroLine, setCurrentIntroLine] = useState('');
  const [introComplete, setIntroComplete] = useState(false);

  // Photo commentary typing state
  const [typedCommentary, setTypedCommentary] = useState<string[]>([]);
  const [currentLineText, setCurrentLineText] = useState('');
  const [isPhotoCommentaryDone, setIsPhotoCommentaryDone] = useState(false);

  // Audio state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  // 1. Audio initialization (SINGLE persistent instance for Phase 5)
  useEffect(() => {
    const audio = soundManager.getAudio('ROAST_ARCHIVE');
    audioRef.current = audio;

    const handlePlay = () => {
      setIsPlaying(true);
      setAutoplayBlocked(false);
    };

    const handlePause = () => {
      setIsPlaying(false);
    };

    const handleEnded = () => {
      setIsPlaying(false);
    };

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);

    // Immediately trigger playback on Phase 5 appearance
    soundManager.playPhaseAudio('ROAST_ARCHIVE', false).then(() => {
      setIsPlaying(!audio.paused);
      setAutoplayBlocked(false);
    }).catch(() => {
      setAutoplayBlocked(true);
      setIsPlaying(false);
    });

    return () => {
      // STOP and release audio immediately when leaving Phase 5
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
      soundManager.pausePhaseAudio('ROAST_ARCHIVE', true);
    };
  }, []);

  const handleManualPlay = () => {
    if (!audioRef.current) return;
    audioRef.current
      .play()
      .then(() => {
        setIsPlaying(true);
        setAutoplayBlocked(false);
      })
      .catch(() => {
        setAutoplayBlocked(true);
      });
  };

  const togglePlayPause = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(() => setAutoplayBlocked(true));
    }
  };

  const toggleMute = () => {
    if (!audioRef.current) return;
    audioRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  // Safe navigation to Phase 6 (guarantees audio is stopped and reset)
  const handleProceedToPhase6Clean = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    onProceedToPhase6();
  };

  // 2. Intro typing sequence
  useEffect(() => {
    if (step !== 'INTRO') return;

    let lineIndex = 0;
    let charIndex = 0;
    let currentLineTarget = INTRO_LINES[0];

    const interval = setInterval(() => {
      charIndex++;
      setCurrentIntroLine(currentLineTarget.slice(0, charIndex));

      if (charIndex >= currentLineTarget.length) {
        clearInterval(interval);
        setTimeout(() => {
          setIntroTypedLines((prev) => [...prev, currentLineTarget]);
          setCurrentIntroLine('');
          lineIndex++;

          if (lineIndex < INTRO_LINES.length) {
            currentLineTarget = INTRO_LINES[lineIndex];
            charIndex = 0;
            // Next line typing
            const nextInterval = setInterval(() => {
              charIndex++;
              setCurrentIntroLine(currentLineTarget.slice(0, charIndex));

              if (charIndex >= currentLineTarget.length) {
                clearInterval(nextInterval);
                setTimeout(() => {
                  setIntroTypedLines((prev) => [...prev, currentLineTarget]);
                  setCurrentIntroLine('');
                  lineIndex++;

                  if (lineIndex < INTRO_LINES.length) {
                    currentLineTarget = INTRO_LINES[lineIndex];
                    charIndex = 0;
                    const finalInterval = setInterval(() => {
                      charIndex++;
                      setCurrentIntroLine(currentLineTarget.slice(0, charIndex));

                      if (charIndex >= currentLineTarget.length) {
                        clearInterval(finalInterval);
                        setIntroTypedLines((prev) => [...prev, currentLineTarget]);
                        setCurrentIntroLine('');
                        setIntroComplete(true);
                        // Auto advance to Photo 1 after short pause
                        setTimeout(() => {
                          setStep('PHOTO_1');
                        }, 1200);
                      }
                    }, 40);
                  }
                }, 400);
              }
            }, 40);
          }
        }, 400);
      }
    }, 40);

    return () => clearInterval(interval);
  }, [step]);

  // 3. Photo commentary typewriter sequence
  const startPhotoCommentary = useCallback((targetStep: 'PHOTO_1' | 'PHOTO_2' | 'PHOTO_3') => {
    setTypedCommentary([]);
    setCurrentLineText('');
    setIsPhotoCommentaryDone(false);

    const photo = PHOTOS[targetStep];
    const lines = photo.lines;
    let lineIdx = 0;
    let charIdx = 0;

    const typeNextLine = () => {
      if (lineIdx >= lines.length) {
        setIsPhotoCommentaryDone(true);
        return;
      }

      const target = lines[lineIdx];
      charIdx = 0;

      const timer = setInterval(() => {
        charIdx++;
        setCurrentLineText(target.slice(0, charIdx));

        if (charIdx >= target.length) {
          clearInterval(timer);
          setTimeout(() => {
            setTypedCommentary((prev) => [...prev, target]);
            setCurrentLineText('');
            lineIdx++;
            setTimeout(typeNextLine, 350);
          }, 300);
        }
      }, 35);
    };

    setTimeout(typeNextLine, 400);
  }, []);

  // When step changes to a photo, begin its commentary
  useEffect(() => {
    if (step === 'PHOTO_1' || step === 'PHOTO_2' || step === 'PHOTO_3') {
      const timer = setTimeout(() => {
        startPhotoCommentary(step);
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [step, startPhotoCommentary]);

  // Replay evidence without restarting the audio session!
  const handleReplayEvidence = () => {
    setStep('PHOTO_1');
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '100vw',
        minHeight: '100vh',
        height: '100%',
        backgroundColor: '#020205',
        color: '#FFFFFF',
        overflowX: 'hidden',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '16px 16px 44px 16px',
        zIndex: 20,
        boxSizing: 'border-box',
      }}
    >
      {/* Background Cyber-Atmosphere */}
      <RoastAtmosphere />

      {/* Top Utility Bar */}
      <div
        style={{
          width: '100%',
          maxWidth: '480px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '14px',
          zIndex: 50,
        }}
      >
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            onClick={onBackToPrevious}
            style={{
              background: 'rgba(16, 12, 32, 0.7)',
              border: '1px solid rgba(139, 92, 255, 0.4)',
              color: '#B5C4FF',
              borderRadius: '20px',
              padding: '6px 14px',
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: '0.72rem',
              fontWeight: 600,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              backdropFilter: 'blur(8px)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <ArrowLeft size={13} />
            <span>WARNING</span>
          </button>

          <button
            type="button"
            onClick={onBackToLotus}
            style={{
              background: 'rgba(16, 12, 32, 0.7)',
              border: '1px solid rgba(139, 92, 255, 0.4)',
              color: 'rgba(255, 255, 255, 0.6)',
              borderRadius: '20px',
              padding: '6px 12px',
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: '0.72rem',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              cursor: 'pointer',
            }}
          >
            LOTUS
          </button>
        </div>

        {/* Subtle Phase 5 Music Player Bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {autoplayBlocked && (
            <button
              type="button"
              onClick={handleManualPlay}
              style={{
                background: 'rgba(255, 217, 138, 0.16)',
                border: '1px solid #FFD98A',
                color: '#FFD98A',
                borderRadius: '16px',
                padding: '5px 12px',
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: '0.7rem',
                fontWeight: 700,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Music size={12} />
              <span>PLAY TRACK ♫</span>
            </button>
          )}

          {!autoplayBlocked && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '5px 12px',
                background: 'rgba(20, 14, 38, 0.75)',
                borderRadius: '20px',
                border: '1px solid rgba(139, 92, 255, 0.35)',
              }}
            >
              {/* Play/Pause */}
              <button
                type="button"
                onClick={togglePlayPause}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: isPlaying ? '#FFD98A' : 'rgba(255, 255, 255, 0.5)',
                  cursor: 'pointer',
                  display: 'flex',
                  padding: 0,
                }}
              >
                {isPlaying ? <Pause size={13} /> : <Play size={13} />}
              </button>

              {/* Animated Soundwave Indicator */}
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '2px', height: '12px' }}>
                <span
                  style={{
                    width: '2px',
                    height: isPlaying ? '10px' : '3px',
                    background: '#FF4BD8',
                    animation: isPlaying ? 'equalizerWave 0.75s infinite' : 'none',
                  }}
                />
                <span
                  style={{
                    width: '2px',
                    height: isPlaying ? '12px' : '3px',
                    background: '#00F0FF',
                    animation: isPlaying ? 'equalizerWave 0.9s infinite 0.2s' : 'none',
                  }}
                />
                <span
                  style={{
                    width: '2px',
                    height: isPlaying ? '8px' : '3px',
                    background: '#FFD98A',
                    animation: isPlaying ? 'equalizerWave 0.8s infinite 0.4s' : 'none',
                  }}
                />
              </div>

              {/* Mute */}
              <button
                type="button"
                onClick={toggleMute}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: isMuted ? 'rgba(255, 255, 255, 0.3)' : '#B5C4FF',
                  cursor: 'pointer',
                  display: 'flex',
                  padding: 0,
                }}
              >
                {isMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Console Container */}
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          position: 'relative',
          zIndex: 30,
          margin: 'auto 0',
        }}
      >
        {/* ========================================================
            1. INTRO TERMINAL SEQUENCE
        ======================================================== */}
        {step === 'INTRO' && (
          <div
            style={{
              width: '100%',
              background: 'rgba(8, 6, 18, 0.9)',
              border: '1.5px solid rgba(0, 240, 255, 0.4)',
              borderRadius: '14px',
              padding: '24px 20px',
              boxShadow: '0 0 30px rgba(0, 240, 255, 0.2), inset 0 0 20px rgba(139, 92, 255, 0.1)',
              textAlign: 'left',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                paddingBottom: '10px',
                marginBottom: '16px',
              }}
            >
              <Terminal size={16} color="#00F0FF" />
              <span
                style={{
                  fontFamily: "'Space Grotesk', monospace",
                  fontSize: '0.74rem',
                  letterSpacing: '0.2em',
                  color: '#00F0FF',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                }}
              >
                HIPPO_ARCHIVE_INITIALIZER
              </span>
            </div>

            <div
              style={{
                fontFamily: "'Space Grotesk', monospace",
                fontSize: '0.86rem',
                lineHeight: 1.8,
                color: '#34D399',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                minHeight: '110px',
              }}
            >
              {introTypedLines.map((line, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: '#00F0FF' }}>&gt;</span>
                  <span>{line}</span>
                </div>
              ))}

              {currentIntroLine && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: '#00F0FF' }}>&gt;</span>
                  <span>{currentIntroLine}</span>
                  <span
                    style={{
                      width: '6px',
                      height: '14px',
                      background: '#34D399',
                      display: 'inline-block',
                      animation: 'terminalBlink 0.6s infinite',
                    }}
                  />
                </div>
              )}
            </div>

            {introComplete && (
              <button
                type="button"
                onClick={() => setStep('PHOTO_1')}
                style={{
                  marginTop: '18px',
                  width: '100%',
                  padding: '12px',
                  borderRadius: '8px',
                  background: 'rgba(0, 240, 255, 0.18)',
                  border: '1px solid #00F0FF',
                  color: '#00F0FF',
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 700,
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  transition: 'all 0.25s ease',
                }}
              >
                OPEN ARCHIVE FILES →
              </button>
            )}
          </div>
        )}

        {/* ========================================================
            2. SEQUENTIAL 3D PHOTO REVEAL (1 Photo at a time)
        ======================================================== */}
        {(step === 'PHOTO_1' || step === 'PHOTO_2' || step === 'PHOTO_3') && (
          <div
            style={{
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              perspective: '1000px',
            }}
          >
            {/* Archive File Label */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 14px',
                borderRadius: '16px',
                background: 'rgba(139, 92, 255, 0.18)',
                border: '1px solid rgba(139, 92, 255, 0.5)',
                marginBottom: '14px',
              }}
            >
              <ShieldAlert size={12} color="#FF4BD8" />
              <span
                style={{
                  fontFamily: "'Space Grotesk', monospace",
                  fontSize: '0.72rem',
                  letterSpacing: '0.18em',
                  color: '#FFD98A',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                }}
              >
                {PHOTOS[step].label}
              </span>
            </div>

            {/* 3D Glass Photo Card with Scanning Laser */}
            <div
              style={{
                position: 'relative',
                width: '100%',
                maxWidth: '340px',
                borderRadius: '16px',
                background: 'rgba(14, 10, 28, 0.8)',
                backdropFilter: 'blur(16px)',
                padding: '8px',
                border: '1.5px solid rgba(139, 92, 255, 0.65)',
                boxShadow:
                  '0 0 35px rgba(139, 92, 255, 0.4), 0 0 65px rgba(49, 91, 255, 0.25), 0 20px 45px rgba(0, 0, 0, 0.85)',
                overflow: 'hidden',
                animation: 'card3DFloat 6s ease-in-out infinite',
                marginBottom: '16px',
              }}
            >
              {/* Animated Laser Scanning Line */}
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  height: '3px',
                  background: 'linear-gradient(90deg, transparent, #00F0FF, #FF4BD8, transparent)',
                  boxShadow: '0 0 15px #00F0FF, 0 0 25px #FF4BD8',
                  animation: 'scanLineAnimation 3.5s ease-in-out infinite',
                  zIndex: 10,
                  pointerEvents: 'none',
                }}
              />

              {/* Exact Photo Asset */}
              <img
                src={PHOTOS[step].src}
                alt={PHOTOS[step].label}
                style={{
                  width: '100%',
                  height: 'auto',
                  maxHeight: 'min(44vh, 380px)',
                  display: 'block',
                  borderRadius: '10px',
                  objectFit: 'contain',
                  userSelect: 'none',
                  pointerEvents: 'none',
                }}
              />
            </div>

            {/* Digital Commentary Terminal */}
            <div
              style={{
                width: '100%',
                background: 'rgba(10, 8, 22, 0.88)',
                border: '1px solid rgba(139, 92, 255, 0.45)',
                borderRadius: '12px',
                padding: '14px 16px',
                textAlign: 'left',
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.6)',
                marginBottom: '16px',
              }}
            >
              <div
                style={{
                  fontFamily: "'Space Grotesk', monospace",
                  fontSize: '0.84rem',
                  lineHeight: 1.6,
                  color: 'rgba(255, 255, 255, 0.92)',
                  minHeight: '75px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                }}
              >
                {typedCommentary.map((line, idx) => (
                  <p key={idx} style={{ margin: 0, color: idx === 0 ? '#00F0FF' : '#FFFFFF' }}>
                    {line}
                  </p>
                ))}

                {currentLineText && (
                  <p style={{ margin: 0, color: '#FFFFFF' }}>
                    {currentLineText}
                    <span
                      style={{
                        display: 'inline-block',
                        width: '3px',
                        height: '1em',
                        marginLeft: '3px',
                        background: '#FF4BD8',
                        animation: 'terminalBlink 0.6s infinite',
                        verticalAlign: 'middle',
                      }}
                    />
                  </p>
                )}
              </div>

              {/* Verdict Badge */}
              {isPhotoCommentaryDone && (
                <div
                  style={{
                    marginTop: '12px',
                    paddingTop: '10px',
                    borderTop: '1px solid rgba(255, 255, 255, 0.12)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <span
                    style={{
                      fontFamily: "'Space Grotesk', sans-serif",
                      fontSize: '0.7rem',
                      letterSpacing: '0.14em',
                      color: '#FFD98A',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                    }}
                  >
                    VERDICT:
                  </span>
                  <span
                    style={{
                      fontFamily: "'Space Grotesk', 'Sora', sans-serif",
                      fontSize: '0.88rem',
                      fontWeight: 800,
                      letterSpacing: '0.1em',
                      color: '#FF4BD8',
                      textShadow: '0 0 12px rgba(255, 75, 216, 0.7)',
                    }}
                  >
                    {PHOTOS[step].verdict}
                  </span>
                </div>
              )}
            </div>

            {/* Next Evidence Button (Enabled only after commentary finishes) */}
            {isPhotoCommentaryDone && (
              <button
                type="button"
                onClick={() => {
                  if (step === 'PHOTO_1') setStep('PHOTO_2');
                  else if (step === 'PHOTO_2') setStep('PHOTO_3');
                  else if (step === 'PHOTO_3') setStep('FINAL_VERDICT');
                }}
                style={{
                  width: '100%',
                  maxWidth: '300px',
                  padding: '13px 24px',
                  borderRadius: '26px',
                  background: 'rgba(139, 92, 255, 0.22)',
                  border: '1.5px solid #8B5CFF',
                  color: '#FFFFFF',
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: '0.86rem',
                  fontWeight: 700,
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 0 25px rgba(139, 92, 255, 0.55)',
                  transition: 'all 0.3s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(139, 92, 255, 0.4)';
                  e.currentTarget.style.boxShadow = '0 0 35px rgba(139, 92, 255, 0.8)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(139, 92, 255, 0.22)';
                  e.currentTarget.style.boxShadow = '0 0 25px rgba(139, 92, 255, 0.55)';
                  e.currentTarget.style.transform = 'translateY(0px)';
                }}
              >
                <span>{step === 'PHOTO_3' ? 'VIEW FINAL VERDICT' : 'NEXT EVIDENCE'}</span>
                <span>→</span>
              </button>
            )}
          </div>
        )}

        {/* ========================================================
            3. FINAL VERDICT SEQUENCE
        ======================================================== */}
        {step === 'FINAL_VERDICT' && (
          <div
            style={{
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              animation: 'fadeInPlaceholder 0.8s ease forwards',
            }}
          >
            {/* Case Closed Stamp */}
            <h2
              style={{
                fontFamily: "'Space Grotesk', 'Sora', sans-serif",
                fontWeight: 900,
                fontSize: 'clamp(1.8rem, 5.5vw, 2.5rem)',
                letterSpacing: '0.14em',
                lineHeight: 1.2,
                textTransform: 'uppercase',
                margin: '0 0 16px 0',
                animation: 'caseClosedGlow 3s ease-in-out infinite',
              }}
            >
              CASE CLOSED. 💀
            </h2>

            {/* Verdict Summary */}
            <div
              style={{
                background: 'rgba(16, 12, 32, 0.75)',
                border: '1px solid rgba(255, 217, 138, 0.4)',
                borderRadius: '14px',
                padding: '20px 24px',
                width: '100%',
                boxShadow: '0 0 25px rgba(255, 217, 138, 0.25)',
                marginBottom: '28px',
              }}
            >
              <p
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 700,
                  fontSize: 'clamp(0.88rem, 2.6vw, 1.05rem)',
                  letterSpacing: '0.16em',
                  color: '#FFD98A',
                  textTransform: 'uppercase',
                  margin: '0 0 10px 0',
                }}
              >
                THREE PHOTOS. ONE LEGENDARY HIPPOPOTAMUS.
              </p>
              <p
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 500,
                  fontSize: 'clamp(0.78rem, 2.2vw, 0.92rem)',
                  letterSpacing: '0.1em',
                  color: 'rgba(255, 255, 255, 0.82)',
                  textTransform: 'uppercase',
                  margin: 0,
                }}
              >
                THE INTERNET WAS NOT READY FOR THIS ARCHIVE.
              </p>
            </div>

            {/* Decision Buttons */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                width: '100%',
                alignItems: 'center',
              }}
            >
              {/* One Last Surprise Button (Advances to Phase 6 & stops song) */}
              <button
                type="button"
                onClick={handleProceedToPhase6Clean}
                style={{
                  width: '100%',
                  maxWidth: '320px',
                  padding: '14px 26px',
                  borderRadius: '28px',
                  background: 'rgba(255, 67, 215, 0.22)',
                  border: '1.5px solid #FF4BD8',
                  color: '#FFFFFF',
                  fontFamily: "'Space Grotesk', 'Sora', sans-serif",
                  fontSize: '0.88rem',
                  fontWeight: 800,
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 0 30px rgba(255, 67, 215, 0.6), 0 0 50px rgba(139, 92, 255, 0.35)',
                  transition: 'all 0.3s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 67, 215, 0.38)';
                  e.currentTarget.style.boxShadow =
                    '0 0 40px rgba(255, 67, 215, 0.85), 0 0 65px rgba(139, 92, 255, 0.5)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 67, 215, 0.22)';
                  e.currentTarget.style.boxShadow =
                    '0 0 30px rgba(255, 67, 215, 0.6), 0 0 50px rgba(139, 92, 255, 0.35)';
                  e.currentTarget.style.transform = 'translateY(0px)';
                }}
              >
                <span>ONE LAST SURPRISE</span>
                <span style={{ fontSize: '1.15em' }}>→</span>
              </button>

              {/* Replay The Evidence Button (Restarts photos, keeps song alive!) */}
              <button
                type="button"
                onClick={handleReplayEvidence}
                style={{
                  width: '100%',
                  maxWidth: '320px',
                  padding: '12px 22px',
                  borderRadius: '28px',
                  background: 'rgba(16, 12, 32, 0.65)',
                  border: '1px solid rgba(139, 92, 255, 0.5)',
                  color: '#B5C4FF',
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  transition: 'all 0.25s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#00F0FF';
                  e.currentTarget.style.color = '#FFFFFF';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(139, 92, 255, 0.5)';
                  e.currentTarget.style.color = '#B5C4FF';
                }}
              >
                <RotateCcw size={14} />
                <span>REPLAY THE EVIDENCE ↻</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
