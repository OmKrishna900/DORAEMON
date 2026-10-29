// ============================================================================
// PHASE 15 CONFIGURATION: THE CHILDISHNESS I STILL MISS (Nobita × Doraemon)
// ============================================================================
// 211 high-definition frames of Nobita & Doraemon walking hand in hand at sunset.
// Source: D:\DORANOBITA (permanently stored internally in /phase15-frames/).
// ============================================================================

export interface Phase15Config {
  frameDirectory: string;
  sourceDirectory: string;
  totalFrames: number;
  firstFrameNumber: number;
  lastFrameNumber: number;
  startFrame: string;
  endFrame: string;
  framePrefix: string;
  frameExtension: string;
  framePadding: number;
  frameWidth: number;
  frameHeight: number;
  aspectRatio: number;
  scrollTrackHeight: string;
  trackHeightMultiplier: number;
  preloadStrategy: 'progressive';
}

export const phase15Config: Phase15Config = {
  frameDirectory: '/phase15-frames/',
  sourceDirectory: 'D:/DORANOBITA',
  totalFrames: 211,
  firstFrameNumber: 1,
  lastFrameNumber: 211,
  startFrame: 'ezgif-frame-001.png',
  endFrame: 'ezgif-frame-211.png',
  framePrefix: 'ezgif-frame-',
  frameExtension: '.png',
  framePadding: 3,
  frameWidth: 1276,
  frameHeight: 720,
  aspectRatio: 1276 / 720,
  scrollTrackHeight: '400vh',
  trackHeightMultiplier: 4.0, // 400vh smooth scroll depth
  preloadStrategy: 'progressive',
};

/**
 * Returns the exact frame filename for any frame number (1..211)
 * Example: 1 -> "ezgif-frame-001.png", 211 -> "ezgif-frame-211.png"
 */
export const getPhase15FrameFilename = (frameNumber: number): string => {
  const clamped = Math.max(
    phase15Config.firstFrameNumber,
    Math.min(phase15Config.lastFrameNumber, frameNumber)
  );
  const padded = String(clamped).padStart(phase15Config.framePadding, '0');
  return `${phase15Config.framePrefix}${padded}${phase15Config.frameExtension}`;
};

/**
 * Returns the web URL path served by Vite for any frame number
 * Example: 1 -> "/phase15-frames/ezgif-frame-001.png"
 */
export const getPhase15FrameUrl = (frameNumber: number): string => {
  return `${phase15Config.frameDirectory}${getPhase15FrameFilename(frameNumber)}`;
};

// ============================================================================
// SCENE DEFINITIONS (6 EMOTIONAL NARRATIVE SCENES)
// ============================================================================

export interface Phase15Scene {
  id: number;
  theme: string;
  badge: string;
  scrollRange: [number, number]; // [startPct, endPct]
  headline: string;
  supportingText: string;
  closingLine?: string;
  accentColor: string;
  ambientGlow: string;
}

export const PHASE15_SCENES: Phase15Scene[] = [
  {
    id: 1,
    theme: 'I miss that little version of you.',
    badge: 'PHASE 15 // 01 • MEMORY OF WARMTH',
    scrollRange: [0.0, 0.14],
    headline: '“There\'s a little version of you I still miss.”',
    supportingText:
      'The one who could laugh at the smallest things and make an ordinary day feel special.',
    accentColor: '#F59E0B',
    ambientGlow:
      'radial-gradient(circle at 75% 50%, rgba(245, 158, 11, 0.16) 0%, rgba(20, 15, 25, 0.35) 60%, transparent 85%)',
  },
  {
    id: 2,
    theme: 'Being childish was never the problem.',
    badge: 'PHASE 15 // 02 • THE PLAYFUL INNOCENCE',
    scrollRange: [0.14, 0.29],
    headline: '“That childishness was never a bad thing.”',
    supportingText:
      'The silly talks, the random excitement, the little things that made no sense to anyone else.',
    accentColor: '#38BDF8',
    ambientGlow:
      'radial-gradient(circle at 70% 45%, rgba(56, 189, 248, 0.15) 0%, rgba(15, 20, 35, 0.4) 60%, transparent 85%)',
  },
  {
    id: 3,
    theme: 'Talking too much can mean feeling comfortable.',
    badge: 'PHASE 15 // 03 • UNFILTERED COMFORT',
    scrollRange: [0.29, 0.45],
    headline: '“Maybe I talked too much sometimes.”',
    supportingText:
      'But it was never about having something important to say every time. Sometimes, I just felt comfortable sharing everything with you.',
    accentColor: '#FB923C',
    ambientGlow:
      'radial-gradient(circle at 75% 50%, rgba(251, 146, 60, 0.18) 0%, rgba(30, 20, 25, 0.4) 60%, transparent 85%)',
  },
  {
    id: 4,
    theme: 'The comfort of being yourself.',
    badge: 'PHASE 15 // 04 • WITHOUT A MASK',
    scrollRange: [0.45, 0.62],
    headline: '“Not everyone gets to see that side of us.”',
    supportingText:
      'The unfiltered jokes. The unnecessary stories. The version of ourselves that doesn\'t have to wear a mask.',
    accentColor: '#E879F9',
    ambientGlow:
      'radial-gradient(circle at 70% 50%, rgba(232, 121, 249, 0.16) 0%, rgba(25, 15, 30, 0.4) 60%, transparent 85%)',
  },
  {
    id: 5,
    theme: 'Things changed, and I feel the difference.',
    badge: 'PHASE 15 // 05 • THE QUIET DIFFERENCE',
    scrollRange: [0.62, 0.82],
    headline: '“After 18 October 2026, something felt different to me.”',
    supportingText:
      'And maybe growing up changes people. I understand that. I just find myself missing the ease we once had.',
    accentColor: '#F87171',
    ambientGlow:
      'radial-gradient(circle at 75% 50%, rgba(248, 113, 113, 0.16) 0%, rgba(35, 20, 25, 0.45) 60%, transparent 85%)',
  },
  {
    id: 6,
    theme: 'What I hope we never lose.',
    badge: 'PHASE 15 // 06 • OUR LITTLE WORLD',
    scrollRange: [0.82, 1.0],
    headline: '“I don\'t need everything to stay the same.”',
    supportingText:
      'I just hope we never lose the laughter, the comfort, and the little bit of childishness that made our bond feel like our own little world.',
    closingLine:
      '“Growing up is natural. But I hope we always leave a little room to be silly, to talk freely, and to feel at home with each other.”',
    accentColor: '#FBBF24',
    ambientGlow:
      'radial-gradient(circle at 75% 50%, rgba(251, 191, 36, 0.2) 0%, rgba(30, 20, 15, 0.5) 60%, transparent 90%)',
  },
];
