import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowLeft,
  RotateCcw,
  Sparkles,
  Play,
  Pause,
  Volume2,
  VolumeX,
  FastForward,
  CheckCircle2,
  Music,
} from 'lucide-react';
import { GarbaAtmosphere } from './GarbaAtmosphere';
import { soundManager } from '../utils/soundManager';

interface GarbaChroniclesScreenProps {
  onProceedToPhase10: () => void;
  onBackToPhase8: () => void;
  onBackToLotus: () => void;
}

// Configurable Asset Paths
export const GARBA_SONG_SRC = '/audio/garba-bgm.mp3';
export const GARBA_IMAGE_1_SRC = '/images/garba-1.jpg';
export const GARBA_IMAGE_2_SRC = '/images/garba-2.jpg';
export const KRISHNA_VIDEO_SRC = '/videos/krishna-video.mp4';

export type GarbaScene =
  | 'TITLE_CARD'          // 0: "THE HIPPOPOTAMUS ARCHIVE" // "A NIGHT OF COLOURS. A FEW UNFORGETTABLE MEMORIES."
  | 'INTRO_LINE_1'        // 1: "Some memories don't need an introduction..."
  | 'INTRO_LINE_2'        // 2: "They just need the right moment to return."
  | 'INTRO_LINE_3'        // 3: "One festive night. Beautiful colours. A little Garba magic."
  | 'INTRO_LINE_4'        // 4: "And, of course... our very own HIPPOPOTAMUS."
  | 'INTRO_LINE_5'        // 5: "Let's reopen this little chapter, shall we?"
  | 'MEMORY_BADGE'        // 6: "MEMORY NO. 09 — GARBA NIGHTS"
  | 'PHOTO1_INTRO'        // 7: "FIRST, THE MAIN CHARACTER ARRIVES..." -> "THE GARBA EDITION OF HIPPOPOTAMUS."
  | 'PHOTO1_REVEAL'       // 8: Full-screen Image 1 for EXACTLY 5 seconds
  | 'PHOTO2_INTRO_1'      // 9: "BUT EVERY FESTIVE MEMORY HAS ITS OWN LITTLE STORY..."
  | 'PHOTO2_INTRO_2'      // 10: "AND SOME MEMORIES ARE BETTER WHEN SHARED."
  | 'PHOTO2_INTRO_3'      // 11: "INTRODUCING THE GARBA DUO."
  | 'PHOTO2_REVEAL'       // 12: Full-screen Image 2 for EXACTLY 5 seconds
  | 'KRISHNA_TWIST_1'     // 13: "AND NOW... WE ARRIVE AT THE MOST UNEXPECTED CHAPTER."
  | 'KRISHNA_TWIST_2'     // 14: "BECAUSE GARBA NIGHT WASN'T THE WHOLE STORY."
  | 'KRISHNA_TWIST_3'     // 15: "SOMEWHERE ALONG THE WAY..."
  | 'KRISHNA_TWIST_4'     // 16: "HIPPOPOTAMUS UNLOCKED AN ENTIRELY DIFFERENT CHARACTER."
  | 'KRISHNA_TWIST_5'     // 17: "PRESENTING: VRINDAVAN'S MOST UNEXPECTED GUEST." 🦚
  | 'KRISHNA_ACTIVATED'   // 18: "KRISHNA MODE: ACTIVATED" // "This next memory deserves the big screen."
  | 'KRISHNA_VIDEO'       // 19: Full-screen Krishna Video player (plays till natural end)
  | 'FINAL_REACTION_1'    // 20: "AND THERE IT IS."
  | 'FINAL_REACTION_2'    // 21: "FROM GARBA GLAMOUR..."
  | 'FINAL_REACTION_3'    // 22: "...TO KRISHNA ENERGY."
  | 'FINAL_REACTION_4'    // 23: "THE HIPPOPOTAMUS CINEMATIC UNIVERSE HAS NO LIMITS. 💀"
  | 'FINAL_REACTION_5';   // 24: "SOME MEMORIES ARE TOO ICONIC TO STAY IN THE GALLERY." + CONTINUE THE CHAOS button

