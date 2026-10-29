// PHASE 13: THE SATURATION POINT
// Narrative zones and 211-frame scroll sequence configuration

export interface SaturationZone {
  id: number;
  badge: string;
  title: string;
  scrollRange: [number, number]; // [startPct, endPct]
  passages: string[];
  takeaway?: string;
  accentColor: string;
  ambientGlow: string;
  isCentralZone?: boolean;
}

export const PHASE13_CONFIG = {
  totalFrames: 211,
  frameDirectory: '/phase13-frames/',
  framePrefix: 'ezgif-frame-',
  frameExtension: '.png',
  frameWidth: 1280,
  frameHeight: 720,
  aspectRatio: 1280 / 720,
  trackHeightMultiplier: 4.8, // 480vh of smooth scrolling distance
} as const;

export const getPhase13FrameUrl = (frameIndex: number): string => {
  const clamped = Math.max(1, Math.min(PHASE13_CONFIG.totalFrames, frameIndex));
  const padded = String(clamped).padStart(3, '0');
  return `${PHASE13_CONFIG.frameDirectory}${PHASE13_CONFIG.framePrefix}${padded}${PHASE13_CONFIG.frameExtension}`;
};

export const SATURATION_ZONES: SaturationZone[] = [
  {
    id: 1,
    badge: 'PHASE 13 // 01 • THE SUDDEN DISTANCE',
    title: "I DON'T UNDERSTAND WHEN IT CHANGED",
    scrollRange: [0.0, 0.15],
    passages: [
      '“I still don\'t understand when everything changed.”',
      'Like… how does a person go from being happy to have you around to making you feel like your presence is too much?',
      'I am not saying everything was perfect before. But at least, at one point, I genuinely felt that I mattered to you.',
    ],
    takeaway: 'Two lights that once shared the same quiet warmth',
    accentColor: '#D7A56D',
    ambientGlow:
      'radial-gradient(circle at 50% 50%, rgba(215, 165, 109, 0.14) 0%, rgba(21, 26, 40, 0.25) 55%, transparent 85%)',
  },
  {
    id: 2,
    badge: 'PHASE 13 // 02 • THE ATTACHMENT',
    title: 'I THOUGHT WE WERE CLOSE',
    scrollRange: [0.15, 0.3],
    passages: [
      '“I considered you someone close to me. Not just another person I talk to whenever I feel like it.”',
      'I cared. I got attached. I thought you cared about having me around too.',
      'And maybe that\'s where it hurts… because when you consider someone close, you don\'t expect to suddenly feel like an irritation in their life.',
    ],
    takeaway: 'The quiet ache of discovering you were easy to pull away from',
    accentColor: '#93C5FD',
    ambientGlow:
      'radial-gradient(circle at 50% 50%, rgba(147, 197, 253, 0.12) 0%, rgba(16, 17, 22, 0.35) 60%, transparent 85%)',
  },
  {
    id: 3,
    badge: 'PHASE 13 // 03 • THE HESITATION',
    title: 'AND THEN, SUDDENLY…',
    scrollRange: [0.3, 0.45],
    passages: [
      '“Then suddenly, everything started feeling different.”',
      'The same person I used to feel comfortable with started making me question whether I should even talk.',
      'Now I keep thinking before saying anything. Should I message? Will I irritate you again? Am I crossing some limit without even realising it?',
      'Honestly, I hate that I have started thinking like this.',
    ],
    takeaway: 'When comfortable words turn into careful hesitation',
    accentColor: '#F472B6',
    ambientGlow:
      'radial-gradient(circle at 50% 50%, rgba(73, 43, 53, 0.35) 0%, rgba(21, 26, 40, 0.4) 60%, transparent 90%)',
  },
  {
    id: 4,
    badge: 'PHASE 13 // 04 • THE CENTRAL QUESTION',
    title: 'THIS SATURATION POINT THING',
    scrollRange: [0.45, 0.65],
    isCentralZone: true,
    passages: [
      '“You keep talking about a saturation point. And honestly, I am trying to understand what you mean.”',
      'I know people get tired. I know anyone can need space, and I am not saying someone has to keep talking all the time.',
      'But sometimes I feel like we are treating every little bit of care as if there is a limit that must not be crossed.',
      'If we always stop at the point where everything is just average, how will anything ever become something really special?',
      'For me, the best relationships aren\'t built by counting every message or measuring every bit of care. It\'s the extra effort. The small things. The feeling that someone actually wants you around.',
      'And I think that\'s what I miss. I am not asking you to ignore your limits. I just wish I understood when my care started feeling like too much.',
    ],
    takeaway: 'When genuine care is treated like a debt that exceeded its budget',
    accentColor: '#FB7185',
    ambientGlow:
      'radial-gradient(circle at 50% 50%, rgba(244, 63, 94, 0.16) 0%, rgba(73, 43, 53, 0.45) 55%, transparent 90%)',
  },
  {
    id: 5,
    badge: 'PHASE 13 // 05 • THE MEMORY OF BEING WANTED',
    title: 'WHAT HURTS THE MOST',
    scrollRange: [0.65, 0.82],
    passages: [
      '“You know what hurts? It\'s not just that things have changed.”',
      'It\'s that I remember a time when I genuinely felt wanted, and now I don\'t know what I am supposed to feel.',
      'Maybe you don\'t see it the same way. Maybe there are things I haven\'t understood. I know I have my own mistakes too.',
      'But from where I stand, it feels like I went from being someone you were happy to have around to someone whose presence you sometimes can\'t stand.',
      'And I honestly don\'t know how to make sense of that.',
    ],
    takeaway: 'Remembering when closeness was natural makes distance heavier',
    accentColor: '#C084FC',
    ambientGlow:
      'radial-gradient(circle at 50% 50%, rgba(192, 132, 252, 0.14) 0%, rgba(16, 17, 22, 0.4) 60%, transparent 90%)',
  },
  {
    id: 6,
    badge: 'PHASE 13 // 06 • HONESTY OVER PRETENSE',
    title: 'I JUST WANTED TO UNDERSTAND',
    scrollRange: [0.82, 1.0],
    passages: [
      '“I am hurt, yes. And sometimes I get irritated too, because I genuinely don\'t understand how things reached this point.”',
      'I keep looking back, trying to figure out what changed and when it happened. Maybe I won\'t understand everything right now.',
      'But I know that what once felt close doesn\'t feel the same anymore.',
      'And for someone who actually cared, that change is not something you can just pretend doesn\'t hurt.',
    ],
    takeaway: 'No pretense, no blame. Just the truth of having cared.',
    accentColor: '#FDE68A',
    ambientGlow:
      'radial-gradient(circle at 50% 50%, rgba(253, 230, 138, 0.14) 0%, rgba(215, 165, 109, 0.12) 50%, transparent 85%)',
  },
];
