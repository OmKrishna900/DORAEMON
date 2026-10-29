// ============================================================================
// PHASE 14 CONFIGURATION: THE LITTLE WORLD SOMEONE BECOMES
// ============================================================================
// Scroll-controlled 3D cinematic scrollytelling configuration.
// 211 high-definition frames located in D:\NEWYORK (linked via /phase14-frames/).
// ============================================================================

export interface Phase14Config {
  totalFrames: number;
  frameDirectory: string;
  sourceDirectory: string;
  firstFrameNumber: number;
  lastFrameNumber: number;
  framePrefix: string;
  frameExtension: string;
  framePadding: number;
  frameWidth: number;
  frameHeight: number;
  aspectRatio: number;
  scrollTrackHeight: string;
  trackHeightMultiplier: number;
  startFrame: string;
  endFrame: string;
  preloadStrategy: 'progressive';
}

export const phase14Config: Phase14Config = {
  totalFrames: 211,
  frameDirectory: '/phase14-frames/',
  sourceDirectory: 'D:/NEWYORK',
  firstFrameNumber: 1,
  lastFrameNumber: 211,
  framePrefix: 'ezgif-frame-',
  frameExtension: '.png',
  framePadding: 3,
  frameWidth: 1280,
  frameHeight: 720,
  aspectRatio: 1280 / 720,
  scrollTrackHeight: '400vh',
  trackHeightMultiplier: 4.0, // 400vh of smooth scroll depth
  startFrame: 'ezgif-frame-001.png',
  endFrame: 'ezgif-frame-211.png',
  preloadStrategy: 'progressive',
};

/**
 * Returns the exact frame filename for any frame number (1..211)
 * Example: 1 -> "ezgif-frame-001.png", 211 -> "ezgif-frame-211.png"
 */
export const getPhase14FrameFilename = (frameNumber: number): string => {
  const clamped = Math.max(
    phase14Config.firstFrameNumber,
    Math.min(phase14Config.lastFrameNumber, frameNumber)
  );
  const padded = String(clamped).padStart(phase14Config.framePadding, '0');
  return `${phase14Config.framePrefix}${padded}${phase14Config.frameExtension}`;
};

/**
 * Returns the web URL path served by Vite for any frame number
 * Example: 1 -> "/phase14-frames/ezgif-frame-001.png"
 */
export const getPhase14FrameUrl = (frameNumber: number): string => {
  return `${phase14Config.frameDirectory}${getPhase14FrameFilename(frameNumber)}`;
};

// ============================================================================
// SCENE DEFINITIONS (6 NARRATIVE ZONES)
// ============================================================================

export interface Phase14Scene {
  id: number;
  theme: string;
  badge: string;
  scrollRange: [number, number]; // [startPct, endPct]
  primaryText: string;
  secondaryText: string;
  closingText?: string;
  accentColor: string;
  ambientGlow: string;
  textPosition: 'top' | 'center' | 'bottom';
}

export const PHASE14_SCENES: Phase14Scene[] = [
  {
    id: 1,
    theme: 'It is not about talking all day.',
    badge: 'PHASE 14 // 01 • PERSPECTIVE',
    scrollRange: [0.0, 0.14],
    primaryText: '“Talking every day doesn\'t mean talking 24/7.”',
    secondaryText: 'It\'s not about having all someone\'s time.',
    accentColor: '#94A3B8',
    ambientGlow:
      'radial-gradient(circle at 50% 30%, rgba(148, 163, 184, 0.12) 0%, rgba(10, 15, 25, 0.3) 60%, transparent 85%)',
    textPosition: 'top',
  },
  {
    id: 2,
    theme: 'A small place in someone\'s world.',
    badge: 'PHASE 14 // 02 • THE LITTLE THINGS',
    scrollRange: [0.14, 0.29],
    primaryText: '“Sometimes, you just want to share the little things.”',
    secondaryText: 'A random thought. Something funny. A moment from your day.',
    accentColor: '#93C5FD',
    ambientGlow:
      'radial-gradient(circle at 50% 35%, rgba(147, 197, 253, 0.15) 0%, rgba(15, 23, 42, 0.4) 60%, transparent 85%)',
    textPosition: 'top',
  },
  {
    id: 3,
    theme: 'Why daily conversations matter.',
    badge: 'PHASE 14 // 03 • THE QUIET PRESENCE',
    scrollRange: [0.29, 0.45],
    primaryText: '“Because, somewhere along the way…”',
    secondaryText: 'Someone can become a part of your little world.',
    accentColor: '#FDE68A',
    ambientGlow:
      'radial-gradient(circle at 50% 30%, rgba(253, 230, 138, 0.16) 0%, rgba(30, 27, 45, 0.4) 60%, transparent 85%)',
    textPosition: 'top',
  },
  {
    id: 4,
    theme: 'What care actually means.',
    badge: 'PHASE 14 // 04 • THE NATURE OF CARE',
    scrollRange: [0.45, 0.62],
    primaryText: '“Not ownership. Not an obligation.”',
    secondaryText: 'Just the happiness of knowing they\'re there.',
    accentColor: '#F472B6',
    ambientGlow:
      'radial-gradient(circle at 50% 30%, rgba(244, 114, 182, 0.15) 0%, rgba(35, 20, 35, 0.4) 60%, transparent 85%)',
    textPosition: 'top',
  },
  {
    id: 5,
    theme: 'A gentle reminder about dharma.',
    badge: 'PHASE 14 // 05 • DHARMA & RESPONSIBILITY',
    scrollRange: [0.62, 0.82],
    primaryText: '“There\'s something beautiful about making someone happy.”',
    secondaryText: 'And there\'s responsibility in the way we treat the people who care about us.',
    accentColor: '#FBBF24',
    ambientGlow:
      'radial-gradient(circle at 50% 35%, rgba(251, 191, 36, 0.16) 0%, rgba(30, 25, 20, 0.45) 60%, transparent 85%)',
    textPosition: 'top',
  },
  {
    id: 6,
    theme: 'A wish, not a demand.',
    badge: 'PHASE 14 // 06 • A SINCERE WISH',
    scrollRange: [0.82, 1.0],
    primaryText: '“If someone genuinely tries to bring happiness into your life…”',
    secondaryText: 'May we never take their kindness for granted.',
    closingText:
      '“May our words bring peace, our actions show respect, and our care never become a reason for someone to feel small.”',
    accentColor: '#38BDF8',
    ambientGlow:
      'radial-gradient(circle at 50% 40%, rgba(56, 189, 248, 0.18) 0%, rgba(15, 23, 42, 0.5) 60%, transparent 90%)',
    textPosition: 'center',
  },
];
