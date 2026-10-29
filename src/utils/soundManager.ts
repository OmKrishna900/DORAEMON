// Centralized Audio Manager for Friendship App
// Ensures 100% instant playback on screen entrance without autoplay delays

import { celestialAudio } from './audio';

export type PhaseKey =
  | 'MEMORY'
  | 'SUSPICIOUS_SILENCE'
  | 'ROAST_ARCHIVE'
  | 'GARBA_CHRONICLES'
  | 'PHASE_10'
  | 'PHASE_11'
  | 'PHASE_15'
  | 'PHASE_17'
  | 'PHASE_18'
  | 'PHASE_20';

interface TrackConfig {
  src: string;
  loop: boolean;
  defaultVolume: number;
}

const TRACK_CONFIGS: Record<PhaseKey, TrackConfig> = {
  MEMORY: {
    src: '/audio/childhood-song.mp3',
    loop: true,
    defaultVolume: 0.65,
  },
  SUSPICIOUS_SILENCE: {
    src: '/audio/suspicious-audio.mp3',
    loop: false,
    defaultVolume: 0.75,
  },
  ROAST_ARCHIVE: {
    src: '/audio/kalyani-song.mp3',
    loop: false,
    defaultVolume: 0.65,
  },
  GARBA_CHRONICLES: {
    src: '/audio/garba-bgm.mp3',
    loop: true,
    defaultVolume: 0.5,
  },
  PHASE_10: {
    src: '/audio/phase10-memories.mp3',
    loop: true,
    defaultVolume: 0.55,
  },
  PHASE_11: {
    src: '/audio/phase11-silence.mp3',
    loop: true,
    defaultVolume: 0.6,
  },
  PHASE_15: {
    src: '/audio/phase15-childishness.mp3',
    loop: true,
    defaultVolume: 0.65,
  },
  PHASE_17: {
    src: '/audio/phase17-letter.mp3',
    loop: true,
    defaultVolume: 0.65,
  },
  PHASE_18: {
    src: '/audio/phase18-prayer.mp3',
    loop: false,
    defaultVolume: 0.85,
  },
  PHASE_20: {
    src: '/audio/phase20-letter.mp3',
    loop: true,
    defaultVolume: 0.65,
  },
};

