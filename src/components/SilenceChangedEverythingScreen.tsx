import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut,
  Grid,
  Volume2,
  VolumeX,
  Calendar,
  Compass,
} from 'lucide-react';
import { SilenceAtmosphere } from './SilenceAtmosphere';
import { SILENCE_FRAGMENTS, type SilenceFragment } from '../data/silenceData';
import { soundManager } from '../utils/soundManager';

interface SilenceChangedEverythingScreenProps {
  onProceedToPhase12: () => void;
  onBackToPhase10: () => void;
  onBackToLotus: () => void;
}

type ScreenMode =
  | 'OPENING_INTRO' // Sequential 7 lines -> Title Card -> Button
  | 'FRAGMENTS_VIEW' // 11 emotional fragments
  | 'CLOSING_OUTRO'; // Sequential 8 lines -> Closing Card -> Next Chapter

export const SilenceChangedEverythingScreen: React.FC<
  SilenceChangedEverythingScreenProps
> = ({ onProceedToPhase12, onBackToPhase10, onBackToLotus }) => {
  const [mode, setMode] = useState<ScreenMode>('OPENING_INTRO');

  // Opening Intro Sequence state (Lines 1 to 7, then Title Card)
  const [introStep, setIntroStep] = useState<number>(1);
  const [isIntroTitleReady, setIsIntroTitleReady] = useState<boolean>(false);
  const [introFading, setIntroFading] = useState<boolean>(false);

  // Active Fragment Index (0 to SILENCE_FRAGMENTS.length - 1)
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [fragmentFading, setFragmentFading] = useState<boolean>(false);

  // Closing Outro Sequence state (Lines 1 to 8, then Final Card)
  const [outroStep, setOutroStep] = useState<number>(1);
  const [isOutroFinalReady, setIsOutroFinalReady] = useState<boolean>(false);
  const [outroFading, setOutroFading] = useState<boolean>(false);

  // Full-screen viewer modal state
  const [isViewerOpen, setIsViewerOpen] = useState<boolean>(false);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Grid / Archive Catalog drawer
  const [isGridOpen, setIsGridOpen] = useState<boolean>(false);

  // Navigation guard
  const [isNavigating, setIsNavigating] = useState<boolean>(false);

  // Audio playback state
  const [isMusicPlaying, setIsMusicPlaying] = useState<boolean>(() =>
    soundManager.isPhasePlaying('PHASE_11')
  );
  const [isMusicMuted, setIsMusicMuted] = useState<boolean>(() => {
    const audio = soundManager.getAudio('PHASE_11');
    return audio ? audio.muted : false;
  });

  const timersRef = useRef<number[]>([]);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const registerTimeout = useCallback((fn: () => void, ms: number) => {
    const t = window.setTimeout(fn, ms);
    timersRef.current.push(t);
    return t;
  }, []);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  // Phase 11 Audio Lifecycle: Connect persistent audio instance, attempt auto-play, loop continuously
  useEffect(() => {
    const audio = soundManager.getAudio('PHASE_11');

    const handlePlay = () => {
      setIsMusicPlaying(true);
    };

    const handlePause = () => {
      setIsMusicPlaying(false);
    };

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);

    // Initial play check or attempt
    if (audio.paused) {
      soundManager
        .playPhaseAudio('PHASE_11', false)
        .then(() => {
          setIsMusicPlaying(!audio.paused);
        })
        .catch(() => {
          setIsMusicPlaying(false);
        });
    }

    return () => {
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      clearAllTimers();
    };
  }, [clearAllTimers]);

  const toggleAudioMute = () => {
    const audio = soundManager.getAudio('PHASE_11');
    if (audio.paused) {
      soundManager.playPhaseAudio('PHASE_11', false);
      setIsMusicMuted(false);
    } else {
      if (isMusicMuted) {
        audio.muted = false;
        setIsMusicMuted(false);
      } else {
        audio.muted = true;
        setIsMusicMuted(true);
      }
    }
  };

  // Total available fragments
  const totalFragments = SILENCE_FRAGMENTS.length;
  const currentFragment: SilenceFragment = SILENCE_FRAGMENTS[currentIndex] || SILENCE_FRAGMENTS[0];

  // ==========================================
  // OPENING INTRO TIMER PROGRESSION
  // ==========================================
  useEffect(() => {
    if (mode !== 'OPENING_INTRO') return;

    // Line 1: 0ms -> Line 2: 2400ms -> Line 3: 5000ms -> Line 4: 7600ms -> Line 5: 10200ms -> Line 6: 12800ms -> Line 7: 15400ms -> Title Card: 18200ms
    const schedule = [
      { step: 1, delay: 0 },
      { step: 2, delay: 2400 },
      { step: 3, delay: 5000 },
      { step: 4, delay: 7600 },
      { step: 5, delay: 10200 },
      { step: 6, delay: 12800 },
      { step: 7, delay: 15400 },
    ];

    schedule.forEach(({ step, delay }) => {
      registerTimeout(() => {
        setIntroFading(true);
        registerTimeout(() => {
          setIntroStep(step);
          setIntroFading(false);
        }, 300);
      }, delay);
    });

    registerTimeout(() => {
      setIntroFading(true);
      registerTimeout(() => {
        setIsIntroTitleReady(true);
        setIntroFading(false);
      }, 400);
    }, 18400);

    return () => clearAllTimers();
  }, [mode, registerTimeout, clearAllTimers]);

  const ensureAudioPlaying = () => {
    if (!soundManager.isPhasePlaying('PHASE_11')) {
      soundManager.playPhaseAudio('PHASE_11', false).catch(() => {});
    }
  };

  // Fast-forward opening intro
  const handleSkipIntro = () => {
    ensureAudioPlaying();
    clearAllTimers();
    setIntroFading(true);
    setTimeout(() => {
      setIsIntroTitleReady(true);
      setIntroStep(7);
      setIntroFading(false);
    }, 250);
  };

  // Start fragments view from title card
  const handleEnterFragments = () => {
    ensureAudioPlaying();
    setIntroFading(true);
    setTimeout(() => {
      setMode('FRAGMENTS_VIEW');
      setCurrentIndex(0);
      setIntroFading(false);
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'instant' });
    }, 350);
  };

  // ==========================================
  // CLOSING OUTRO TIMER PROGRESSION
  // ==========================================
  useEffect(() => {
    if (mode !== 'CLOSING_OUTRO') return;

    // 8 closing sentences scheduled smoothly
    const schedule = [
      { step: 1, delay: 0 },
      { step: 2, delay: 2600 },
      { step: 3, delay: 5400 },
      { step: 4, delay: 8200 },
      { step: 5, delay: 11000 },
      { step: 6, delay: 13800 },
      { step: 7, delay: 16800 },
      { step: 8, delay: 19800 },
    ];

    schedule.forEach(({ step, delay }) => {
      registerTimeout(() => {
        setOutroFading(true);
        registerTimeout(() => {
          setOutroStep(step);
          setOutroFading(false);
        }, 320);
      }, delay);
    });

    registerTimeout(() => {
      setOutroFading(true);
      registerTimeout(() => {
        setIsOutroFinalReady(true);
        setOutroFading(false);
      }, 450);
    }, 23200);

    return () => clearAllTimers();
  }, [mode, registerTimeout, clearAllTimers]);

  // Fast-forward closing outro
  const handleSkipOutro = () => {
    ensureAudioPlaying();
    clearAllTimers();
    setOutroFading(true);
    setTimeout(() => {
      setIsOutroFinalReady(true);
      setOutroStep(8);
      setOutroFading(false);
    }, 250);
  };

  // ==========================================
  // FRAGMENT NAVIGATION
  // ==========================================
  const handleNextFragment = useCallback(() => {
    ensureAudioPlaying();
    if (currentIndex < totalFragments - 1) {
      setFragmentFading(true);
      setTimeout(() => {
        setCurrentIndex((prev) => prev + 1);
        setFragmentFading(false);
        scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      }, 260);
    } else {
      // Reached the end of fragments -> go to outro
      setFragmentFading(true);
      setTimeout(() => {
        setMode('CLOSING_OUTRO');
        setOutroStep(1);
        setIsOutroFinalReady(false);
        setFragmentFading(false);
        scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'instant' });
      }, 350);
    }
  }, [currentIndex, totalFragments]);

  const handlePrevFragment = useCallback(() => {
    ensureAudioPlaying();
    if (currentIndex > 0) {
      setFragmentFading(true);
      setTimeout(() => {
        setCurrentIndex((prev) => prev - 1);
        setFragmentFading(false);
        scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      }, 260);
    }
  }, [currentIndex]);

  const handleJumpToFragment = (index: number) => {
    ensureAudioPlaying();
    if (index >= 0 && index < totalFragments) {
      setFragmentFading(true);
      setIsGridOpen(false);
      setTimeout(() => {
        setCurrentIndex(index);
        setMode('FRAGMENTS_VIEW');
        setFragmentFading(false);
        scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      }, 260);
    }
  };

  const handleRevisitArchive = () => {
    setOutroFading(true);
    setTimeout(() => {
      setCurrentIndex(0);
      setMode('FRAGMENTS_VIEW');
      setOutroFading(false);
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }, 300);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isViewerOpen) {
        if (e.key === 'Escape') setIsViewerOpen(false);
        return;
      }
      if (mode === 'FRAGMENTS_VIEW') {
        if (e.key === 'ArrowRight') handleNextFragment();
        if (e.key === 'ArrowLeft') handlePrevFragment();
        if (e.key === 'f' || e.key === 'F') setIsViewerOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mode, isViewerOpen, handleNextFragment, handlePrevFragment]);

  // Full-screen viewer zoom controls
  const handleZoomIn = () => setZoomLevel((z) => Math.min(3, +(z + 0.5).toFixed(1)));
  const handleZoomOut = () => {
    setZoomLevel((z) => {
      const next = Math.max(1, +(z - 0.5).toFixed(1));
      if (next === 1) setPanOffset({ x: 0, y: 0 });
      return next;
    });
  };
  const handleResetZoom = () => {
    setZoomLevel(1);
    setPanOffset({ x: 0, y: 0 });
  };

  // Pan dragging
  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoomLevel <= 1) return;
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX - panOffset.x, y: e.clientY - panOffset.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || zoomLevel <= 1) return;
    setPanOffset({
      x: e.clientX - dragStartRef.current.x,
      y: e.clientY - dragStartRef.current.y,
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  // Touch pan
  const handleTouchStart = (e: React.TouchEvent) => {
    if (zoomLevel <= 1 || e.touches.length !== 1) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.touches[0].clientX - panOffset.x,
      y: e.touches[0].clientY - panOffset.y,
    };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || zoomLevel <= 1 || e.touches.length !== 1) return;
    setPanOffset({
      x: e.touches[0].clientX - dragStartRef.current.x,
      y: e.touches[0].clientY - dragStartRef.current.y,
    });
  };

  const handleTouchEnd = () => setIsDragging(false);

  return (
    <div
      ref={scrollContainerRef}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: '100%',
        backgroundColor: '#040508',
        color: '#E2E8F0',
        fontFamily: "'Space Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: 'max(16px, env(safe-area-inset-top, 16px)) 16px max(48px, env(safe-area-inset-bottom, 48px)) 16px',
        boxSizing: 'border-box',
        overflowX: 'hidden',
        overflowY: isViewerOpen ? 'hidden' : 'auto',
        WebkitOverflowScrolling: 'touch',
        touchAction: 'pan-y',
        overscrollBehaviorY: 'contain',
      }}
    >
      <SilenceAtmosphere />

      {/* ========================================================= */}
      {/* PERSISTENT HEADER BAR */}
      {/* ========================================================= */}
      <header
        style={{
          width: '100%',
          maxWidth: '920px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 0 16px 0',
          position: 'relative',
          zIndex: 40,
          borderBottom: '1px solid rgba(148, 163, 184, 0.1)',
          marginBottom: '20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={() => {
              if (isNavigating) return;
              setIsNavigating(true);
              soundManager.pausePhaseAudio('PHASE_11', true);
              onBackToPhase10();
            }}
            style={{
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(148, 163, 184, 0.2)',
              color: '#94A3B8',
              borderRadius: '8px',
              padding: '8px 12px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s ease',
            }}
            title="Return to Phase 10 (Memories Archive)"
          >
            <ArrowLeft size={14} />
            <span>PHASE 10</span>
          </button>

          <button
            onClick={() => {
              if (isNavigating) return;
              setIsNavigating(true);
              soundManager.pausePhaseAudio('PHASE_11', true);
              soundManager.stopAllPhaseAudio();
              onBackToLotus();
            }}
            style={{
              background: 'transparent',
              border: '1px solid rgba(148, 163, 184, 0.15)',
              color: '#64748B',
              borderRadius: '8px',
              padding: '8px 10px',
              fontSize: '11px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
            title="Return to Home Screen"
          >
            <RotateCcw size={12} />
            <span className="hidden sm:inline">HOME</span>
          </button>
        </div>

        {/* Phase Soundtrack & Mute Toggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={toggleAudioMute}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '5px 12px',
              borderRadius: '999px',
              background: isMusicMuted
                ? 'rgba(239, 68, 68, 0.12)'
                : isMusicPlaying
                ? 'rgba(56, 189, 248, 0.12)'
                : 'rgba(15, 23, 42, 0.6)',
              border: isMusicMuted
                ? '1px solid rgba(239, 68, 68, 0.35)'
                : isMusicPlaying
                ? '1px solid rgba(56, 189, 248, 0.35)'
                : '1px solid rgba(148, 163, 184, 0.2)',
              fontSize: '11px',
              color: isMusicMuted ? '#FCA5A5' : isMusicPlaying ? '#38BDF8' : '#94A3B8',
              fontWeight: 600,
              letterSpacing: '0.04em',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
            title={isMusicMuted ? 'Unmute Background Music' : 'Mute Background Music'}
          >
            {isMusicMuted ? (
              <VolumeX size={12} color="#FCA5A5" />
            ) : isMusicPlaying ? (
              <Volume2 size={12} color="#38BDF8" />
            ) : (
              <VolumeX size={12} color="#94A3B8" />
            )}
            <span style={{ fontSize: '10px', textTransform: 'uppercase' }}>
              {isMusicMuted ? 'MUTED' : isMusicPlaying ? 'SARFIRI • BGM ♫' : 'TAP TO PLAY'}
            </span>
          </button>

          {mode === 'FRAGMENTS_VIEW' && (
            <button
              onClick={() => setIsGridOpen(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 12px',
                borderRadius: '8px',
                background: 'rgba(30, 41, 59, 0.5)',
                border: '1px solid rgba(148, 163, 184, 0.25)',
                color: '#CBD5E1',
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.06em',
                cursor: 'pointer',
              }}
              title="Open Fragment Catalog"
            >
              <Grid size={13} color="#94A3B8" />
              <span>CATALOG</span>
            </button>
          )}
        </div>
      </header>

      {/* ========================================================= */}
      {/* MODE 1: OPENING INTRO SEQUENCE */}
      {/* ========================================================= */}
      {mode === 'OPENING_INTRO' && (
        <main
          style={{
            maxWidth: '680px',
            width: '100%',
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center',
            position: 'relative',
            zIndex: 10,
            padding: '20px 0',
            opacity: introFading ? 0 : 1,
            transition: 'opacity 0.35s ease',
          }}
        >
          {!isIntroTitleReady ? (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '260px',
                padding: '0 16px',
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '4px 12px',
                  borderRadius: '999px',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(148, 163, 184, 0.18)',
                  color: '#94A3B8',
                  fontSize: '11px',
                  fontWeight: 600,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  marginBottom: '28px',
                  fontFamily: "'Space Grotesk', monospace",
                }}
              >
                <Calendar size={11} color="#94A3B8" />
                <span>PART {introStep} OF 7</span>
              </div>

              <p
                key={introStep}
                style={{
                  fontFamily: "'Sora', sans-serif",
                  fontSize: 'clamp(18px, 4.6vw, 25px)',
                  fontWeight: 600,
                  lineHeight: 1.5,
                  letterSpacing: '0.02em',
                  color: '#F1F5F9',
                  maxWidth: '620px',
                  margin: 0,
                  animation: 'fadeInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                {introStep === 1 && '“BEFORE THIS, THERE WERE SO MANY REASONS TO SMILE.”'}
                {introStep === 2 && '“THE CONVERSATIONS. THE LAUGHTER. THE LITTLE MOMENTS THAT FELT NATURAL.”'}
                {introStep === 3 && '“FROM 17 SEPTEMBER TO 18 OCTOBER 2026, EVERYTHING SEEMED FINE.”'}
                {introStep === 4 && '“AND THEN... SOMETHING CHANGED.”'}
                {introStep === 5 && '“NOT EVERY CHANGE ANNOUNCES ITSELF BEFORE IT HURTS.”'}
                {introStep === 6 && '“SOMETIMES, YOU ONLY UNDERSTAND THE WEIGHT OF A MOMENT AFTER IT HAS PASSED.”'}
                {introStep === 7 && '“THIS IS THE CHAPTER I NEVER EXPECTED TO OPEN.”'}
              </p>

              <button
                onClick={handleSkipIntro}
                style={{
                  marginTop: '42px',
                  background: 'transparent',
                  border: 'none',
                  color: '#64748B',
                  fontSize: '12px',
                  letterSpacing: '0.08em',
                  cursor: 'pointer',
                  textTransform: 'uppercase',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  transition: 'color 0.2s ease',
                  fontFamily: "'Space Grotesk', sans-serif",
                }}
              >
                SKIP INTRO →
              </button>
            </div>
          ) : (
            /* Title Card Reveal */
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                animation: 'fadeInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
                padding: '0 12px',
              }}
            >
              {/* Timeline pill */}
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '6px 16px',
                  borderRadius: '999px',
                  background: 'rgba(30, 41, 59, 0.5)',
                  border: '1px solid rgba(148, 163, 184, 0.25)',
                  color: '#CBD5E1',
                  fontSize: '11px',
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  marginBottom: '20px',
                  fontFamily: "'Space Grotesk', monospace",
                }}
              >
                <Calendar size={13} color="#94A3B8" />
                <span>17 SEPTEMBER 2026 — 18 OCTOBER 2026</span>
              </div>

              <h1
                style={{
                  fontFamily: "'Cinzel', serif",
                  fontSize: 'clamp(24px, 6.2vw, 42px)',
                  fontWeight: 800,
                  letterSpacing: '0.04em',
                  lineHeight: 1.2,
                  margin: '0 0 16px 0',
                  color: '#F8FAFC',
                }}
              >
                THE SILENCE THAT CHANGED EVERYTHING
              </h1>

              <p
                style={{
                  fontFamily: "'Sora', sans-serif",
                  fontSize: 'clamp(14px, 3.8vw, 17px)',
                  color: '#94A3B8',
                  lineHeight: 1.6,
                  maxWidth: '560px',
                  margin: '0 0 12px 0',
                  fontWeight: 500,
                }}
              >
                “Eleven fragments from a chapter I am still trying to understand.”
              </p>

              <p
                style={{
                  fontFamily: "'Sora', sans-serif",
                  fontSize: 'clamp(12px, 3.2vw, 14px)',
                  color: '#64748B',
                  lineHeight: 1.6,
                  maxWidth: '520px',
                  margin: '0 0 34px 0',
                  fontStyle: 'italic',
                }}
              >
                “Not a story about who was right or wrong. A story about what happened, what it felt like, and what I am learning.”
              </p>

              <button
                onClick={handleEnterFragments}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '16px 32px',
                  borderRadius: '12px',
                  background: 'rgba(30, 41, 59, 0.8)',
                  border: '1px solid rgba(148, 163, 184, 0.35)',
                  color: '#F8FAFC',
                  fontSize: '15px',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  cursor: 'pointer',
                  boxShadow: '0 8px 30px rgba(0, 0, 0, 0.6)',
                  transition: 'all 0.25s ease',
                  fontFamily: "'Space Grotesk', sans-serif",
                }}
              >
                <span>ENTER THIS CHAPTER →</span>
              </button>
            </div>
          )}
        </main>
      )}

      {/* ========================================================= */}
      {/* MODE 2: 11 FRAGMENTS VIEW */}
      {/* ========================================================= */}
      {mode === 'FRAGMENTS_VIEW' && (
        <main
          style={{
            maxWidth: '820px',
            width: '100%',
            position: 'relative',
            zIndex: 10,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: fragmentFading ? 0 : 1,
            transition: 'opacity 0.26s ease',
            paddingBottom: '30px',
          }}
        >
          {/* Top Fragment Progress Header */}
          <div
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px',
              padding: '0 4px',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '4px 12px',
                borderRadius: '999px',
                background: 'rgba(15, 23, 42, 0.6)',
                border: '1px solid rgba(148, 163, 184, 0.2)',
                color: '#94A3B8',
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.1em',
                fontFamily: "'Space Grotesk', monospace",
              }}
            >
              <Compass size={12} color="#94A3B8" />
              <span>
                FRAGMENT {String(currentIndex + 1).padStart(2, '0')} / {String(totalFragments).padStart(2, '0')}
              </span>
            </div>

            <span
              style={{
                fontSize: '11px',
                color: '#64748B',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                fontWeight: 600,
                fontFamily: "'Space Grotesk', monospace",
              }}
            >
              {currentFragment.tag}
            </span>
          </div>

          {/* Main Fragment Card */}
          <article
            style={{
              width: '100%',
              background: 'rgba(11, 15, 25, 0.75)',
              border: '1px solid rgba(148, 163, 184, 0.16)',
              borderRadius: '20px',
              overflow: 'hidden',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.7)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Step A & B: Chapter Title & Cinematic Intro */}
            <div
              style={{
                padding: '24px 24px 18px 24px',
                borderBottom: '1px solid rgba(148, 163, 184, 0.1)',
                background:
                  'linear-gradient(180deg, rgba(30, 41, 59, 0.2) 0%, rgba(15, 23, 42, 0) 100%)',
              }}
            >
              <h2
                style={{
                  fontFamily: "'Cinzel', serif",
                  fontSize: 'clamp(18px, 4.4vw, 26px)',
                  fontWeight: 800,
                  letterSpacing: '0.03em',
                  lineHeight: 1.25,
                  margin: '0 0 12px 0',
                  color: '#F1F5F9',
                }}
              >
                {currentFragment.title}
              </h2>

              <p
                style={{
                  fontFamily: "'Sora', sans-serif",
                  fontSize: 'clamp(13px, 3.4vw, 15px)',
                  color: '#CBD5E1',
                  lineHeight: 1.65,
                  margin: 0,
                  fontStyle: 'italic',
                }}
              >
                {currentFragment.intro}
              </p>
            </div>

            {/* Step C: Authentic Screenshot Frame */}
            <div
              style={{
                position: 'relative',
                width: '100%',
                background: '#020305',
                padding: '16px 12px',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                boxSizing: 'border-box',
                borderBottom: '1px solid rgba(148, 163, 184, 0.1)',
                minHeight: '260px',
              }}
            >
              <div
                style={{
                  position: 'relative',
                  maxWidth: '520px',
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  cursor: 'pointer',
                }}
                onClick={() => {
                  setZoomLevel(1);
                  setPanOffset({ x: 0, y: 0 });
                  setIsViewerOpen(true);
                }}
                title="Tap or click to view full screen"
              >
                <img
                  src={currentFragment.imageSrc}
                  alt={`${currentFragment.title} - Authentic Screenshot`}
                  style={{
                    maxWidth: '100%',
                    maxHeight: 'min(65vh, 600px)',
                    width: 'auto',
                    height: 'auto',
                    objectFit: 'contain',
                    borderRadius: '10px',
                    border: '1px solid rgba(148, 163, 184, 0.2)',
                    boxShadow: '0 12px 36px rgba(0, 0, 0, 0.8)',
                    display: 'block',
                  }}
                  onError={(e) => {
                    // Fallback to base images directory if needed
                    const target = e.currentTarget;
                    if (!target.src.includes('/images/SAD')) {
                      target.src = `/images/SAD${currentFragment.id}.jpg`;
                    }
                  }}
                />

                {/* Hover/Tap hint pill */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: '12px',
                    right: '12px',
                    padding: '6px 12px',
                    borderRadius: '8px',
                    background: 'rgba(15, 23, 42, 0.85)',
                    border: '1px solid rgba(148, 163, 184, 0.3)',
                    color: '#E2E8F0',
                    fontSize: '11px',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    backdropFilter: 'blur(8px)',
                    WebkitBackdropFilter: 'blur(8px)',
                    pointerEvents: 'none',
                    fontFamily: "'Space Grotesk', sans-serif",
                  }}
                >
                  <Maximize2 size={12} />
                  <span>VIEW FULL SCREEN</span>
                </div>
              </div>
            </div>

            {/* Step D: The Statement of Context (User's authentic statement only) */}
            <div style={{ padding: '20px 24px 22px 24px' }}>
              <div
                style={{
                  background: 'rgba(30, 41, 59, 0.35)',
                  borderLeft: '3px solid rgba(148, 163, 184, 0.5)',
                  padding: '14px 18px',
                  borderRadius: '0 10px 10px 0',
                }}
              >
                <span
                  style={{
                    display: 'block',
                    fontSize: '10px',
                    fontWeight: 700,
                    color: '#94A3B8',
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    marginBottom: '6px',
                    fontFamily: "'Space Grotesk', monospace",
                  }}
                >
                  Statement of Context
                </span>
                <p
                  style={{
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontSize: 'clamp(14px, 3.8vw, 16px)',
                    color: '#F1F5F9',
                    fontStyle: 'italic',
                    fontWeight: 500,
                    margin: 0,
                    lineHeight: 1.55,
                  }}
                >
                  “{currentFragment.statement}”
                </p>
              </div>
            </div>

            {/* Step E: Bottom Navigation Controls */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 20px',
                background: 'rgba(15, 23, 42, 0.5)',
                borderTop: '1px solid rgba(148, 163, 184, 0.1)',
                gap: '10px',
                flexWrap: 'wrap',
              }}
            >
              <button
                onClick={handlePrevFragment}
                disabled={currentIndex === 0}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 16px',
                  borderRadius: '10px',
                  background:
                    currentIndex === 0
                      ? 'rgba(255, 255, 255, 0.02)'
                      : 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid rgba(148, 163, 184, 0.18)',
                  color: currentIndex === 0 ? '#475569' : '#CBD5E1',
                  fontSize: '12px',
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  cursor: currentIndex === 0 ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s ease',
                  fontFamily: "'Space Grotesk', sans-serif",
                }}
              >
                <ArrowLeft size={14} />
                <span>PREVIOUS FRAGMENT</span>
              </button>

              <div
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#94A3B8',
                  letterSpacing: '0.06em',
                  fontFamily: "'Space Grotesk', monospace",
                }}
              >
                {currentIndex + 1} of {totalFragments}
              </div>

              <button
                onClick={handleNextFragment}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 18px',
                  borderRadius: '10px',
                  background: 'rgba(30, 41, 59, 0.8)',
                  border: '1px solid rgba(148, 163, 184, 0.35)',
                  color: '#F8FAFC',
                  fontSize: '12px',
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 4px 14px rgba(0, 0, 0, 0.4)',
                  fontFamily: "'Space Grotesk', sans-serif",
                }}
              >
                <span>
                  {currentIndex === totalFragments - 1
                    ? 'COMPLETE THIS CHAPTER →'
                    : 'NEXT FRAGMENT →'}
                </span>
                <ArrowRight size={14} />
              </button>
            </div>
          </article>
        </main>
      )}

      {/* ========================================================= */}
      {/* MODE 3: CLOSING OUTRO SEQUENCE */}
      {/* ========================================================= */}
      {mode === 'CLOSING_OUTRO' && (
        <main
          style={{
            maxWidth: '680px',
            width: '100%',
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center',
            position: 'relative',
            zIndex: 10,
            padding: '20px 0',
            opacity: outroFading ? 0 : 1,
            transition: 'opacity 0.35s ease',
          }}
        >
          {!isOutroFinalReady ? (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '260px',
                padding: '0 16px',
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '4px 12px',
                  borderRadius: '999px',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(148, 163, 184, 0.18)',
                  color: '#94A3B8',
                  fontSize: '11px',
                  fontWeight: 600,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  marginBottom: '28px',
                  fontFamily: "'Space Grotesk', monospace",
                }}
              >
                <span>CLOSING REFLECTION {outroStep} OF 8</span>
              </div>

              <p
                key={outroStep}
                style={{
                  fontFamily: "'Sora', sans-serif",
                  fontSize: 'clamp(17px, 4.4vw, 24px)',
                  fontWeight: 600,
                  lineHeight: 1.55,
                  letterSpacing: '0.02em',
                  color: '#F1F5F9',
                  maxWidth: '620px',
                  margin: 0,
                  animation: 'fadeInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                {outroStep === 1 && '“AND THAT WAS THE CHAPTER I NEVER EXPECTED TO RELIVE.”'}
                {outroStep === 2 && '“I KNOW WHAT IT FEELS LIKE TO CARE SO MUCH THAT YOU FORGET HOW YOUR ACTIONS MAY BE RECEIVED.”'}
                {outroStep === 3 && '“BUT I AM LEARNING THAT A SINCERE HEART AND A RESPECTFUL DISTANCE CAN EXIST TOGETHER.”'}
                {outroStep === 4 && '“CARING DOESN\'T MAKE SOMEONE WEAK.”'}
                {outroStep === 5 && '“AND NEEDING SPACE DOESN\'T AUTOMATICALLY MAKE SOMEONE WRONG.”'}
                {outroStep === 6 && '“MAYBE THE HARDEST PART IS LEARNING TO UNDERSTAND BOTH SIDES WITHOUT DENYING WHAT YOU FEEL.”'}
                {outroStep === 7 && '“I CAN ACKNOWLEDGE THE HURT WITHOUT TURNING IT INTO BLAME.”'}
                {outroStep === 8 && '“AND I CAN VALUE WHAT WAS REAL WITHOUT DEMANDING THAT EVERYTHING RETURN TO HOW IT WAS.”'}
              </p>

              <button
                onClick={handleSkipOutro}
                style={{
                  marginTop: '42px',
                  background: 'transparent',
                  border: 'none',
                  color: '#64748B',
                  fontSize: '12px',
                  letterSpacing: '0.08em',
                  cursor: 'pointer',
                  textTransform: 'uppercase',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  transition: 'color 0.2s ease',
                  fontFamily: "'Space Grotesk', sans-serif",
                }}
              >
                SKIP TO SUMMARY →
              </button>
            </div>
          ) : (
            /* Final Title Card & Navigation */
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                animation: 'fadeInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
                padding: '0 12px',
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '6px 16px',
                  borderRadius: '999px',
                  background: 'rgba(30, 41, 59, 0.5)',
                  border: '1px solid rgba(148, 163, 184, 0.25)',
                  color: '#CBD5E1',
                  fontSize: '11px',
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  marginBottom: '20px',
                  fontFamily: "'Space Grotesk', monospace",
                }}
              >
                <span>CHAPTER 11 CONCLUSION</span>
              </div>

              <h1
                style={{
                  fontFamily: "'Cinzel', serif",
                  fontSize: 'clamp(26px, 6.5vw, 44px)',
                  fontWeight: 800,
                  letterSpacing: '0.04em',
                  lineHeight: 1.2,
                  margin: '0 0 16px 0',
                  color: '#F8FAFC',
                }}
              >
                SOME CHAPTERS CHANGE US.
              </h1>

              <p
                style={{
                  fontFamily: "'Sora', sans-serif",
                  fontSize: 'clamp(14px, 3.8vw, 17px)',
                  color: '#94A3B8',
                  lineHeight: 1.6,
                  maxWidth: '560px',
                  margin: '0 0 12px 0',
                  fontWeight: 500,
                }}
              >
                “And sometimes, understanding begins when we stop trying to force an answer.”
              </p>

              <p
                style={{
                  fontFamily: "'Sora', sans-serif",
                  fontSize: 'clamp(13px, 3.4vw, 15px)',
                  color: '#64748B',
                  lineHeight: 1.6,
                  maxWidth: '520px',
                  margin: '0 0 34px 0',
                  fontStyle: 'italic',
                }}
              >
                “I don't want this story to erase the good memories. I only want to understand the part I never saw coming.”
              </p>

              {/* Action Buttons */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  width: '100%',
                  maxWidth: '380px',
                }}
              >
                <button
                  onClick={() => {
                    soundManager.pausePhaseAudio('PHASE_11', true);
                    onProceedToPhase12();
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px',
                    width: '100%',
                    padding: '16px 24px',
                    borderRadius: '12px',
                    background: 'rgba(30, 41, 59, 0.85)',
                    border: '1px solid rgba(148, 163, 184, 0.35)',
                    color: '#F8FAFC',
                    fontSize: '14px',
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    cursor: 'pointer',
                    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5)',
                    transition: 'all 0.2s ease',
                    fontFamily: "'Space Grotesk', sans-serif",
                  }}
                >
                  <span>CONTINUE TO THE NEXT CHAPTER →</span>
                </button>

                <button
                  onClick={handleRevisitArchive}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    width: '100%',
                    padding: '14px 20px',
                    borderRadius: '12px',
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid rgba(148, 163, 184, 0.2)',
                    color: '#CBD5E1',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    fontFamily: "'Space Grotesk', sans-serif",
                  }}
                >
                  <RotateCcw size={14} />
                  <span>REVISIT THESE MEMORIES ↺</span>
                </button>
              </div>
            </div>
          )}
        </main>
      )}

      {/* ========================================================= */}
      {/* FULL-SCREEN ZOOM & PAN MODAL VIEWER */}
      {/* ========================================================= */}
      {isViewerOpen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(2, 3, 5, 0.96)',
            zIndex: 1000,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: 'max(16px, env(safe-area-inset-top, 16px)) 16px max(16px, env(safe-area-inset-bottom, 16px)) 16px',
            boxSizing: 'border-box',
            touchAction: zoomLevel > 1 ? 'none' : 'auto',
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsViewerOpen(false);
          }}
        >
          {/* Top Bar with Title and Close Button */}
          <div
            style={{
              width: '100%',
              maxWidth: '960px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              zIndex: 1010,
            }}
          >
            <div>
              <span
                style={{
                  fontSize: '11px',
                  color: '#94A3B8',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  display: 'block',
                  fontFamily: "'Space Grotesk', monospace",
                }}
              >
                FRAGMENT {currentIndex + 1} OF {totalFragments}
              </span>
              <h3
                style={{
                  fontFamily: "'Cinzel', serif",
                  fontSize: '14px',
                  fontWeight: 700,
                  color: '#F8FAFC',
                  margin: 0,
                  maxWidth: '300px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {currentFragment.title}
              </h3>
            </div>

            {/* Controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                onClick={handleZoomIn}
                style={{
                  background: 'rgba(30, 41, 59, 0.7)',
                  border: '1px solid rgba(148, 163, 184, 0.3)',
                  color: '#F1F5F9',
                  borderRadius: '8px',
                  padding: '8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                title="Zoom In"
              >
                <ZoomIn size={16} />
              </button>
              <button
                onClick={handleZoomOut}
                style={{
                  background: 'rgba(30, 41, 59, 0.7)',
                  border: '1px solid rgba(148, 163, 184, 0.3)',
                  color: '#F1F5F9',
                  borderRadius: '8px',
                  padding: '8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                title="Zoom Out"
              >
                <ZoomOut size={16} />
              </button>
              {zoomLevel > 1 && (
                <button
                  onClick={handleResetZoom}
                  style={{
                    background: 'rgba(30, 41, 59, 0.7)',
                    border: '1px solid rgba(148, 163, 184, 0.3)',
                    color: '#94A3B8',
                    borderRadius: '8px',
                    padding: '8px 10px',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                  title="Reset Zoom"
                >
                  RESET
                </button>
              )}
              <button
                onClick={() => setIsViewerOpen(false)}
                style={{
                  background: 'rgba(239, 68, 68, 0.2)',
                  border: '1px solid rgba(239, 68, 68, 0.4)',
                  color: '#FCA5A5',
                  borderRadius: '8px',
                  padding: '8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                title="Close Viewer (Esc)"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Image Stage */}
          <div
            style={{
              position: 'relative',
              flex: 1,
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              cursor: zoomLevel > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default',
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onDoubleClick={() => {
              if (zoomLevel === 1) {
                setZoomLevel(2);
              } else {
                handleResetZoom();
              }
            }}
          >
            <img
              src={currentFragment.imageSrc}
              alt={currentFragment.title}
              style={{
                maxWidth: '94vw',
                maxHeight: '80vh',
                objectFit: 'contain',
                transform: `scale(${zoomLevel}) translate(${panOffset.x / zoomLevel}px, ${panOffset.y / zoomLevel}px)`,
                transition: isDragging ? 'none' : 'transform 0.2s ease',
                userSelect: 'none',
                WebkitUserSelect: 'none',
                borderRadius: '8px',
                border: '1px solid rgba(148, 163, 184, 0.2)',
              }}
              draggable={false}
            />
          </div>

          {/* Footer Bar with Zoom indicator */}
          <div
            style={{
              padding: '6px 14px',
              borderRadius: '999px',
              background: 'rgba(30, 41, 59, 0.7)',
              border: '1px solid rgba(148, 163, 184, 0.2)',
              fontSize: '11px',
              color: '#94A3B8',
              letterSpacing: '0.06em',
              zIndex: 1010,
            }}
          >
            ZOOM: {zoomLevel.toFixed(1)}x • DOUBLE-TAP TO TOGGLE
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* ARCHIVE CATALOG GRID DRAWER */}
      {/* ========================================================= */}
      {isGridOpen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(2, 3, 5, 0.85)',
            zIndex: 900,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '20px',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsGridOpen(false);
          }}
        >
          <div
            style={{
              maxWidth: '680px',
              width: '100%',
              maxHeight: '82vh',
              background: '#0B0F19',
              border: '1px solid rgba(148, 163, 184, 0.2)',
              borderRadius: '20px',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.85)',
            }}
          >
            {/* Header */}
            <div
              style={{
                padding: '16px 20px',
                borderBottom: '1px solid rgba(148, 163, 184, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <span
                  style={{
                    fontSize: '11px',
                    color: '#94A3B8',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    display: 'block',
                    fontFamily: "'Space Grotesk', monospace",
                  }}
                >
                  CHAPTER 11 DIRECTORY
                </span>
                <h3
                  style={{
                    fontFamily: "'Cinzel', serif",
                    fontSize: '16px',
                    fontWeight: 700,
                    color: '#F8FAFC',
                    margin: 0,
                  }}
                >
                  ALL 11 FRAGMENTS
                </h3>
              </div>
              <button
                onClick={() => setIsGridOpen(false)}
                style={{
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(148, 163, 184, 0.2)',
                  color: '#CBD5E1',
                  borderRadius: '8px',
                  padding: '6px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* List/Grid of Fragments */}
            <div
              style={{
                flex: 1,
                overflowY: 'auto',
                padding: '16px',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                gap: '12px',
              }}
            >
              {SILENCE_FRAGMENTS.map((item, idx) => {
                const isActive = idx === currentIndex;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleJumpToFragment(idx)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '10px 12px',
                      borderRadius: '12px',
                      background: isActive
                        ? 'rgba(30, 41, 59, 0.6)'
                        : 'rgba(255, 255, 255, 0.02)',
                      border: isActive
                        ? '1px solid rgba(148, 163, 184, 0.45)'
                        : '1px solid rgba(148, 163, 184, 0.1)',
                      textAlign: 'left',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <div
                      style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '6px',
                        overflow: 'hidden',
                        background: '#040508',
                        flexShrink: 0,
                        border: '1px solid rgba(148, 163, 184, 0.15)',
                      }}
                    >
                      <img
                        src={item.imageSrc}
                        alt=""
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                        }}
                      />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <span
                        style={{
                          fontSize: '10px',
                          fontWeight: 700,
                          color: isActive ? '#38BDF8' : '#94A3B8',
                          letterSpacing: '0.08em',
                          display: 'block',
                          fontFamily: "'Space Grotesk', monospace",
                        }}
                      >
                        FRAGMENT {String(item.id).padStart(2, '0')}
                      </span>
                      <h4
                        style={{
                          fontFamily: "'Cinzel', serif",
                          fontSize: '12px',
                          fontWeight: 600,
                          color: '#F1F5F9',
                          margin: 0,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {item.title}
                      </h4>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
