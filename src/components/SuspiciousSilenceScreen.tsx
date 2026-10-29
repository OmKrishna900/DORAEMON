import React, { useState, useEffect, useRef } from 'react';
import { Headphones, Volume2, VolumeX, ArrowLeft, Play, Radio } from 'lucide-react';
import { SuspiciousAtmosphere } from './SuspiciousAtmosphere';
import { soundManager } from '../utils/soundManager';

interface SuspiciousSilenceScreenProps {
  onProceedToShinchan: () => void;
  onBackToMemory: () => void;
}

// Configurable audio asset path
export const SUSPICIOUS_AUDIO_SRC = '/audio/suspicious-audio.mp3';

export const SuspiciousSilenceScreen: React.FC<SuspiciousSilenceScreenProps> = ({
  onProceedToShinchan,
  onBackToMemory,
}) => {
  // Typewriter state
  const [typedTitle, setTypedTitle] = useState('');
  const [isTypingDone, setIsTypingDone] = useState(false);
  const [showSubtext, setShowSubtext] = useState(false);

  // Audio lifecycle state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isEnded, setIsEnded] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [loadError, setLoadError] = useState(false);

  // Typewriter text definition
  const FULL_TITLE = 'AHEM... LISTEN CAREFULLY. 👀';

  // 1. Typewriter animation effect
  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      index++;
      setTypedTitle(FULL_TITLE.slice(0, index));
      if (index >= FULL_TITLE.length) {
        clearInterval(interval);
        setIsTypingDone(true);
        setTimeout(() => setShowSubtext(true), 350);
      }
    }, 55);

    return () => clearInterval(interval);
  }, []);

  // 2. Audio initialization & strict lifecycle management
  useEffect(() => {
    const audio = soundManager.getAudio('SUSPICIOUS_SILENCE');
    audioRef.current = audio;

    const handlePlay = () => {
      setIsPlaying(true);
      setAutoplayBlocked(false);
      setLoadError(false);
    };

    const handlePause = () => {
      setIsPlaying(false);
    };

    // CRITICAL REQUIREMENT: Trigger completion strictly via the native 'ended' event
    const handleEnded = () => {
      setIsPlaying(false);
      setIsEnded(true);
    };

    const handleError = () => {
      if (audio.error && audio.error.code === 1) {
        // Aborted - normal when paused or during unmount
        return;
      }
      // If error occurs, try direct root path as fallback
      if (audio.src && !audio.src.endsWith('/suspicious-audio.mp3')) {
        audio.src = '/suspicious-audio.mp3';
        audio.load();
        audio.play().catch(() => {});
        return;
      }
      setLoadError(true);
      setIsPlaying(false);
    };

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    // Immediately trigger playback on phase start
    soundManager.playPhaseAudio('SUSPICIOUS_SILENCE', false).then(() => {
      setIsPlaying(!audio.paused);
      setAutoplayBlocked(false);
      setLoadError(false);
    }).catch(() => {
      setAutoplayBlocked(true);
      setIsPlaying(false);
    });

    return () => {
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      soundManager.pausePhaseAudio('SUSPICIOUS_SILENCE', true);
    };
  }, []);

  const handleManualPlay = () => {
    if (!audioRef.current) return;
    setLoadError(false);
    audioRef.current
      .play()
      .then(() => {
        setIsPlaying(true);
        setAutoplayBlocked(false);
        setLoadError(false);
      })
      .catch(() => {
        setAutoplayBlocked(true);
      });
  };

  const toggleMute = () => {
    if (!audioRef.current) return;
    audioRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  // Generate 24 waveform equalizer bar heights
  const equalizerBars = [
    0.4, 0.7, 0.9, 0.6, 0.3, 0.8, 1.0, 0.65, 0.45, 0.85, 0.95, 0.5,
    0.5, 0.95, 0.85, 0.45, 0.65, 1.0, 0.8, 0.3, 0.6, 0.9, 0.7, 0.4,
  ];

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
      {/* Background Suspicious Atmosphere */}
      <SuspiciousAtmosphere />

      {/* Top Utility Bar */}
      <div
        style={{
          width: '100%',
          maxWidth: '480px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px',
          zIndex: 50,
        }}
      >
        <button
          type="button"
          onClick={onBackToMemory}
          style={{
            background: 'rgba(16, 12, 32, 0.65)',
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
            transition: 'all 0.3s ease',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = '#FF4BD8';
            e.currentTarget.style.color = '#FFFFFF';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'rgba(139, 92, 255, 0.4)';
            e.currentTarget.style.color = '#B5C4FF';
          }}
        >
          <ArrowLeft size={13} />
          <span>MEMORY</span>
        </button>

        {/* Audio Mute Control */}
        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? 'Unmute' : 'Mute'}
          style={{
            background: 'rgba(16, 12, 32, 0.65)',
            border: '1px solid rgba(139, 92, 255, 0.4)',
            color: isMuted ? 'rgba(255, 255, 255, 0.4)' : '#FFD98A',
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
          {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          <span>{isMuted ? 'MUTED' : 'AUDIO ON'}</span>
        </button>
      </div>

      {/* Main Console Container */}
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          zIndex: 30,
          margin: 'auto 0',
          textAlign: 'center',
        }}
      >
        {/* ========================================================
            1. NEON PULSING RING & HEADPHONE ICON
        ======================================================== */}
        <div
          style={{
            position: 'relative',
            width: '140px',
            height: '140px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '28px',
            border: isEnded
              ? '2px solid #FF4B72'
              : '2px solid rgba(139, 92, 255, 0.75)',
            boxShadow: isEnded
              ? '0 0 30px rgba(255, 75, 114, 0.6), inset 0 0 20px rgba(255, 75, 114, 0.3)'
              : '0 0 30px rgba(139, 92, 255, 0.5), inset 0 0 20px rgba(139, 92, 255, 0.25)',
            animation: isEnded ? 'none' : 'neonRingBreathe 4s ease-in-out infinite',
            transition: 'border-color 0.5s ease, box-shadow 0.5s ease',
          }}
        >
          {/* Subtle Outer Glow Aura */}
          <div
            style={{
              position: 'absolute',
              inset: '-15px',
              borderRadius: '50%',
              background: isEnded
                ? 'radial-gradient(circle, rgba(255, 75, 114, 0.25) 0%, transparent 70%)'
                : 'radial-gradient(circle, rgba(139, 92, 255, 0.2) 0%, rgba(49, 91, 255, 0.1) 50%, transparent 70%)',
              filter: 'blur(10px)',
              zIndex: -1,
            }}
          />

          <Headphones
            size={52}
            color={isEnded ? '#FF4B72' : '#8B5CFF'}
            style={{
              filter: isEnded
                ? 'drop-shadow(0 0 12px #FF4B72)'
                : 'drop-shadow(0 0 14px rgba(139, 92, 255, 0.85)) drop-shadow(0 0 28px rgba(49, 91, 255, 0.5))',
              transition: 'color 0.4s ease, filter 0.4s ease',
            }}
          />
        </div>

        {/* ========================================================
            2. ON-SCREEN TEXT & TYPEWRITER ANIMATION
        ======================================================== */}
        {/* Line 1: Typewriter Title */}
        <h1
          style={{
            fontFamily: "'Space Grotesk', 'Sora', sans-serif",
            fontWeight: 800,
            fontSize: 'clamp(1.25rem, 4.2vw, 1.75rem)',
            letterSpacing: '0.14em',
            lineHeight: 1.3,
            textTransform: 'uppercase',
            color: '#FFFFFF',
            margin: '0 0 12px 0',
            textShadow:
              '0 0 16px rgba(139, 92, 255, 0.85), 0 0 32px rgba(49, 91, 255, 0.5)',
            minHeight: '2.4em',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span>{typedTitle}</span>
          {!isTypingDone && (
            <span
              style={{
                display: 'inline-block',
                width: '3px',
                height: '1.2em',
                marginLeft: '4px',
                backgroundColor: '#8B5CFF',
                boxShadow: '0 0 8px #8B5CFF',
                animation: 'cursorBlink 0.8s infinite',
                verticalAlign: 'middle',
              }}
            />
          )}
        </h1>

        {/* Line 2: Subtext */}
        <p
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 500,
            fontSize: 'clamp(0.85rem, 2.4vw, 1.02rem)',
            letterSpacing: '0.08em',
            lineHeight: 1.5,
            color: 'rgba(255, 255, 255, 0.82)',
            margin: '0 0 20px 0',
            padding: '0 12px',
            opacity: showSubtext ? 1 : 0,
            transform: showSubtext ? 'translateY(0px)' : 'translateY(12px)',
            transition: 'opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1), transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          “Before we proceed, there's something you need to hear.”
        </p>

        {/* ========================================================
            3. ANIMATED AUDIO WAVEFORM / EQUALIZER
        ======================================================== */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px',
            height: '48px',
            margin: '8px 0 24px 0',
            padding: '0 16px',
            width: '100%',
            maxWidth: '320px',
          }}
        >
          {equalizerBars.map((heightFactor, i) => (
            <span
              key={i}
              style={{
                width: '4px',
                height: isPlaying ? `${Math.max(6, heightFactor * 42)}px` : isEnded ? '4px' : '6px',
                borderRadius: '3px',
                backgroundColor: isEnded
                  ? '#10B981'
                  : i % 2 === 0
                  ? '#8B5CFF'
                  : '#315BFF',
                boxShadow: isEnded
                  ? '0 0 8px #10B981'
                  : i % 2 === 0
                  ? '0 0 10px rgba(139, 92, 255, 0.7)'
                  : '0 0 10px rgba(49, 91, 255, 0.7)',
                animation: isPlaying
                  ? `audioBarBounce 0.75s ease-in-out infinite ${(i * 0.05).toFixed(2)}s`
                  : 'none',
                transition: 'height 0.35s ease, background-color 0.4s ease',
              }}
            />
          ))}
        </div>

        {/* ========================================================
            4. TRANSMISSION STATUS BADGE & AUTOPLAY FALLBACK
        ======================================================== */}
        <div style={{ marginBottom: '20px', minHeight: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {autoplayBlocked && !isEnded && (
            <button
              type="button"
              onClick={handleManualPlay}
              style={{
                background: 'rgba(139, 92, 255, 0.22)',
                border: '1.5px solid #8B5CFF',
                color: '#FFFFFF',
                borderRadius: '24px',
                padding: '10px 24px',
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: '0.85rem',
                fontWeight: 700,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                cursor: 'pointer',
                boxShadow: '0 0 25px rgba(139, 92, 255, 0.55)',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(139, 92, 255, 0.4)';
                e.currentTarget.style.boxShadow = '0 0 35px rgba(139, 92, 255, 0.8)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(139, 92, 255, 0.22)';
                e.currentTarget.style.boxShadow = '0 0 25px rgba(139, 92, 255, 0.55)';
              }}
            >
              <Play size={16} />
              <span>PLAY AUDIO 🎧</span>
            </button>
          )}

          {!autoplayBlocked && !isEnded && (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 16px',
                borderRadius: '16px',
                background: 'rgba(139, 92, 255, 0.12)',
                border: '1px solid rgba(139, 92, 255, 0.35)',
              }}
            >
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: '#315BFF',
                  boxShadow: '0 0 8px #315BFF',
                  animation: 'transmissionDotPulse 1.2s infinite',
                }}
              />
              <span
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  letterSpacing: '0.2em',
                  color: '#B8C7FF',
                  textTransform: 'uppercase',
                }}
              >
                AUDIO TRANSMISSION IN PROGRESS...
              </span>
            </div>
          )}

          {isEnded && (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 18px',
                borderRadius: '16px',
                background: 'rgba(16, 185, 129, 0.15)',
                border: '1px solid #10B981',
                boxShadow: '0 0 16px rgba(16, 185, 129, 0.35)',
              }}
            >
              <Radio size={14} color="#10B981" />
              <span
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  letterSpacing: '0.2em',
                  color: '#10B981',
                  textTransform: 'uppercase',
                }}
              >
                TRANSMISSION COMPLETE ✓
              </span>
            </div>
          )}

          {loadError && (
            <span style={{ color: '#FF4B72', fontSize: '0.76rem', letterSpacing: '0.1em' }}>
              AUDIO LOAD ERROR • PLEASE CHECK FILE
            </span>
          )}
        </div>

        {/* Playful Footer Notice */}
        <p
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: '0.8rem',
            fontStyle: 'italic',
            letterSpacing: '0.06em',
            color: 'rgba(255, 255, 255, 0.5)',
            margin: '0 0 24px 0',
          }}
        >
          “Don't ask questions. Just listen. 💀”
        </p>

        {/* ========================================================
            5. AFTER AUDIO ENDS: WARNING & PROCEED BUTTON
            (Strictly rendered ONLY after audio has ended!)
        ======================================================== */}
        {isEnded && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              width: '100%',
              animation: 'fadeInPlaceholder 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards',
            }}
          >
            {/* Warning Message */}
            <p
              style={{
                fontFamily: "'Space Grotesk', 'Sora', sans-serif",
                fontWeight: 800,
                fontSize: 'clamp(1.05rem, 3.4vw, 1.4rem)',
                letterSpacing: '0.14em',
                lineHeight: 1.3,
                textTransform: 'uppercase',
                margin: '0 0 20px 0',
                animation: 'warningGlitchPulse 2.4s ease-in-out infinite',
              }}
            >
              OH NO... YOU'VE BEEN WARNED. 💀
            </p>

            {/* Glowing Action Button */}
            <button
              type="button"
              onClick={onProceedToShinchan}
              style={{
                width: '100%',
                maxWidth: '340px',
                padding: '15px 28px',
                borderRadius: '28px',
                background: 'rgba(255, 75, 114, 0.16)',
                backdropFilter: 'blur(12px)',
                border: '1.5px solid #FF4B72',
                color: '#FFFFFF',
                fontFamily: "'Space Grotesk', 'Sora', sans-serif",
                fontSize: '0.88rem',
                fontWeight: 700,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                boxShadow:
                  '0 0 25px rgba(255, 75, 114, 0.55), 0 0 45px rgba(139, 92, 255, 0.35)',
                transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 75, 114, 0.32)';
                e.currentTarget.style.boxShadow =
                  '0 0 35px rgba(255, 75, 114, 0.8), 0 0 60px rgba(139, 92, 255, 0.5)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 75, 114, 0.16)';
                e.currentTarget.style.boxShadow =
                  '0 0 25px rgba(255, 75, 114, 0.55), 0 0 45px rgba(139, 92, 255, 0.35)';
                e.currentTarget.style.transform = 'translateY(0px)';
              }}
            >
              <span>CONTINUE AT YOUR OWN RISK</span>
              <span style={{ fontSize: '1.15em' }}>→</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