export const GarbaChroniclesScreen: React.FC<GarbaChroniclesScreenProps> = ({
  onProceedToPhase10,
  onBackToPhase8,
  onBackToLotus,
}) => {
  const [scene, setScene] = useState<GarbaScene>('TITLE_CARD');
  const [isFadingOut, setIsFadingOut] = useState<boolean>(false);

  // Photo 1 & 2 timer tracking (5 seconds exact)
  const [photoProgress, setPhotoProgress] = useState<number>(0);

  // Background Music state (Single persistent instance for Phase 9)
  const bgAudioRef = useRef<HTMLAudioElement | null>(null);
  const fadeIntervalRef = useRef<number | null>(null);
  const [isMusicPlaying, setIsMusicPlaying] = useState<boolean>(false);
  const [isMusicMuted, setIsMusicMuted] = useState<boolean>(false);
  const [isMusicAutoplayBlocked, setIsMusicAutoplayBlocked] = useState<boolean>(false);

  // Video state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const [isVideoMuted, setIsVideoMuted] = useState<boolean>(false);
  const [videoAutoplayBlocked, setVideoAutoplayBlocked] = useState<boolean>(false);
  const [videoProgress, setVideoProgress] = useState<number>(0);
  const [videoDuration, setVideoDuration] = useState<number>(0);

  // Navigation guard
  const [isNavigating, setIsNavigating] = useState<boolean>(false);

  // All active timers
  const timersRef = useRef<number[]>([]);
  const intervalsRef = useRef<number[]>([]);

  const registerTimeout = useCallback((fn: () => void, ms: number) => {
    const t = window.setTimeout(fn, ms);
    timersRef.current.push(t);
    return t;
  }, []);

  const registerInterval = useCallback((fn: () => void, ms: number) => {
    const i = window.setInterval(fn, ms);
    intervalsRef.current.push(i);
    return i;
  }, []);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
    intervalsRef.current.forEach((i) => window.clearInterval(i));
    intervalsRef.current = [];
  }, []);

  // Preload media on mount
  useEffect(() => {
    const img1 = new Image();
    img1.src = GARBA_IMAGE_1_SRC;
    const img2 = new Image();
    img2.src = GARBA_IMAGE_2_SRC;
  }, []);

  // 1. Single persistent audio instance for Phase 9 lifecycle
  useEffect(() => {
    const audio = soundManager.getAudio('GARBA_CHRONICLES');
    bgAudioRef.current = audio;

    const handlePlay = () => {
      setIsMusicPlaying(true);
      setIsMusicAutoplayBlocked(false);
    };

    const handlePause = () => {
      setIsMusicPlaying(false);
    };

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);

    // Immediately trigger playback on Phase 9 entrance
    soundManager.playPhaseAudio('GARBA_CHRONICLES', false).then(() => {
      setIsMusicPlaying(!audio.paused);
      setIsMusicAutoplayBlocked(false);
    }).catch(() => {
      setIsMusicPlaying(false);
      setIsMusicAutoplayBlocked(true);
    });

    return () => {
      // STOP and reset audio immediately when leaving Phase 9
      if (fadeIntervalRef.current) {
        window.clearInterval(fadeIntervalRef.current);
        fadeIntervalRef.current = null;
      }
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      soundManager.pausePhaseAudio('GARBA_CHRONICLES', true);
    };
  }, []);

  // Smooth volume adjustment helper
  const setMusicVolumeSmoothly = useCallback((targetVolume: number, durationMs = 800) => {
    const audio = bgAudioRef.current;
    if (!audio) return;
    if (fadeIntervalRef.current) {
      window.clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }
    const startVol = audio.volume;
    const diff = targetVolume - startVol;
    if (Math.abs(diff) < 0.02) {
      audio.volume = targetVolume;
      return;
    }
    const steps = 12;
    const stepTime = durationMs / steps;
    const stepDelta = diff / steps;
    let stepCount = 0;
    fadeIntervalRef.current = window.setInterval(() => {
      stepCount++;
      const aud = bgAudioRef.current;
      if (!aud) {
        if (fadeIntervalRef.current) window.clearInterval(fadeIntervalRef.current);
        fadeIntervalRef.current = null;
        return;
      }
      const newVol = Math.max(0, Math.min(1, startVol + stepDelta * stepCount));
      aud.volume = newVol;
      if (stepCount >= steps) {
        aud.volume = targetVolume;
        if (fadeIntervalRef.current) window.clearInterval(fadeIntervalRef.current);
        fadeIntervalRef.current = null;
      }
    }, stepTime);
  }, []);

  // 2. Duck background music during the Krishna video so video dialogue is clear
  useEffect(() => {
    if (!bgAudioRef.current || isMusicMuted) return;
    if (scene === 'KRISHNA_VIDEO') {
      // Duck background audio to 0.15 so Krishna's audio takes the spotlight
      setMusicVolumeSmoothly(0.15, 600);
    } else {
      // Restore background music volume to 0.5
      setMusicVolumeSmoothly(0.5, 600);
    }
  }, [scene, isMusicMuted, setMusicVolumeSmoothly]);

  // Smooth fade-in helper when user taps ENABLE MUSIC
  const fadeInAudio = useCallback((targetVolume = 0.5, durationMs = 1200) => {
    const audio = bgAudioRef.current;
    if (!audio) return;
    if (fadeIntervalRef.current) {
      window.clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }
    audio.volume = 0;
    audio
      .play()
      .then(() => {
        setIsMusicPlaying(true);
        setIsMusicAutoplayBlocked(false);
        const steps = 12;
        const stepTime = durationMs / steps;
        const stepDelta = targetVolume / steps;
        let currentVol = 0;
        fadeIntervalRef.current = window.setInterval(() => {
          currentVol += stepDelta;
          if (currentVol >= targetVolume) {
            currentVol = targetVolume;
            if (fadeIntervalRef.current) window.clearInterval(fadeIntervalRef.current);
            fadeIntervalRef.current = null;
          }
          if (bgAudioRef.current) bgAudioRef.current.volume = currentVol;
        }, stepTime);
      })
      .catch(() => {
        setIsMusicAutoplayBlocked(true);
      });
  }, []);

  const toggleMusicMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const audio = bgAudioRef.current;
    if (!audio) return;
    if (isMusicMuted) {
      const targetVol = scene === 'KRISHNA_VIDEO' ? 0.15 : 0.5;
      audio.volume = targetVol;
      setIsMusicMuted(false);
    } else {
      audio.volume = 0;
      setIsMusicMuted(true);
    }
  };

  const handleEnableMusic = (e: React.MouseEvent) => {
    e.stopPropagation();
    fadeInAudio(scene === 'KRISHNA_VIDEO' ? 0.15 : 0.5, 1200);
  };

  // Transition helper with smooth fade out
  const transitionTo = useCallback(
    (nextScene: GarbaScene, delayMs: number = 2800, fadeDuration: number = 380) => {
      registerTimeout(() => {
        setIsFadingOut(true);
        registerTimeout(() => {
          setIsFadingOut(false);
          setScene(nextScene);
        }, fadeDuration);
      }, delayMs);
    },
    [registerTimeout]
  );

  // Master Orchestration
  useEffect(() => {
    clearAllTimers();

    switch (scene) {
      case 'TITLE_CARD':
        // Display Title Card for 3.2s
        transitionTo('INTRO_LINE_1', 3200);
        break;

      case 'INTRO_LINE_1':
        // "Some memories don't need an introduction..."
        transitionTo('INTRO_LINE_2', 2900);
        break;

      case 'INTRO_LINE_2':
        // "They just need the right moment to return."
        transitionTo('INTRO_LINE_3', 2900);
        break;

      case 'INTRO_LINE_3':
        // "One festive night. Beautiful colours. A little Garba magic."
        transitionTo('INTRO_LINE_4', 3300);
        break;

      case 'INTRO_LINE_4':
        // "And, of course... our very own HIPPOPOTAMUS."
        transitionTo('INTRO_LINE_5', 3000);
        break;

      case 'INTRO_LINE_5':
        // "Let's reopen this little chapter, shall we?"
        transitionTo('MEMORY_BADGE', 3000);
        break;

      case 'MEMORY_BADGE':
        // "MEMORY NO. 09 — GARBA NIGHTS"
        transitionTo('PHOTO1_INTRO', 2500);
        break;

      case 'PHOTO1_INTRO':
        // "FIRST, THE MAIN CHARACTER ARRIVES..." -> "THE GARBA EDITION OF HIPPOPOTAMUS."
        transitionTo('PHOTO1_REVEAL', 3500);
        break;

      case 'PHOTO1_REVEAL': {
        // EXACTLY 5 SECONDS countdown
        registerTimeout(() => setPhotoProgress(0), 0);
        const startTime = Date.now();
        const duration = 5000;

        const interval = registerInterval(() => {
          const elapsed = Date.now() - startTime;
          const pct = Math.min(100, (elapsed / duration) * 100);
          setPhotoProgress(pct);
        }, 50);

        registerTimeout(() => {
          window.clearInterval(interval);
          setPhotoProgress(100);
          setIsFadingOut(true);
          registerTimeout(() => {
            setIsFadingOut(false);
            setScene('PHOTO2_INTRO_1');
          }, 450);
        }, 5000);
        break;
      }

      case 'PHOTO2_INTRO_1':
        // "BUT EVERY FESTIVE MEMORY HAS ITS OWN LITTLE STORY..."
        transitionTo('PHOTO2_INTRO_2', 2800);
        break;

      case 'PHOTO2_INTRO_2':
        // "AND SOME MEMORIES ARE BETTER WHEN SHARED."
        transitionTo('PHOTO2_INTRO_3', 2800);
        break;

      case 'PHOTO2_INTRO_3':
        // "INTRODUCING THE GARBA DUO."
        transitionTo('PHOTO2_REVEAL', 2800);
        break;

      case 'PHOTO2_REVEAL': {
        // EXACTLY 5 SECONDS countdown
        registerTimeout(() => setPhotoProgress(0), 0);
        const startTime = Date.now();
        const duration = 5000;

        const interval = registerInterval(() => {
          const elapsed = Date.now() - startTime;
          const pct = Math.min(100, (elapsed / duration) * 100);
          setPhotoProgress(pct);
        }, 50);

        registerTimeout(() => {
          window.clearInterval(interval);
          setPhotoProgress(100);
          setIsFadingOut(true);
          registerTimeout(() => {
            setIsFadingOut(false);
            setScene('KRISHNA_TWIST_1');
          }, 450);
        }, 5000);
        break;
      }

      case 'KRISHNA_TWIST_1':
        // "AND NOW... WE ARRIVE AT THE MOST UNEXPECTED CHAPTER."
        transitionTo('KRISHNA_TWIST_2', 2900);
        break;

      case 'KRISHNA_TWIST_2':
        // "BECAUSE GARBA NIGHT WASN'T THE WHOLE STORY."
        transitionTo('KRISHNA_TWIST_3', 2900);
        break;

      case 'KRISHNA_TWIST_3':
        // "SOMEWHERE ALONG THE WAY..."
        transitionTo('KRISHNA_TWIST_4', 2300);
        break;

      case 'KRISHNA_TWIST_4':
        // "HIPPOPOTAMUS UNLOCKED AN ENTIRELY DIFFERENT CHARACTER."
        transitionTo('KRISHNA_TWIST_5', 3300);
        break;

      case 'KRISHNA_TWIST_5':
        // "PRESENTING: VRINDAVAN'S MOST UNEXPECTED GUEST." 🦚
        transitionTo('KRISHNA_ACTIVATED', 3600);
        break;

      case 'KRISHNA_ACTIVATED':
        // "KRISHNA MODE: ACTIVATED" // "This next memory deserves the big screen."
        transitionTo('KRISHNA_VIDEO', 2700);
        break;

      case 'KRISHNA_VIDEO': {
        // Video manages its own playback and ends naturally via onEnded handler
        const vid = videoRef.current;
        if (vid) {
          vid.currentTime = 0;
          const playPromise = vid.play();
          if (playPromise !== undefined) {
            playPromise
              .then(() => {
                setIsVideoPlaying(true);
                setVideoAutoplayBlocked(false);
              })
              .catch(() => {
                // Autoplay blocked by mobile browser
                setIsVideoPlaying(false);
                setVideoAutoplayBlocked(true);
              });
          }
        }
        break;
      }

      case 'FINAL_REACTION_1':
        // "AND THERE IT IS."
        transitionTo('FINAL_REACTION_2', 2400);
        break;

      case 'FINAL_REACTION_2':
        // "FROM GARBA GLAMOUR..."
        transitionTo('FINAL_REACTION_3', 2400);
        break;

      case 'FINAL_REACTION_3':
        // "...TO KRISHNA ENERGY."
        transitionTo('FINAL_REACTION_4', 2600);
        break;

      case 'FINAL_REACTION_4':
        // "THE HIPPOPOTAMUS CINEMATIC UNIVERSE HAS NO LIMITS. 💀"
        transitionTo('FINAL_REACTION_5', 3300);
        break;

      case 'FINAL_REACTION_5':
        // Terminal screen showing button
        break;
    }

    return () => {
      clearAllTimers();
    };
  }, [scene, transitionTo, registerInterval, registerTimeout, clearAllTimers]);

  // Clean up video when unmounting
  useEffect(() => {
    const vid = videoRef.current;
    return () => {
      if (vid) {
        vid.pause();
        vid.src = '';
      }
    };
  }, []);

  // Video event handlers
  const handleVideoEnded = () => {
    setIsFadingOut(true);
    registerTimeout(() => {
      setIsFadingOut(false);
      setScene('FINAL_REACTION_1');
    }, 500);
  };

  const handleManualVideoPlay = () => {
    if (videoRef.current) {
      videoRef.current
        .play()
        .then(() => {
          setIsVideoPlaying(true);
          setVideoAutoplayBlocked(false);
        })
        .catch((err) => {
          console.warn('Playback error:', err);
        });
    }
  };

  const toggleVideoPlayPause = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsVideoPlaying(true);
    } else {
      videoRef.current.pause();
      setIsVideoPlaying(false);
    }
  };

  const toggleVideoMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setIsVideoMuted(videoRef.current.muted);
  };

  const handleVideoTimeUpdate = () => {
    if (videoRef.current) {
      setVideoProgress(videoRef.current.currentTime);
      setVideoDuration(videoRef.current.duration || 0);
    }
  };

  // Jump handlers for testing and user replay autonomy
  const jumpToScene = (targetScene: GarbaScene) => {
    clearAllTimers();
    if (videoRef.current && targetScene !== 'KRISHNA_VIDEO') {
      videoRef.current.pause();
    }
    setIsFadingOut(true);
    registerTimeout(() => {
      setIsFadingOut(false);
      setScene(targetScene);
    }, 250);
  };

  // Safe Exit Handlers ensuring Phase 9 background music pauses and resets immediately
  const handleProceed = () => {
    if (isNavigating) return;
    setIsNavigating(true);
    clearAllTimers();
    if (fadeIntervalRef.current) {
      window.clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }
    if (bgAudioRef.current) {
      bgAudioRef.current.pause();
      bgAudioRef.current.currentTime = 0;
    }
    if (videoRef.current) {
      videoRef.current.pause();
    }
    onProceedToPhase10();
  };

  const handleBackToPhase8Safely = () => {
    clearAllTimers();
    if (fadeIntervalRef.current) {
      window.clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }
    if (bgAudioRef.current) {
      bgAudioRef.current.pause();
      bgAudioRef.current.currentTime = 0;
    }
    if (videoRef.current) videoRef.current.pause();
    onBackToPhase8();
  };

  const handleBackToLotusSafely = () => {
    clearAllTimers();
    if (fadeIntervalRef.current) {
      window.clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }
    if (bgAudioRef.current) {
      bgAudioRef.current.pause();
      bgAudioRef.current.currentTime = 0;
    }
    if (videoRef.current) videoRef.current.pause();
    onBackToLotus();
  };

  // Check if we are currently displaying full-screen media
  const isFullScreenPhoto1 = scene === 'PHOTO1_REVEAL';
  const isFullScreenPhoto2 = scene === 'PHOTO2_REVEAL';
  const isFullScreenVideo = scene === 'KRISHNA_VIDEO';
  const isMediaActive = isFullScreenPhoto1 || isFullScreenPhoto2 || isFullScreenVideo;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: '100%',
        backgroundColor: '#030205',
        color: '#FFFFFF',
        fontFamily: "'Space Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        overflowX: 'hidden',
        overflowY: isMediaActive ? 'hidden' : 'auto',
        WebkitOverflowScrolling: 'touch',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
        transition: 'background 1.2s cubic-bezier(0.16, 1, 0.3, 1)',
        background:
          scene === 'KRISHNA_TWIST_5' || scene === 'KRISHNA_ACTIVATED'
            ? 'radial-gradient(circle at 50% 45%, rgba(0, 168, 150, 0.12) 0%, rgba(245, 186, 66, 0.08) 40%, #030205 85%)'
            : 'radial-gradient(circle at 50% 50%, rgba(245, 186, 66, 0.09) 0%, rgba(139, 92, 246, 0.05) 50%, #030205 90%)',
      }}
    >
      {/* Background canvas particles (active when not in pure full-screen media) */}
      {!isMediaActive && <GarbaAtmosphere />}

      {/* Subtle festive light sweep effect */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background:
            'linear-gradient(105deg, transparent 20%, rgba(245, 186, 66, 0.03) 50%, transparent 80%)',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      {/* Sticky Header Navigation Bar */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: 'max(10px, env(safe-area-inset-top, 10px)) 16px 10px 16px',
          background: isMediaActive ? 'rgba(3, 2, 5, 0.65)' : 'rgba(3, 2, 5, 0.88)',
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid rgba(245, 186, 66, 0.12)',
          boxSizing: 'border-box',
          width: '100%',
        }}
      >
        {/* Back Button */}
        <button
          onClick={handleBackToPhase8Safely}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'transparent',
            border: '1px solid rgba(255, 255, 255, 0.14)',
            borderRadius: '6px',
            color: 'rgba(255, 255, 255, 0.8)',
            fontSize: '11px',
            fontWeight: 600,
            letterSpacing: '1px',
            padding: '6px 12px',
            cursor: 'pointer',
            gap: '5px',
            transition: 'all 0.2s ease',
          }}
          title="Return to Phase 8"
        >
          <ArrowLeft size={13} />
          <span>PHASE 8</span>
        </button>

        {/* Center Pill: Phase Indicator */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 12px',
            borderRadius: '999px',
            background: 'rgba(245, 186, 66, 0.1)',
            border: '1px solid rgba(245, 186, 66, 0.3)',
          }}
        >
          <Sparkles size={11} color="#F5BA42" />
          <span
            style={{
              fontSize: '10px',
              fontWeight: 700,
              letterSpacing: '1.5px',
              color: '#F5BA42',
              textTransform: 'uppercase',
            }}
          >
            GARBA CHRONICLES // 09
          </span>
        </div>

        {/* Controls: Audio BGM + Skip Jump + Reset */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Phase 9 Background Music Control */}
          {isMusicAutoplayBlocked ? (
            <button
              onClick={handleEnableMusic}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, rgba(245, 186, 66, 0.25), rgba(255, 215, 0, 0.15))',
                border: '1px solid rgba(245, 186, 66, 0.6)',
                borderRadius: '6px',
                color: '#FFD700',
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.8px',
                padding: '6px 10px',
                cursor: 'pointer',
                gap: '5px',
                boxShadow: '0 0 12px rgba(245, 186, 66, 0.35)',
              }}
              title="Tap to enable background music"
            >
              <Music size={12} />
              <span>MUSIC ♫</span>
            </button>
          ) : (
            <button
              onClick={toggleMusicMute}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: isMusicMuted ? 'rgba(255, 255, 255, 0.06)' : 'rgba(245, 186, 66, 0.12)',
                border: `1px solid ${isMusicMuted ? 'rgba(255, 255, 255, 0.15)' : 'rgba(245, 186, 66, 0.35)'}`,
                borderRadius: '6px',
                color: isMusicMuted ? 'rgba(255, 255, 255, 0.6)' : '#F5BA42',
                fontSize: '11px',
                fontWeight: 600,
                letterSpacing: '0.6px',
                padding: '6px 9px',
                cursor: 'pointer',
                gap: '4px',
              }}
              title={isMusicMuted ? 'Unmute Background Music' : 'Mute Background Music'}
            >
              {isMusicMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
              <span style={{ fontSize: '10px' }}>{isMusicMuted ? 'MUTED' : isMusicPlaying ? 'BGM ♫' : 'PAUSED'}</span>
            </button>
          )}

          {/* Skip / Fast-Forward Button for convenience */}
          {scene !== 'FINAL_REACTION_5' && (
            <button
              onClick={() => {
                if (scene.startsWith('INTRO') || scene === 'TITLE_CARD' || scene === 'MEMORY_BADGE') {
                  jumpToScene('PHOTO1_INTRO');
                } else if (scene === 'PHOTO1_INTRO' || scene === 'PHOTO1_REVEAL') {
                  jumpToScene('PHOTO2_INTRO_1');
                } else if (scene.startsWith('PHOTO2')) {
                  jumpToScene('KRISHNA_TWIST_1');
                } else if (scene.startsWith('KRISHNA_TWIST') || scene === 'KRISHNA_ACTIVATED') {
                  jumpToScene('KRISHNA_VIDEO');
                } else {
                  jumpToScene('FINAL_REACTION_5');
                }
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(245, 186, 66, 0.08)',
                border: '1px solid rgba(245, 186, 66, 0.25)',
                borderRadius: '6px',
                color: '#F5BA42',
                fontSize: '11px',
                fontWeight: 600,
                letterSpacing: '0.8px',
                padding: '6px 10px',
                cursor: 'pointer',
                gap: '4px',
              }}
              title="Skip to next section"
            >
              <span>SKIP</span>
              <FastForward size={12} />
            </button>
          )}

          {/* Reset Button */}
          <button
            onClick={handleBackToLotusSafely}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'transparent',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '6px',
              color: 'rgba(255, 255, 255, 0.65)',
              fontSize: '11px',
              padding: '6px 9px',
              cursor: 'pointer',
            }}
            title="Restart from Beginning"
          >
            <RotateCcw size={12} />
          </button>
        </div>
      </header>

      {/* Mobile Floating Banner if Autoplay Was Blocked */}
      {isMusicAutoplayBlocked && !isMediaActive && (
        <div
          style={{
            position: 'absolute',
            bottom: 'max(16px, env(safe-area-inset-bottom, 16px))',
            zIndex: 45,
            display: 'flex',
            justifyContent: 'center',
            width: '100%',
            pointerEvents: 'none',
          }}
        >
          <button
            onClick={handleEnableMusic}
            style={{
              pointerEvents: 'auto',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '9px 18px',
              borderRadius: '999px',
              background: 'linear-gradient(135deg, rgba(245, 186, 66, 0.22), rgba(139, 92, 246, 0.22))',
              border: '1px solid rgba(245, 186, 66, 0.6)',
              backdropFilter: 'blur(12px)',
              color: '#FFD700',
              fontSize: '12px',
              fontWeight: 700,
              letterSpacing: '0.8px',
              cursor: 'pointer',
              boxShadow: '0 4px 20px rgba(245, 186, 66, 0.3)',
            }}
          >
            <Music size={14} />
            <span>ENABLE MUSIC ♫</span>
          </button>
        </div>
      )}

      {/* Main Experience Viewport */}
      <div
        style={{
          position: 'relative',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
          height: '100%',
          boxSizing: 'border-box',
          padding: isMediaActive
            ? '0'
            : 'clamp(20px, 4vw, 36px) clamp(16px, 4vw, 28px) max(28px, env(safe-area-inset-bottom, 28px))',
          opacity: isFadingOut ? 0 : 1,
          transition: 'opacity 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
          zIndex: 10,
        }}
      >
        {/* ========================================================= */}
        {/* SCENE 0: TITLE CARD                                       */}
        {/* ========================================================= */}
        {scene === 'TITLE_CARD' && (
          <div
            style={{
              textAlign: 'center',
              maxWidth: '520px',
              animation: 'fadeInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <div
              style={{
                fontSize: 'clamp(11px, 3.2vw, 13px)',
                fontWeight: 700,
                letterSpacing: '3px',
                color: '#F5BA42',
                textTransform: 'uppercase',
                marginBottom: '14px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Sparkles size={14} color="#F5BA42" />
              <span>THE ARCHIVES OF HIPPOPOTAMUS</span>
              <Sparkles size={14} color="#F5BA42" />
            </div>

            <h1
              style={{
                fontSize: 'clamp(26px, 7vw, 42px)',
                fontWeight: 800,
                letterSpacing: '2px',
                lineHeight: 1.15,
                margin: '0 0 16px 0',
                background: 'linear-gradient(135deg, #FFFFFF 0%, #F5BA42 55%, #FFD700 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                textShadow: '0 0 40px rgba(245, 186, 66, 0.25)',
              }}
            >
              THE HIPPOPOTAMUS ARCHIVE
            </h1>

            <p
              style={{
                fontSize: 'clamp(12px, 3.5vw, 15px)',
                fontWeight: 500,
                letterSpacing: '2px',
                color: 'rgba(255, 255, 255, 0.72)',
                textTransform: 'uppercase',
                margin: 0,
              }}
            >
              A NIGHT OF COLOURS. A FEW UNFORGETTABLE MEMORIES.
            </p>
          </div>
        )}

        {/* ========================================================= */}
        {/* SCENE 1-5: SEQUENTIAL OPENING SENTENCES                   */}
        {/* ========================================================= */}
        {(scene === 'INTRO_LINE_1' ||
          scene === 'INTRO_LINE_2' ||
          scene === 'INTRO_LINE_3' ||
          scene === 'INTRO_LINE_4' ||
          scene === 'INTRO_LINE_5') && (
          <div
            style={{
              textAlign: 'center',
              maxWidth: '560px',
              padding: '0 16px',
              animation: 'fadeInUp 0.7s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <div
              style={{
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '2px',
                color: 'rgba(245, 186, 66, 0.65)',
                marginBottom: '16px',
                textTransform: 'uppercase',
              }}
            >
              ARCHIVAL PROLOGUE
            </div>

            <p
              style={{
                fontSize: 'clamp(20px, 5.5vw, 30px)',
                fontWeight: 600,
                letterSpacing: '0.4px',
                lineHeight: 1.4,
                color: '#FFFFFF',
                margin: 0,
                textShadow: '0 0 30px rgba(255, 255, 255, 0.2)',
              }}
            >
              {scene === 'INTRO_LINE_1' && "Some memories don't need an introduction..."}
              {scene === 'INTRO_LINE_2' && 'They just need the right moment to return.'}
              {scene === 'INTRO_LINE_3' &&
                'One festive night. Beautiful colours. A little Garba magic.'}
              {scene === 'INTRO_LINE_4' &&
                'And, of course... our very own HIPPOPOTAMUS.'}
              {scene === 'INTRO_LINE_5' && "Let's reopen this little chapter, shall we?"}
            </p>
          </div>
        )}

        {/* ========================================================= */}
        {/* SCENE 6: MEMORY BADGE                                     */}
        {/* ========================================================= */}
        {scene === 'MEMORY_BADGE' && (
          <div
            style={{
              textAlign: 'center',
              animation: 'scaleIn 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <div
              style={{
                display: 'inline-block',
                padding: '16px 28px',
                borderRadius: '16px',
                background:
                  'linear-gradient(135deg, rgba(245, 186, 66, 0.15), rgba(139, 92, 246, 0.15))',
                border: '1px solid rgba(245, 186, 66, 0.45)',
                boxShadow: '0 0 35px rgba(245, 186, 66, 0.2)',
              }}
            >
              <div
                style={{
                  fontSize: 'clamp(14px, 4.2vw, 18px)',
                  fontWeight: 800,
                  letterSpacing: '2.5px',
                  color: '#F5BA42',
                  textTransform: 'uppercase',
                }}
              >
                MEMORY NO. 09 — GARBA NIGHTS
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SCENE 7: PHOTO 1 INTRO                                    */}
        {/* ========================================================= */}
        {scene === 'PHOTO1_INTRO' && (
          <div
            style={{
              textAlign: 'center',
              maxWidth: '520px',
              animation: 'fadeInUp 0.7s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <div
              style={{
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '2px',
                color: '#F5BA42',
                marginBottom: '16px',
                textTransform: 'uppercase',
              }}
            >
              PORTRAIT REVEAL 01
            </div>

            <h2
              style={{
                fontSize: 'clamp(20px, 5.5vw, 32px)',
                fontWeight: 800,
                letterSpacing: '1px',
                lineHeight: 1.3,
                color: '#FFFFFF',
                margin: '0 0 14px 0',
              }}
            >
              FIRST, THE MAIN CHARACTER ARRIVES...
            </h2>

            <p
              style={{
                fontSize: 'clamp(14px, 4vw, 18px)',
                fontWeight: 600,
                letterSpacing: '1px',
                color: '#F5BA42',
                textTransform: 'uppercase',
                margin: 0,
              }}
            >
              THE GARBA EDITION OF HIPPOPOTAMUS.
            </p>
          </div>
        )}

        {/* ========================================================= */}
        {/* SCENE 8: PHOTO 1 REVEAL (EXACTLY 5 SECONDS FULL-SCREEN)    */}
        {/* ========================================================= */}
        {scene === 'PHOTO1_REVEAL' && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              width: '100vw',
              height: '100dvh',
              backgroundColor: '#000000',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 100,
              animation: 'fadeIn 0.5s ease-out',
            }}
          >
            {/* Top 5-second countdown progress bar */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '4px',
                background: 'rgba(255, 255, 255, 0.1)',
                zIndex: 110,
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${photoProgress}%`,
                  background: 'linear-gradient(90deg, #F5BA42, #FFD700)',
                  boxShadow: '0 0 10px rgba(245, 186, 66, 0.8)',
                  transition: 'width 0.05s linear',
                }}
              />
            </div>

            {/* Subtle floating 5s timer pill in bottom right */}
            <div
              style={{
                position: 'absolute',
                bottom: 'max(16px, env(safe-area-inset-bottom, 16px))',
                right: '16px',
                background: 'rgba(0, 0, 0, 0.75)',
                border: '1px solid rgba(245, 186, 66, 0.4)',
                borderRadius: '999px',
                padding: '4px 12px',
                fontSize: '11px',
                fontWeight: 700,
                color: '#F5BA42',
                letterSpacing: '1px',
                backdropFilter: 'blur(8px)',
                zIndex: 110,
              }}
            >
              REVEAL: {Math.max(1, Math.ceil((5000 - (photoProgress / 100) * 5000) / 1000))}s
            </div>

            {/* Full-screen Image 1 with object-fit: contain */}
            <img
              src={GARBA_IMAGE_1_SRC}
              alt="HIPPOPOTAMUS Garba Edition"
              style={{
                width: '100%',
                height: '100%',
                maxWidth: '100vw',
                maxHeight: '100dvh',
                objectFit: 'contain',
                display: 'block',
              }}
            />
          </div>
        )}

        {/* ========================================================= */}
        {/* SCENE 9-11: PHOTO 2 INTRO SEQUENTIAL LINES               */}
        {/* ========================================================= */}
        {(scene === 'PHOTO2_INTRO_1' ||
          scene === 'PHOTO2_INTRO_2' ||
          scene === 'PHOTO2_INTRO_3') && (
          <div
            style={{
              textAlign: 'center',
              maxWidth: '540px',
              padding: '0 16px',
              animation: 'fadeInUp 0.7s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <div
              style={{
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '2px',
                color: '#F5BA42',
                marginBottom: '16px',
                textTransform: 'uppercase',
              }}
            >
              PORTRAIT REVEAL 02
            </div>

            <p
              style={{
                fontSize: 'clamp(20px, 5.5vw, 30px)',
                fontWeight: 700,
                letterSpacing: '0.5px',
                lineHeight: 1.35,
                color: scene === 'PHOTO2_INTRO_3' ? '#F5BA42' : '#FFFFFF',
                margin: 0,
                textTransform: 'uppercase',
              }}
            >
              {scene === 'PHOTO2_INTRO_1' &&
                'BUT EVERY FESTIVE MEMORY HAS ITS OWN LITTLE STORY...'}
              {scene === 'PHOTO2_INTRO_2' &&
                'AND SOME MEMORIES ARE BETTER WHEN SHARED.'}
              {scene === 'PHOTO2_INTRO_3' && 'INTRODUCING THE GARBA DUO.'}
            </p>
          </div>
        )}

        {/* ========================================================= */}
        {/* SCENE 12: PHOTO 2 REVEAL (EXACTLY 5 SECONDS FULL-SCREEN)   */}
        {/* ========================================================= */}
        {scene === 'PHOTO2_REVEAL' && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              width: '100vw',
              height: '100dvh',
              backgroundColor: '#000000',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 100,
              animation: 'fadeIn 0.5s ease-out',
            }}
          >
            {/* Top 5-second countdown progress bar */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '4px',
                background: 'rgba(255, 255, 255, 0.1)',
                zIndex: 110,
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${photoProgress}%`,
                  background: 'linear-gradient(90deg, #F5BA42, #FFD700)',
                  boxShadow: '0 0 10px rgba(245, 186, 66, 0.8)',
                  transition: 'width 0.05s linear',
                }}
              />
            </div>

            {/* Subtle floating 5s timer pill in bottom right */}
            <div
              style={{
                position: 'absolute',
                bottom: 'max(16px, env(safe-area-inset-bottom, 16px))',
                right: '16px',
                background: 'rgba(0, 0, 0, 0.75)',
                border: '1px solid rgba(245, 186, 66, 0.4)',
                borderRadius: '999px',
                padding: '4px 12px',
                fontSize: '11px',
                fontWeight: 700,
                color: '#F5BA42',
                letterSpacing: '1px',
                backdropFilter: 'blur(8px)',
                zIndex: 110,
              }}
            >
              REVEAL: {Math.max(1, Math.ceil((5000 - (photoProgress / 100) * 5000) / 1000))}s
            </div>

            {/* Full-screen Image 2 with object-fit: contain */}
            <img
              src={GARBA_IMAGE_2_SRC}
              alt="The Garba Duo"
              style={{
                width: '100%',
                height: '100%',
                maxWidth: '100vw',
                maxHeight: '100dvh',
                objectFit: 'contain',
                display: 'block',
              }}
            />
          </div>
        )}

        {/* ========================================================= */}
        {/* SCENE 13-17: THE PLOT TWIST — KRISHNA MODE ACTIVATION     */}
        {/* ========================================================= */}
        {(scene === 'KRISHNA_TWIST_1' ||
          scene === 'KRISHNA_TWIST_2' ||
          scene === 'KRISHNA_TWIST_3' ||
          scene === 'KRISHNA_TWIST_4' ||
          scene === 'KRISHNA_TWIST_5') && (
          <div
            style={{
              textAlign: 'center',
              maxWidth: '560px',
              padding: '0 16px',
              animation: 'fadeInUp 0.7s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <div
              style={{
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '2px',
                color: scene === 'KRISHNA_TWIST_5' ? '#00E5FF' : '#F5BA42',
                marginBottom: '16px',
                textTransform: 'uppercase',
              }}
            >
              {scene === 'KRISHNA_TWIST_5' ? '🦚 VRINDAVAN PROTOCOL 🦚' : 'ANOMALY DETECTED'}
            </div>

            <p
              style={{
                fontSize: 'clamp(20px, 5.5vw, 32px)',
                fontWeight: 700,
                letterSpacing: '0.5px',
                lineHeight: 1.35,
                color: '#FFFFFF',
                margin: 0,
                textTransform: 'uppercase',
                textShadow:
                  scene === 'KRISHNA_TWIST_5'
                    ? '0 0 35px rgba(0, 229, 255, 0.4), 0 0 15px rgba(245, 186, 66, 0.3)'
                    : 'none',
              }}
            >
              {scene === 'KRISHNA_TWIST_1' &&
                'AND NOW... WE ARRIVE AT THE MOST UNEXPECTED CHAPTER.'}
              {scene === 'KRISHNA_TWIST_2' &&
                "BECAUSE GARBA NIGHT WASN'T THE WHOLE STORY."}
              {scene === 'KRISHNA_TWIST_3' && 'SOMEWHERE ALONG THE WAY...'}
              {scene === 'KRISHNA_TWIST_4' &&
                'HIPPOPOTAMUS UNLOCKED AN ENTIRELY DIFFERENT CHARACTER.'}
              {scene === 'KRISHNA_TWIST_5' && (
                <span
                  style={{
                    background:
                      'linear-gradient(135deg, #FFD700 0%, #00E5FF 60%, #8B5CF6 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    display: 'inline-block',
                  }}
                >
                  PRESENTING: VRINDAVAN&apos;S MOST UNEXPECTED GUEST.
                </span>
              )}
            </p>
          </div>
        )}

        {/* ========================================================= */}
        {/* SCENE 18: KRISHNA MODE: ACTIVATED TRANSITION SCREEN       */}
        {/* ========================================================= */}
        {scene === 'KRISHNA_ACTIVATED' && (
          <div
            style={{
              textAlign: 'center',
              animation: 'scaleIn 0.7s cubic-bezier(0.16, 1, 0.3, 1)',
              maxWidth: '500px',
            }}
          >
            <div
              style={{
                display: 'inline-block',
                padding: '16px 32px',
                borderRadius: '16px',
                background:
                  'linear-gradient(135deg, rgba(0, 229, 255, 0.15), rgba(245, 186, 66, 0.2))',
                border: '1px solid rgba(0, 229, 255, 0.5)',
                boxShadow: '0 0 40px rgba(0, 229, 255, 0.25)',
                marginBottom: '16px',
              }}
            >
              <div
                style={{
                  fontSize: 'clamp(18px, 5.5vw, 24px)',
                  fontWeight: 900,
                  letterSpacing: '2px',
                  color: '#00E5FF',
                  textTransform: 'uppercase',
                }}
              >
                KRISHNA MODE: ACTIVATED 🦚
              </div>
            </div>

            <p
              style={{
                fontSize: 'clamp(13px, 3.8vw, 16px)',
                fontWeight: 500,
                letterSpacing: '1px',
                color: 'rgba(255, 255, 255, 0.8)',
                margin: 0,
              }}
            >
              &ldquo;This next memory deserves the big screen.&rdquo;
            </p>
          </div>
        )}

        {/* ========================================================= */}
        {/* SCENE 19: KRISHNA VIDEO REVEAL (PLAYS TILL COMPLETION)     */}
        {/* ========================================================= */}
        {scene === 'KRISHNA_VIDEO' && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              width: '100vw',
              height: '100dvh',
              backgroundColor: '#000000',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 100,
              animation: 'fadeIn 0.5s ease-out',
            }}
          >
            {/* The Video Element */}
            <video
              ref={videoRef}
              src={KRISHNA_VIDEO_SRC}
              playsInline
              webkit-playsinline="true"
              autoPlay
              onEnded={handleVideoEnded}
              onTimeUpdate={handleVideoTimeUpdate}
              onClick={toggleVideoPlayPause}
              style={{
                width: '100%',
                height: '100%',
                maxWidth: '100vw',
                maxHeight: '100dvh',
                objectFit: 'contain',
                display: 'block',
                cursor: 'pointer',
              }}
            />

            {/* Graceful Fallback if Autoplay is blocked on Mobile */}
            {videoAutoplayBlocked && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(0, 0, 0, 0.7)',
                  backdropFilter: 'blur(6px)',
                  zIndex: 120,
                  padding: '20px',
                  textAlign: 'center',
                }}
              >
                <button
                  onClick={handleManualVideoPlay}
                  style={{
                    padding: '16px 32px',
                    borderRadius: '999px',
                    background: 'linear-gradient(135deg, #00E5FF, #8B5CF6)',
                    color: '#FFFFFF',
                    fontSize: '16px',
                    fontWeight: 800,
                    letterSpacing: '1.5px',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    boxShadow: '0 0 35px rgba(0, 229, 255, 0.5)',
                  }}
                >
                  <Play size={20} fill="#FFFFFF" />
                  <span>PLAY MEMORY ▶</span>
                </button>
                <p
                  style={{
                    marginTop: '14px',
                    color: 'rgba(255, 255, 255, 0.7)',
                    fontSize: '13px',
                    letterSpacing: '0.5px',
                  }}
                >
                  Tap to unlock Krishna&apos;s audio and video
                </p>
              </div>
            )}

            {/* Floating Touch Video Controls (Bottom Bar) */}
            <div
              style={{
                position: 'absolute',
                bottom: 'max(16px, env(safe-area-inset-bottom, 16px))',
                left: '50%',
                transform: 'translateX(-50%)',
                width: 'min(92%, 460px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 16px',
                borderRadius: '14px',
                background: 'rgba(10, 8, 14, 0.85)',
                border: '1px solid rgba(245, 186, 66, 0.25)',
                backdropFilter: 'blur(16px)',
                zIndex: 110,
                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.5)',
              }}
            >
              {/* Play / Pause Toggle */}
              <button
                onClick={toggleVideoPlayPause}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#FFFFFF',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '6px',
                }}
                title={isVideoPlaying ? 'Pause' : 'Play'}
              >
                {isVideoPlaying ? <Pause size={18} /> : <Play size={18} />}
              </button>

              {/* Progress track */}
              <div
                style={{
                  flex: 1,
                  margin: '0 12px',
                  height: '4px',
                  background: 'rgba(255, 255, 255, 0.15)',
                  borderRadius: '2px',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${videoDuration > 0 ? (videoProgress / videoDuration) * 100 : 0}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #F5BA42, #00E5FF)',
                  }}
                />
              </div>

              {/* Volume / Mute Toggle */}
              <button
                onClick={toggleVideoMute}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#FFFFFF',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '6px',
                }}
                title={isVideoMuted ? 'Unmute' : 'Mute'}
              >
                {isVideoMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>

              {/* Skip to Finale */}
              <button
                onClick={handleVideoEnded}
                style={{
                  background: 'rgba(245, 186, 66, 0.15)',
                  border: '1px solid rgba(245, 186, 66, 0.35)',
                  borderRadius: '8px',
                  color: '#F5BA42',
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '5px 10px',
                  cursor: 'pointer',
                  marginLeft: '8px',
                }}
                title="Proceed to Finale"
              >
                SKIP ▶
              </button>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SCENE 20-24: FINAL REACTION                               */}
        {/* ========================================================= */}
        {(scene === 'FINAL_REACTION_1' ||
          scene === 'FINAL_REACTION_2' ||
          scene === 'FINAL_REACTION_3' ||
          scene === 'FINAL_REACTION_4' ||
          scene === 'FINAL_REACTION_5') && (
          <div
            style={{
              textAlign: 'center',
              maxWidth: '520px',
              padding: '0 16px',
              animation: 'fadeInUp 0.7s cubic-bezier(0.16, 1, 0.3, 1)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <div
              style={{
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '2px',
                color: '#F5BA42',
                marginBottom: '18px',
                textTransform: 'uppercase',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <CheckCircle2 size={13} color="#F5BA42" />
              <span>ARCHIVE ASSESSMENT COMPLETE</span>
            </div>

            {scene === 'FINAL_REACTION_1' && (
              <h2
                style={{
                  fontSize: 'clamp(24px, 6vw, 36px)',
                  fontWeight: 800,
                  letterSpacing: '1px',
                  color: '#FFFFFF',
                  margin: 0,
                }}
              >
                AND THERE IT IS.
              </h2>
            )}

            {scene === 'FINAL_REACTION_2' && (
              <h2
                style={{
                  fontSize: 'clamp(22px, 5.5vw, 34px)',
                  fontWeight: 800,
                  letterSpacing: '1px',
                  color: '#F5BA42',
                  margin: 0,
                }}
              >
                FROM GARBA GLAMOUR...
              </h2>
            )}

            {scene === 'FINAL_REACTION_3' && (
              <h2
                style={{
                  fontSize: 'clamp(22px, 5.5vw, 34px)',
                  fontWeight: 800,
                  letterSpacing: '1px',
                  color: '#00E5FF',
                  margin: 0,
                }}
              >
                ...TO KRISHNA ENERGY.
              </h2>
            )}

            {scene === 'FINAL_REACTION_4' && (
              <h2
                style={{
                  fontSize: 'clamp(20px, 5vw, 32px)',
                  fontWeight: 800,
                  letterSpacing: '0.5px',
                  lineHeight: 1.3,
                  color: '#FFFFFF',
                  margin: 0,
                  textShadow: '0 0 30px rgba(245, 186, 66, 0.3)',
                }}
              >
                THE HIPPOPOTAMUS CINEMATIC UNIVERSE HAS NO LIMITS. 💀
              </h2>
            )}

            {scene === 'FINAL_REACTION_5' && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  width: '100%',
                }}
              >
                <p
                  style={{
                    fontSize: 'clamp(18px, 4.8vw, 24px)',
                    fontWeight: 700,
                    letterSpacing: '0.4px',
                    lineHeight: 1.4,
                    color: '#FFFFFF',
                    margin: '0 0 32px 0',
                    textShadow: '0 0 25px rgba(255, 255, 255, 0.15)',
                  }}
                >
                  &ldquo;SOME MEMORIES ARE TOO ICONIC TO STAY IN THE GALLERY.&rdquo;
                </p>

                {/* Final Call to Action Button */}
                <button
                  onClick={handleProceed}
                  disabled={isNavigating}
                  style={{
                    width: '100%',
                    maxWidth: '380px',
                    padding: '16px 24px',
                    borderRadius: '14px',
                    background:
                      'linear-gradient(135deg, #F5BA42 0%, #FFD700 45%, #E5A835 100%)',
                    color: '#080602',
                    fontSize: '15px',
                    fontWeight: 800,
                    letterSpacing: '1.2px',
                    border: 'none',
                    cursor: isNavigating ? 'default' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '12px',
                    boxShadow: '0 10px 30px rgba(245, 186, 66, 0.4)',
                    transform: isNavigating ? 'scale(0.98)' : 'scale(1)',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                  }}
                >
                  <span>CONTINUE THE CHAOS</span>
                  <span style={{ fontSize: '18px' }}>→</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Scoped CSS animations */}
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(16px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.92);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>
    </div>
  );
};
