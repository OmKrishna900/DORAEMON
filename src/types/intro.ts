export type IntroPhase =
  | 'INITIAL_DARKNESS'
  | 'TYPING'
  | 'HOLD_TEXT'
  | 'DISSOLVE_TEXT'
  | 'LOTUS_AWAKENING' // 0 - 3s
  | 'LOTUS_FORMATION' // 3 - 7s
  | 'LOTUS_REVEAL'    // 7 - 11s
  | 'LOTUS_MASTERPIECE' // 11 - 15s
  | 'COMPLETED';

export type ScreenState = 'INTRO' | 'NEXT_SCREEN';
