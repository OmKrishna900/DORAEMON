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
  BookOpen,
  Feather,
} from 'lucide-react';
import { phase18Config } from '../config/phase18.config';
import { SilenceAtmosphere } from './SilenceAtmosphere';

type Phase18Stage =
  | 'OPENING_TEXT'
  | 'DIVINE_DARSHAN'
  | 'PRAYER_AUDIO'
  | 'RESTLESS_MIND_VIDEO'
  | 'KRISHNA_WISDOM'
  | 'FINAL_PAUSE';

interface DivinePauseScreenProps {
  onProceedToPhase19: () => void;
  onBackToPhase17: () => void;
  onBackToLotus: () => void;
}

export const DivinePauseScreen: React.FC<DivinePauseScreenProps> = ({
  onProceedToPhase19,
  onBackToPhase17,
  onBackToLotus,
}) => {
  // Current active stage
  const [stage, setStage] = useState<Phase18Stage>('OPENING_TEXT');

  // Stage 1: Opening text sequence state
  const [openingIndex, setOpeningIndex] = useState<number>(0);
  const [openingOpacity, setOpeningOpacity] = useState<number>(0);

  // Stage 2: Darshan prayers state
  const [darshanPrayerIndex, setDarshanPrayerIndex] = useState<number>(0);
  const [darshanPrayerOpacity, setDarshanPrayerOpacity] = useState<number>(0);

  // Stage 3: Audio Prayer state
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [isAudioMuted, setIsAudioMuted] = useState<boolean>(false);
  const [audioCurrentTime, setAudioCurrentTime] = useState<number>(0);
  const [audioDuration, setAudioDuration] = useState<number>(0);
  const [audioBlocked, setAudioBlocked] = useState<boolean>(false);

  // Stage 4: Video state
  const [videoCurrentTime, setVideoCurrentTime] = useState<number>(0);
  const [isVideoMuted, setIsVideoMuted] = useState<boolean>(false);

  // Media references
  const prayerAudioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const timerRef = useRef<number | null>(null);

  // Clear timers safely
  const clearActiveTimer = useCallback(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Safe audio cleanup
  const stopAllMedia = useCallback(() => {
    clearActiveTimer();
    if (prayerAudioRef.current) {
      prayerAudioRef.current.pause();
      prayerAudioRef.current.currentTime = 0;
    }
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  }, [clearActiveTimer]);

  // Overall unmount cleanup
  useEffect(() => {
    return () => {
      stopAllMedia();
    };
  }, [stopAllMedia]);

  // =========================================================================
  // STAGE 1: OPENING TEXT ANIMATION SEQUENCE
  // =========================================================================
  useEffect(() => {
    if (stage !== 'OPENING_TEXT') return;

    // Fade in current text
    const fadeInTimer = window.setTimeout(() => {
      setOpeningOpacity(1);
    }, 150);

    // Hold and fade out
    const holdTimer = window.setTimeout(() => {
      setOpeningOpacity(0);

      // Advance to next statement or transition to darshan
      const nextTimer = window.setTimeout(() => {
        if (openingIndex < phase18Config.opening.statements.length - 1) {
          setOpeningIndex((prev) => prev + 1);
        } else {
          // Transition to Stage 2: Divine Darshan
          setStage('DIVINE_DARSHAN');
        }
      }, 700);

      return () => window.clearTimeout(nextTimer);
    }, phase18Config.opening.holdDurationMs);

    return () => {
      window.clearTimeout(fadeInTimer);
      window.clearTimeout(holdTimer);
    };
  }, [stage, openingIndex]);

  // Manual advance for opening text
  const advanceOpeningText = () => {
    setOpeningOpacity(0);
    setTimeout(() => {
      if (openingIndex < phase18Config.opening.statements.length - 1) {
        setOpeningIndex((prev) => prev + 1);
      } else {
        setStage('DIVINE_DARSHAN');
      }
    }, 250);
  };

  // =========================================================================
  // STAGE 2: DIVINE DARSHAN PRAYERS SEQUENCE
  // =========================================================================
  useEffect(() => {
    if (stage !== 'DIVINE_DARSHAN') return;

    // Fade in prayer 1
    const prayerTimer1 = window.setTimeout(() => {
      setDarshanPrayerIndex(0);
      setDarshanPrayerOpacity(1);
    }, 600);

    // Switch to prayer 2 after 5s
    const switchTimer = window.setTimeout(() => {
      setDarshanPrayerOpacity(0);
      const prayerTimer2 = window.setTimeout(() => {
        setDarshanPrayerIndex(1);
        setDarshanPrayerOpacity(1);
      }, 700);

      return () => window.clearTimeout(prayerTimer2);
    }, 5500);

    return () => {
      window.clearTimeout(prayerTimer1);
      window.clearTimeout(switchTimer);
    };
  }, [stage]);

  // Transition from Darshan to Prayer Audio scene
  const proceedToPrayerAudio = () => {
    setStage('PRAYER_AUDIO');
  };

  // =========================================================================
  // STAGE 3: PRAYER AUDIO CONTROLLER
  // =========================================================================
  useEffect(() => {
    if (stage !== 'PRAYER_AUDIO') return;

    const audio = new Audio(phase18Config.assets.prayerAudio);
    audio.preload = 'auto';
    audio.volume = isAudioMuted ? 0 : 0.85;
    audio.loop = false; // MUST NOT loop!

    prayerAudioRef.current = audio;

    const handleLoadedMetadata = () => {
      setAudioDuration(audio.duration || 31);
    };

    const handleTimeUpdate = () => {
      setAudioCurrentTime(audio.currentTime);
    };

    const handlePlay = () => {
      setIsAudioPlaying(true);
      setAudioBlocked(false);
    };

    const handlePause = () => {
      setIsAudioPlaying(false);
    };

    // The genuine end of audio triggers smooth pause and then next stage
    const handleEnded = () => {
      setIsAudioPlaying(false);
      // Sincere peaceful pause of 1800ms before revealing the restless mind video
      timerRef.current = window.setTimeout(() => {
        setStage('RESTLESS_MIND_VIDEO');
      }, 1800);
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);

    // Attempt playback immediately
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Autoplay policy prevented immediate playback; show tap-to-play button
        setAudioBlocked(true);
        setIsAudioPlaying(false);
      });
    }

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
      audio.pause();
      prayerAudioRef.current = null;
    };
  }, [stage, isAudioMuted]);

  // Audio Play/Pause toggle
  const togglePrayerAudio = () => {
    const audio = prayerAudioRef.current;
    if (!audio) return;

    if (audio.paused) {
      audio.play().then(() => {
        setIsAudioPlaying(true);
        setAudioBlocked(false);
      }).catch(() => {
        setAudioBlocked(true);
      });
    } else {
      audio.pause();
      setIsAudioPlaying(false);
    }
  };

  // Audio Mute toggle
  const toggleMute = () => {
    const audio = prayerAudioRef.current;
    if (audio) {
      if (isAudioMuted) {
        audio.volume = 0.85;
        setIsAudioMuted(false);
      } else {
        audio.volume = 0;
        setIsAudioMuted(true);
      }
    } else {
      setIsAudioMuted(!isAudioMuted);
    }
  };

  // =========================================================================
  // STAGE 4: VIDEO CONTROLLER (THE RESTLESS MIND)
  // =========================================================================
  useEffect(() => {
    if (stage !== 'RESTLESS_MIND_VIDEO') return;

    // Stop prayer audio completely
    if (prayerAudioRef.current) {
      prayerAudioRef.current.pause();
    }

    const video = videoRef.current;
    if (video) {
      video.currentTime = 0;
      video.muted = isVideoMuted;
      video.play().catch(() => {
        // In case autoplay is restricted, keep muted and retry
        video.muted = true;
        setIsVideoMuted(true);
        video.play().catch(() => {});
      });
    }
  }, [stage, isVideoMuted]);

  const handleVideoTimeUpdate = () => {
    if (videoRef.current) {
      setVideoCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleVideoEnded = () => {
    // Smooth transition into Stage 5: Krishna's Wisdom
    timerRef.current = window.setTimeout(() => {
      setStage('KRISHNA_WISDOM');
    }, 1200);
  };

  // =========================================================================
  // NAVIGATION & EXIT HANDLERS
  // =========================================================================
  const handleExitToPhase17 = () => {
    stopAllMedia();
    onBackToPhase17();
  };

  const handleExitToLotus = () => {
    stopAllMedia();
    onBackToLotus();
  };

  const handleProceedToQuestions = () => {
    stopAllMedia();
    onProceedToPhase19();
  };

  // Format seconds to mm:ss
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainder = Math.floor(secs % 60);
    return `${mins}:${remainder.toString().padStart(2, '0')}`;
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
        overflowY: stage === 'KRISHNA_WISDOM' || stage === 'FINAL_PAUSE' ? 'auto' : 'hidden',
        WebkitOverflowScrolling: 'touch',
        boxSizing: 'border-box',
        userSelect: 'none',
      }}
    >
      <SilenceAtmosphere />

      {/* Volumetric Cosmic Aura */}
      <div
        style={{
          position: 'fixed',
          top: '20%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'clamp(320px, 75vw, 900px)',
          height: 'clamp(320px, 75vw, 900px)',
          borderRadius: '50%',
          background:
            stage === 'RESTLESS_MIND_VIDEO'
              ? 'radial-gradient(circle, rgba(99, 102, 241, 0.08) 0%, rgba(15, 23, 42, 0.3) 60%, transparent 80%)'
              : 'radial-gradient(circle, rgba(251, 191, 36, 0.12) 0%, rgba(30, 27, 75, 0.35) 55%, transparent 80%)',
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
        {/* Left: Navigation Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={handleExitToPhase17}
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
            title="Return to Phase 17 Letter"
          >
            <ArrowLeft size={13} />
            <span>PHASE 17</span>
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
            {stage === 'OPENING_TEXT' && 'I. INVOCATION'}
            {stage === 'DIVINE_DARSHAN' && 'II. DARSHAN'}
            {stage === 'PRAYER_AUDIO' && 'III. THE PRAYER'}
            {stage === 'RESTLESS_MIND_VIDEO' && 'IV. RESTLESS MIND'}
            {stage === 'KRISHNA_WISDOM' && 'V. KRISHNA\'S WISDOM'}
            {stage === 'FINAL_PAUSE' && 'VI. SACRED CALM'}
          </span>
        </div>

        {/* Right: Quick Stage Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {stage === 'PRAYER_AUDIO' && (
            <button
              onClick={toggleMute}
              style={{
                background: isAudioMuted ? 'rgba(239, 68, 68, 0.15)' : 'rgba(251, 191, 36, 0.12)',
                border: '1px solid rgba(251, 191, 36, 0.3)',
                color: '#FDE68A',
                borderRadius: '8px',
                padding: '7px 10px',
                fontSize: '11px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontFamily: "'Space Grotesk', sans-serif",
              }}
              title={isAudioMuted ? 'Unmute' : 'Mute'}
            >
              {isAudioMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
            </button>
          )}

          {/* Skip / Next stage button */}
          {stage !== 'FINAL_PAUSE' && (
            <button
              onClick={() => {
                if (stage === 'OPENING_TEXT') setStage('DIVINE_DARSHAN');
                else if (stage === 'DIVINE_DARSHAN') setStage('PRAYER_AUDIO');
                else if (stage === 'PRAYER_AUDIO') {
                  if (prayerAudioRef.current) prayerAudioRef.current.pause();
                  setStage('RESTLESS_MIND_VIDEO');
                } else if (stage === 'RESTLESS_MIND_VIDEO') {
                  if (videoRef.current) videoRef.current.pause();
                  setStage('KRISHNA_WISDOM');
                } else if (stage === 'KRISHNA_WISDOM') setStage('FINAL_PAUSE');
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
      {/* SCENE 1: OPENING TEXT — THE FLOATING CHAPTER */}
      {/* =================================================================== */}
      {stage === 'OPENING_TEXT' && (
        <div
          onClick={advanceOpeningText}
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
          {/* Subtle floating gold dust particle container */}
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
              transition: 'opacity 0.9s cubic-bezier(0.16, 1, 0.3, 1), transform 0.9s cubic-bezier(0.16, 1, 0.3, 1)',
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
              <Feather size={14} color="#F59E0B" />
              <span>THE DIVINE PAUSE</span>
            </div>

            <h1
              style={{
                fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                fontSize: 'clamp(28px, 6.5vw, 54px)',
                fontWeight: 700,
                letterSpacing: '0.03em',
                lineHeight: 1.3,
                color: '#FFFBEB',
                margin: 0,
                textShadow: '0 0 45px rgba(251, 191, 36, 0.45), 0 2px 20px rgba(0, 0, 0, 0.9)',
              }}
            >
              {phase18Config.opening.statements[openingIndex]}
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
            Tap anywhere to proceed
          </p>
        </div>
      )}

      {/* =================================================================== */}
      {/* SCENE 2 & 3: LORD KRISHNA & RADHA DARSHAN + PRAYER AUDIO SCENE */}
      {/* =================================================================== */}
      {(stage === 'DIVINE_DARSHAN' || stage === 'PRAYER_AUDIO') && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            overflow: 'hidden',
            zIndex: 10,
          }}
        >
          {/* Full-screen Divine Image with slow Ken Burns push */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `url(${phase18Config.assets.krishnaImage})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center 28%',
              transform: 'scale(1.04)',
              animation: 'kenBurnsSlow 30s ease-in-out infinite alternate',
              filter: 'brightness(0.92) contrast(1.05)',
            }}
          />

          {/* Atmospheric gradient overlay for contrast and devotion */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(to top, rgba(2, 4, 10, 0.94) 0%, rgba(2, 4, 10, 0.4) 45%, rgba(2, 4, 10, 0.7) 100%)',
              pointerEvents: 'none',
            }}
          />

          {/* STAGE 2 OVERLAY: The Personal Prayers */}
          {stage === 'DIVINE_DARSHAN' && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                alignItems: 'center',
                padding: '40px 24px max(50px, env(safe-area-inset-bottom, 50px)) 24px',
                textAlign: 'center',
                boxSizing: 'border-box',
                zIndex: 20,
              }}
            >
              <div
                style={{
                  maxWidth: '780px',
                  opacity: darshanPrayerOpacity,
                  transform: `translateY(${darshanPrayerOpacity === 1 ? '0px' : '15px'})`,
                  transition: 'all 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
                  marginBottom: '32px',
                }}
              >
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '4px 12px',
                    borderRadius: '999px',
                    background: 'rgba(251, 191, 36, 0.15)',
                    border: '1px solid rgba(251, 191, 36, 0.4)',
                    color: '#FDE68A',
                    fontSize: '11px',
                    fontWeight: 700,
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    marginBottom: '16px',
                    fontFamily: "'Space Grotesk', monospace",
                  }}
                >
                  <Sparkles size={12} color="#F59E0B" />
                  <span>SRI SRI RADHA KRISHNA DARSHAN</span>
                </div>

                <h2
                  style={{
                    fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                    fontSize: 'clamp(24px, 5.5vw, 42px)',
                    fontWeight: 700,
                    lineHeight: 1.35,
                    color: '#FFFBEB',
                    margin: 0,
                    textShadow:
                      '0 0 35px rgba(251, 191, 36, 0.5), 0 2px 15px rgba(0,0,0,0.9)',
                  }}
                >
                  {phase18Config.darshan.prayers[darshanPrayerIndex]}
                </h2>
              </div>

              {/* Action Button: Seek Blessings Audio */}
              <button
                onClick={proceedToPrayerAudio}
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
                <Sparkles size={16} />
                <span>SEEK HIS BLESSINGS</span>
                <ArrowRight size={15} />
              </button>
            </div>
          )}

          {/* STAGE 3 OVERLAY: A Moment to Seek His Blessings (Audio Scene) */}
          {stage === 'PRAYER_AUDIO' && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                alignItems: 'center',
                padding: '40px 24px max(40px, env(safe-area-inset-bottom, 40px)) 24px',
                textAlign: 'center',
                boxSizing: 'border-box',
                zIndex: 20,
              }}
            >
              {/* Sacred Luminous Rings Audio Visualizer */}
              <div
                style={{
                  position: 'relative',
                  width: '120px',
                  height: '120px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '24px',
                }}
              >
                {/* Outer pulsing ring 1 */}
                <div
                  style={{
                    position: 'absolute',
                    inset: '-18px',
                    borderRadius: '50%',
                    border: '1px solid rgba(251, 191, 36, 0.25)',
                    animation: isAudioPlaying ? 'pulseRing 3s ease-out infinite' : 'none',
                  }}
                />
                {/* Outer pulsing ring 2 */}
                <div
                  style={{
                    position: 'absolute',
                    inset: '-8px',
                    borderRadius: '50%',
                    border: '1px solid rgba(251, 191, 36, 0.4)',
                    animation: isAudioPlaying ? 'pulseRing 3s ease-out infinite 1s' : 'none',
                  }}
                />
                {/* Central Play/Pause Trigger */}
                <button
                  onClick={togglePrayerAudio}
                  style={{
                    width: '76px',
                    height: '76px',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, #F59E0B 0%, #B45309 100%)',
                    border: '2px solid #FDE68A',
                    color: '#0F172A',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    boxShadow: '0 0 30px rgba(245, 158, 11, 0.55)',
                    transition: 'all 0.2s ease',
                  }}
                  title={isAudioPlaying ? 'Pause prayer' : 'Play prayer'}
                >
                  {isAudioPlaying ? <Pause size={28} /> : <Play size={28} style={{ marginLeft: '4px' }} />}
                </button>
              </div>

              {/* Title & Subtitle */}
              <h2
                style={{
                  fontFamily: "'Cinzel', serif",
                  fontSize: 'clamp(20px, 4.5vw, 32px)',
                  fontWeight: 800,
                  letterSpacing: '0.06em',
                  color: '#FFFBEB',
                  margin: '0 0 8px 0',
                  textShadow: '0 0 25px rgba(251, 191, 36, 0.5)',
                }}
              >
                {phase18Config.audioScene.title}
              </h2>

              <p
                style={{
                  fontFamily: "'Cormorant Garamond', italic, serif",
                  fontSize: 'clamp(17px, 3.8vw, 22px)',
                  fontStyle: 'italic',
                  color: '#FDE68A',
                  margin: '0 0 16px 0',
                }}
              >
                {phase18Config.audioScene.subtitle}
              </p>

              {/* Audio Progress Bar */}
              <div
                style={{
                  width: 'min(90vw, 380px)',
                  marginBottom: '16px',
                }}
              >
                <div
                  style={{
                    width: '100%',
                    height: '4px',
                    borderRadius: '2px',
                    background: 'rgba(255, 255, 255, 0.15)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${audioDuration > 0 ? (audioCurrentTime / audioDuration) * 100 : 0}%`,
                      background: 'linear-gradient(90deg, #F59E0B, #FDE68A)',
                      transition: 'width 0.2s linear',
                    }}
                  />
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginTop: '6px',
                    fontSize: '11px',
                    color: '#94A3B8',
                    fontFamily: "'Space Grotesk', monospace",
                  }}
                >
                  <span>{formatTime(audioCurrentTime)}</span>
                  <span>{formatTime(audioDuration || 31)}</span>
                </div>
              </div>

              {/* Autoplay fallback prompt if blocked */}
              {audioBlocked && (
                <button
                  onClick={togglePrayerAudio}
                  style={{
                    padding: '8px 18px',
                    borderRadius: '8px',
                    background: 'rgba(245, 158, 11, 0.2)',
                    border: '1px solid rgba(245, 158, 11, 0.5)',
                    color: '#FDE68A',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    marginTop: '8px',
                  }}
                >
                  Tap here to listen to the prayer
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* SCENE 4: THE RESTLESS MIND — CINEMATIC VIDEO REVEAL */}
      {/* =================================================================== */}
      {stage === 'RESTLESS_MIND_VIDEO' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#02040A',
            zIndex: 10,
            overflow: 'hidden',
          }}
        >
          {/* Full-screen Video Player */}
          <video
            ref={videoRef}
            src={phase18Config.assets.restlessMindVideo}
            playsInline
            muted={isVideoMuted}
            onTimeUpdate={handleVideoTimeUpdate}
            onEnded={handleVideoEnded}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: 'brightness(0.9) contrast(1.05)',
            }}
          />

          {/* Cinematic Vignette */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(to bottom, rgba(2, 4, 10, 0.75) 0%, transparent 30%, transparent 70%, rgba(2, 4, 10, 0.85) 100%)',
              pointerEvents: 'none',
            }}
          />

          {/* Dynamic Typography Overlays */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: 'max(90px, 14vh) 24px max(40px, env(safe-area-inset-bottom, 40px)) 24px',
              boxSizing: 'border-box',
              pointerEvents: 'none',
              zIndex: 20,
              textAlign: 'center',
            }}
          >
            {/* Top Statement: The Mind... */}
            <div>
              <h1
                style={{
                  fontFamily: "'Cinzel', serif",
                  fontSize: 'clamp(32px, 8vw, 64px)',
                  fontWeight: 900,
                  color: '#F8FAFC',
                  letterSpacing: '0.08em',
                  margin: 0,
                  textShadow: '0 0 30px rgba(0, 0, 0, 0.95), 0 2px 10px rgba(99, 102, 241, 0.5)',
                  opacity: videoCurrentTime >= 0.5 ? 1 : 0,
                  transition: 'opacity 0.8s ease',
                }}
              >
                {phase18Config.restlessMind.statements.headline}
              </h1>
              <p
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: 'clamp(13px, 3.2vw, 18px)',
                  fontWeight: 600,
                  letterSpacing: '0.14em',
                  color: '#CBD5E1',
                  margin: '12px 0 0 0',
                  textShadow: '0 2px 12px rgba(0, 0, 0, 0.9)',
                  opacity: videoCurrentTime >= 2.5 ? 1 : 0,
                  transition: 'opacity 0.8s ease',
                }}
              >
                {phase18Config.restlessMind.statements.description}
              </p>
            </div>

            {/* Bottom Statement: The Inner Battle */}
            <div
              style={{
                maxWidth: '680px',
                margin: '0 auto',
                opacity: videoCurrentTime >= 5.5 ? 1 : 0,
                transition: 'opacity 0.8s ease',
              }}
            >
              <p
                style={{
                  fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                  fontSize: 'clamp(20px, 4.5vw, 32px)',
                  fontWeight: 700,
                  lineHeight: 1.35,
                  color: '#FFFBEB',
                  margin: '0 0 8px 0',
                  textShadow: '0 0 35px rgba(0, 0, 0, 0.95), 0 2px 15px rgba(251, 191, 36, 0.35)',
                }}
              >
                {phase18Config.restlessMind.statements.reflectionPart1}
              </p>
              <h2
                style={{
                  fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                  fontSize: 'clamp(24px, 5.5vw, 38px)',
                  fontWeight: 800,
                  color: '#FDE68A',
                  margin: 0,
                  textShadow: '0 0 40px rgba(245, 158, 11, 0.6), 0 2px 20px rgba(0, 0, 0, 0.95)',
                }}
              >
                {phase18Config.restlessMind.statements.reflectionPart2}
              </h2>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SCENE 5: THE WISDOM — KRISHNA'S TEACHINGS (BHAGAVAD GITA 6.35) */}
      {/* =================================================================== */}
      {stage === 'KRISHNA_WISDOM' && (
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
          }}
        >
          <div
            style={{
              maxWidth: '780px',
              width: '100%',
              textAlign: 'center',
            }}
          >
            {/* Header Badge */}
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
                marginBottom: '28px',
                fontFamily: "'Space Grotesk', monospace",
              }}
            >
              <BookOpen size={13} color="#F59E0B" />
              <span>THE TEACHING ON THE MIND</span>
            </div>

            {/* Wisdom Statements */}
            <div style={{ marginBottom: '36px' }}>
              {phase18Config.wisdom.statements.map((stmt, idx) => (
                <p
                  key={idx}
                  style={{
                    fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                    fontSize: 'clamp(20px, 4.2vw, 30px)',
                    fontWeight: 600,
                    lineHeight: 1.45,
                    color: idx === 2 ? '#FFFBEB' : '#CBD5E1',
                    margin: '0 0 20px 0',
                    textShadow: idx === 2 ? '0 0 30px rgba(251, 191, 36, 0.3)' : 'none',
                  }}
                >
                  {stmt}
                </p>
              ))}
            </div>

            {/* Sacred Gita Citation Card */}
            <div
              style={{
                borderRadius: '16px',
                background: 'rgba(15, 23, 42, 0.75)',
                border: '1px solid rgba(251, 191, 36, 0.3)',
                padding: 'clamp(24px, 5vw, 36px)',
                boxShadow: '0 15px 40px rgba(0, 0, 0, 0.7), inset 0 0 25px rgba(251, 191, 36, 0.08)',
                backdropFilter: 'blur(12px)',
                marginBottom: '36px',
                textAlign: 'left',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '16px',
                  borderBottom: '1px solid rgba(251, 191, 36, 0.2)',
                  paddingBottom: '12px',
                }}
              >
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 800,
                    letterSpacing: '0.14em',
                    color: '#F59E0B',
                    textTransform: 'uppercase',
                    fontFamily: "'Space Grotesk', monospace",
                  }}
                >
                  {phase18Config.wisdom.gitaVerse.citation}
                </span>
                <Sparkles size={14} color="#F59E0B" />
              </div>

              {/* Sanskrit Shloka */}
              <p
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  fontSize: 'clamp(18px, 3.8vw, 24px)',
                  fontStyle: 'italic',
                  lineHeight: 1.6,
                  color: '#FEF3C7',
                  margin: '0 0 16px 0',
                  whiteSpace: 'pre-line',
                }}
              >
                {phase18Config.wisdom.gitaVerse.sanskrit}
              </p>

              {/* Translation */}
              <p
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: 'clamp(13px, 2.8vw, 15px)',
                  lineHeight: 1.65,
                  color: '#E2E8F0',
                  margin: 0,
                }}
              >
                {phase18Config.wisdom.gitaVerse.translation}
              </p>
            </div>

            {/* Concluding Reflections */}
            <div style={{ marginBottom: '36px' }}>
              {phase18Config.wisdom.concludingLines.map((line, idx) => (
                <p
                  key={idx}
                  style={{
                    fontSize: '14px',
                    color: '#94A3B8',
                    lineHeight: 1.7,
                    margin: '0 0 8px 0',
                  }}
                >
                  {line}
                </p>
              ))}
            </div>

            {/* Action to Final Pause */}
            <button
              onClick={() => setStage('FINAL_PAUSE')}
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
              <span>ENTER THE SACRED CALM</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SCENE 6: THE FINAL PAUSE — TRANSITION TO PHASE 19 */}
      {/* =================================================================== */}
      {stage === 'FINAL_PAUSE' && (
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
              maxWidth: '680px',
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
                marginBottom: '28px',
                boxShadow: '0 4px 20px rgba(251, 191, 36, 0.25)',
                fontFamily: "'Space Grotesk', monospace",
              }}
            >
              <Sparkles size={12} color="#F59E0B" />
              <span>{phase18Config.finalPause.eyebrow}</span>
            </div>

            {/* Title */}
            <h1
              style={{
                fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                fontSize: 'clamp(28px, 6vw, 48px)',
                fontWeight: 700,
                lineHeight: 1.25,
                color: '#FFFBEB',
                margin: '0 0 20px 0',
                textShadow: '0 0 35px rgba(251, 191, 36, 0.35)',
              }}
            >
              {phase18Config.finalPause.title}
            </h1>

            {/* Description */}
            <p
              style={{
                fontSize: 'clamp(14px, 3.2vw, 17px)',
                lineHeight: 1.75,
                color: '#CBD5E1',
                margin: '0 0 40px 0',
                maxWidth: '560px',
              }}
            >
              {phase18Config.finalPause.description}
            </p>

            {/* Primary Action Button to Phase 19 */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '14px',
                justifyContent: 'center',
              }}
            >
              <button
                onClick={handleProceedToQuestions}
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
                <span>{phase18Config.finalPause.actionPrompt}</span>
                <ArrowRight size={16} />
              </button>

              <button
                onClick={() => setStage('OPENING_TEXT')}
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
                <span>REPLAY EXPERIENCE</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