class SoundManager {
  private audioElements: Partial<Record<PhaseKey, HTMLAudioElement>> = {};
  private isUnlocked: boolean = false;
  private currentActivePhase: PhaseKey | null = null;
  private pendingPhasePlay: PhaseKey | null = null;
  private duckInterval: number | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.setupGlobalUnlock();
    }
  }

  // Preload and cache all audio elements immediately
  public preloadAll(): void {
    if (typeof window === 'undefined') return;

    (Object.keys(TRACK_CONFIGS) as PhaseKey[]).forEach((phase) => {
      this.getAudio(phase);
    });
  }

  // Get or lazily create the singleton HTMLAudioElement for a phase
  public getAudio(phase: PhaseKey): HTMLAudioElement {
    if (!this.audioElements[phase]) {
      const config = TRACK_CONFIGS[phase];
      const audio = new Audio(config.src);
      audio.loop = config.loop;
      audio.preload = 'auto';
      audio.volume = config.defaultVolume;

      // Resilient fallback if relative or subpath route differences occur
      audio.addEventListener('error', () => {
        if (audio.error && audio.error.code === 1) return; // Ignore aborted
        const filename = config.src.split('/').pop();
        if (filename && !audio.src.endsWith('/' + filename)) {
          audio.src = '/' + filename;
          audio.load();
        }
      });

      // Pre-warm the buffer
      audio.load();
      this.audioElements[phase] = audio;
    }
    return this.audioElements[phase]!;
  }

  // Global user gesture unlocker: runs once on first tap/click anywhere
  private setupGlobalUnlock(): void {
    const handleFirstGesture = () => {
      this.unlockAll();
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('touchstart', handleFirstGesture);
      window.removeEventListener('click', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };

    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    window.addEventListener('touchstart', handleFirstGesture, { passive: true });
    window.addEventListener('click', handleFirstGesture, { passive: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true });
  }

  // Unlock Web Audio context and HTMLAudio permissions
  public unlockAll(): void {
    if (this.isUnlocked) return;
    this.isUnlocked = true;

    // 1. Initialize celestial Web Audio context
    celestialAudio.init();

    // 2. Pre-load all tracks
    this.preloadAll();

    // 3. If a phase requested to play before the first user gesture, play it now
    if (this.pendingPhasePlay) {
      const phaseToPlay = this.pendingPhasePlay;
      this.pendingPhasePlay = null;
      this.playPhaseAudio(phaseToPlay, false);
    }
  }

  // Play audio for a specific phase, stopping all other phases
  public playPhaseAudio(phase: PhaseKey, resetToStart = false): Promise<void> {
    // Stop all other phase soundtracks immediately so there are never overlapping audios
    (Object.keys(TRACK_CONFIGS) as PhaseKey[]).forEach((p) => {
      if (p !== phase) {
        this.pausePhaseAudio(p, true);
      }
    });

    this.currentActivePhase = phase;
    const audio = this.getAudio(phase);
    const config = TRACK_CONFIGS[phase];

    if (resetToStart) {
      audio.currentTime = 0;
    }

    if (audio.volume === 0 && config.defaultVolume > 0) {
      audio.volume = config.defaultVolume;
    }

    const promise = audio.play();
    if (promise !== undefined) {
      return promise.catch((err) => {
        console.warn(`[SoundManager] Autoplay deferred for ${phase}:`, err.message);
        this.pendingPhasePlay = phase;
        // Schedule auto-retry on next user tap
        const retryOnNextTouch = () => {
          if (this.currentActivePhase === phase) {
            audio.play().catch(() => {});
          }
          window.removeEventListener('pointerdown', retryOnNextTouch);
          window.removeEventListener('touchstart', retryOnNextTouch);
          window.removeEventListener('click', retryOnNextTouch);
        };
        window.addEventListener('pointerdown', retryOnNextTouch, { passive: true, once: true });
        window.addEventListener('touchstart', retryOnNextTouch, { passive: true, once: true });
        window.addEventListener('click', retryOnNextTouch, { passive: true, once: true });
      });
    }

    return Promise.resolve();
  }

  // Pause audio for a phase
  public pausePhaseAudio(phase: PhaseKey, resetToStart = true): void {
    const audio = this.audioElements[phase];
    if (audio) {
      audio.pause();
      if (resetToStart) {
        audio.currentTime = 0;
      }
    }
    if (this.currentActivePhase === phase) {
      this.currentActivePhase = null;
    }
    if (this.pendingPhasePlay === phase) {
      this.pendingPhasePlay = null;
    }
  }

  // Stop all active phase audio
  public stopAllPhaseAudio(): void {
    if (this.duckInterval) {
      window.clearInterval(this.duckInterval);
      this.duckInterval = null;
    }
    (Object.keys(TRACK_CONFIGS) as PhaseKey[]).forEach((phase) => {
      this.pausePhaseAudio(phase, true);
    });
    this.currentActivePhase = null;
    this.pendingPhasePlay = null;
  }

  // Smoothly duck volume (e.g. for Krishna video or transitions)
  public duckVolume(phase: PhaseKey, targetVolume: number, durationMs = 600): void {
    const audio = this.audioElements[phase];
    if (!audio) return;

    if (this.duckInterval) {
      window.clearInterval(this.duckInterval);
      this.duckInterval = null;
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

    this.duckInterval = window.setInterval(() => {
      stepCount++;
      const currentAudio = this.audioElements[phase];
      if (!currentAudio) {
        if (this.duckInterval) window.clearInterval(this.duckInterval);
        this.duckInterval = null;
        return;
      }
      const newVol = Math.max(0, Math.min(1, startVol + stepDelta * stepCount));
      currentAudio.volume = newVol;
      if (stepCount >= steps) {
        currentAudio.volume = targetVolume;
        if (this.duckInterval) window.clearInterval(this.duckInterval);
        this.duckInterval = null;
      }
    }, stepTime);
  }

  // Set phase volume directly
  public setVolume(phase: PhaseKey, volume: number): void {
    const audio = this.getAudio(phase);
    audio.volume = Math.max(0, Math.min(1, volume));
  }

  // Check if a phase is currently playing
  public isPhasePlaying(phase: PhaseKey): boolean {
    const audio = this.audioElements[phase];
    return audio ? !audio.paused : false;
  }
}

export const soundManager = new SoundManager();
