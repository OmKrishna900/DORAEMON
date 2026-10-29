// PHASE 12: THE FEELINGS I NEVER KNEW HOW TO EXPLAIN
// Narrative sections and scroll sequence configuration

export interface FeelingSection {
  id: number;
  badge: string;
  title: string;
  scrollRange: [number, number]; // [startPct, endPct]
  primaryMessage: string;
  secondaryMessage?: string;
  closingTag?: string;
  accentColor: string;
  ambientGlow: string;
  theme: 'warm' | 'twilight' | 'charcoal' | 'dawn' | 'peace';
}

export const FEELINGS_CONFIG = {
  totalFrames: 241,
  frameDirectory: '/scrolling-effect/',
  framePrefix: 'ezgif-frame-',
  frameExtension: '.png',
  frameWidth: 1280,
  frameHeight: 720,
  aspectRatio: 1280 / 720,
  trackHeightMultiplier: 5.5, // 550vh of smooth scrolling distance
} as const;

export const getFrameUrl = (frameIndex: number): string => {
  const clamped = Math.max(1, Math.min(FEELINGS_CONFIG.totalFrames, frameIndex));
  const padded = String(clamped).padStart(3, '0');
  return `${FEELINGS_CONFIG.frameDirectory}${FEELINGS_CONFIG.framePrefix}${padded}${FEELINGS_CONFIG.frameExtension}`;
};

export const FEELING_SECTIONS: FeelingSection[] = [
  {
    id: 1,
    badge: 'PHASE 12 // 01 • WHEN EVERYTHING FELT NORMAL',
    title: 'WHEN EVERYTHING FELT NORMAL',
    scrollRange: [0.0, 0.15],
    primaryMessage:
      '“Funny how some people slowly become such a normal part of your day... and then one day you realise how much their presence actually meant to you.”',
    secondaryMessage:
      'Before the silence, before the misunderstandings... there was just effortless time, quiet moonlight, and two people sharing normal days.',
    closingTag: 'A quiet memory from a familiar room',
    accentColor: '#FDE68A',
    ambientGlow:
      'radial-gradient(circle at 50% 50%, rgba(251, 191, 36, 0.12) 0%, rgba(30, 27, 75, 0.2) 60%, transparent 85%)',
    theme: 'warm',
  },
  {
    id: 2,
    badge: 'PHASE 12 // 02 • THE HAPPY PART',
    title: 'THE SIMPLE HAPPINESS',
    scrollRange: [0.15, 0.3],
    primaryMessage:
      '“There were so many little things that made me happy. Even the silly conversations and random jokes... things that probably looked normal from the outside, but meant something to me.”',
    secondaryMessage:
      'It was never all difficult. We had ordinary moments, unforced laughs, and days that felt complete just because we were talking.',
    closingTag: 'The comfort of uncomplicated laughter',
    accentColor: '#FBBF24',
    ambientGlow:
      'radial-gradient(circle at 50% 50%, rgba(245, 158, 11, 0.15) 0%, rgba(139, 92, 246, 0.15) 55%, transparent 85%)',
    theme: 'warm',
  },
  {
    id: 3,
    badge: 'PHASE 12 // 03 • A QUIET SHIFT',
    title: 'WHEN THINGS STARTED FEELING DIFFERENT',
    scrollRange: [0.3, 0.45],
    primaryMessage:
      '“I don\'t think I understood everything properly at the time. Sometimes I kept acting the same way without realising how it was making things feel for you.”',
    secondaryMessage:
      'I kept reaching out the same way, thinking staying consistent was enough, without seeing that the rhythm between us was already straining.',
    closingTag: 'The subtle distance we did not notice forming',
    accentColor: '#A78BFA',
    ambientGlow:
      'radial-gradient(circle at 50% 50%, rgba(167, 139, 250, 0.14) 0%, rgba(30, 41, 59, 0.25) 60%, transparent 85%)',
    theme: 'twilight',
  },
  {
    id: 4,
    badge: 'PHASE 12 // 04 • THE HEAVY REALIZATION',
    title: 'WHEN I STARTED FEELING IRRITATING',
    scrollRange: [0.45, 0.65],
    primaryMessage:
      '“Maybe the hardest part was realising that the way I was behaving wasn\'t making things better. I kept thinking about it, and honestly, I didn\'t always know how to explain what I was feeling either.”',
    secondaryMessage:
      '“I never wanted our conversations to become something tiring for you. But I also know that wanting something to be okay doesn\'t automatically make it okay.”',
    closingTag: 'Facing the friction with honest eyes',
    accentColor: '#818CF8',
    ambientGlow:
      'radial-gradient(circle at 50% 50%, rgba(99, 102, 241, 0.15) 0%, rgba(15, 23, 42, 0.4) 65%, transparent 90%)',
    theme: 'charcoal',
  },
  {
    id: 5,
    badge: 'PHASE 12 // 05 • THE UNSPOKEN WEIGHT',
    title: 'THE PART I COULDN\'T EXPLAIN',
    scrollRange: [0.65, 0.8],
    primaryMessage:
      '“Sometimes I had so much going on in my head, but when it came to explaining it properly, I just couldn\'t. And maybe instead of making things easier, I ended up making them more complicated.”',
    secondaryMessage:
      '“I know that my feelings don\'t cancel out yours. I can feel hurt too, but I still need to understand where I went wrong.”',
    closingTag: 'Taking accountability without defensiveness',
    accentColor: '#C084FC',
    ambientGlow:
      'radial-gradient(circle at 50% 50%, rgba(192, 132, 252, 0.14) 0%, rgba(17, 24, 39, 0.45) 60%, transparent 90%)',
    theme: 'charcoal',
  },
  {
    id: 6,
    badge: 'PHASE 12 // 06 • MOMENT OF CLARITY',
    title: 'WHAT I WISH I HAD UNDERSTOOD SOONER',
    scrollRange: [0.8, 0.92],
    primaryMessage:
      '“I wish I had understood sooner that caring about someone also means paying attention to how they feel around you. It\'s not just about what you mean to do. It\'s also about what the other person actually experiences.”',
    secondaryMessage:
      '“I can\'t undo every moment, and I can\'t promise to become perfect overnight. But I can be more aware of my behaviour and genuinely try to do better.”',
    closingTag: 'Learning that true respect includes space',
    accentColor: '#FDE047',
    ambientGlow:
      'radial-gradient(circle at 50% 50%, rgba(253, 224, 71, 0.12) 0%, rgba(79, 70, 229, 0.15) 60%, transparent 85%)',
    theme: 'dawn',
  },
  {
    id: 7,
    badge: 'PHASE 12 // 07 • THE FINAL THOUGHT',
    title: 'THE WORDS I WANTED TO LEAVE HERE',
    scrollRange: [0.92, 1.0],
    primaryMessage:
      '“I don\'t know what happens next, and I don\'t want to force an answer from you. I just wanted you to understand a little more of what I felt, what I got wrong, and why this friendship mattered to me.”',
    secondaryMessage:
      '“That\'s all I wanted to tell you, Hippo. Take your time.”',
    closingTag: 'No demands, no expectations. Just sincerity.',
    accentColor: '#FEF08A',
    ambientGlow:
      'radial-gradient(circle at 50% 50%, rgba(254, 240, 138, 0.14) 0%, rgba(30, 27, 75, 0.3) 60%, transparent 85%)',
    theme: 'peace',
  },
];
