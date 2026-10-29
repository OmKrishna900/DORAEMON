// ============================================================================
// PHASE 16 CONFIGURATION: THE CRYSTAL PUZZLE
// ============================================================================
// Centralized configuration for the interactive crystal image puzzle.
// Solved state unlocks access to Phase 17.
// ============================================================================

export interface Phase16Config {
  imagePath: string;
  fallbackImagePath: string;
  aspectRatio: number;
  gridCols: number;
  gridRows: number;
  totalPieces: number;
  openingLabel: string;
  openingHeadline: string;
  openingSupportingText: string;
  startButtonLabel: string;
  instructionText: string;
  completionHeadline: string;
  completionSupportingText: string;
  continueButtonLabel: string;
  storageKey: string;
  colors: {
    background: string;
    crystalBorder: string;
    crystalGlow: string;
    crystalHighlight: string;
    accent: string;
    accentSecondary: string;
    solvedGleam: string;
  };
}

export const phase16Config: Phase16Config = {
  imagePath: '/images/phase16-puzzle.png',
  fallbackImagePath: '/phase16-puzzle.png',
  aspectRatio: 508 / 1024, // Matches 508x1024 portrait photo
  gridCols: 3,
  gridRows: 4, // 12 pieces: 3 cols x 4 rows fits ~1:2 portrait aspect ratio
  totalPieces: 12,
  openingLabel: 'PHASE 16 · THE CHALLENGE',
  openingHeadline: '“Some things are worth putting together.”',
  openingSupportingText:
    'Take a moment. Look closely. Every piece has its place, and the picture becomes clearer one piece at a time.',
  startButtonLabel: 'Begin the Puzzle',
  instructionText:
    'Tap two pieces to swap their positions, or drag and drop to assemble the crystal memory.',
  completionHeadline: '“Every piece found its place.”',
  completionSupportingText:
    'You put it all together. You\'re ready for what\'s next.',
  continueButtonLabel: 'Continue to Phase 17 →',
  storageKey: 'phase17_unlocked',
  colors: {
    background: '#03050C',
    crystalBorder: 'rgba(186, 230, 253, 0.32)',
    crystalGlow: 'rgba(147, 197, 253, 0.45)',
    crystalHighlight: '#E0F2FE',
    accent: '#38BDF8',
    accentSecondary: '#818CF8',
    solvedGleam: '#67E8F9',
  },
};
