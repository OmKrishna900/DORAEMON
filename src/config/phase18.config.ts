// ============================================================================
// PHASE 18 CONFIGURATION: THE DIVINE PAUSE
// ============================================================================
// A cinematic journey through Krishna's wisdom, blessings & the restless mind
// 1. Opening Chapter ("Before we begin...")
// 2. The Divine Reveal (Lord Krishna & Sri Sri Radha Krishna Darshan)
// 3. A Moment of Prayer (Govindam Adi-Purusham audio to natural completion)
// 4. The Restless Mind (Cinematic video reveal & philosophical text)
// 5. The Wisdom (Bhagavad Gita 6.35 on mastering the wandering mind)
// 6. The Gentle Pause (Preparing for the personal questions in Phase 19)
// ============================================================================

export interface Phase18Config {
  assets: {
    krishnaImage: string;
    prayerAudio: string;
    restlessMindVideo: string;
  };
  opening: {
    statements: string[];
    holdDurationMs: number;
  };
  darshan: {
    prayers: string[];
  };
  audioScene: {
    title: string;
    subtitle: string;
    mantraText: string;
  };
  restlessMind: {
    statements: {
      headline: string;
      description: string;
      reflectionPart1: string;
      reflectionPart2: string;
    };
  };
  wisdom: {
    statements: string[];
    gitaVerse: {
      sanskrit: string;
      citation: string;
      translation: string;
    };
    concludingLines: string[];
  };
  finalPause: {
    eyebrow: string;
    title: string;
    description: string;
    actionPrompt: string;
  };
}

export const phase18Config: Phase18Config = {
  assets: {
    krishnaImage: '/images/phase18-krishna.jpg',
    prayerAudio: '/audio/phase18-prayer.mp3',
    restlessMindVideo: '/videos/phase18-restless-mind.mp4',
  },

  opening: {
    statements: [
      '“BEFORE WE BEGIN…”',
      '“LET US FIRST SEEK THE BLESSINGS OF THE SUPREME LORD.”',
      '“BECAUSE SOME CONVERSATIONS DESERVE TO BEGIN WITH A PRAYER.”',
    ],
    holdDurationMs: 3400,
  },

  darshan: {
    prayers: [
      '“O SUPREME LORD, PLEASE GUIDE THIS MOMENT.”',
      '“LET ME SPEAK WITH HONESTY, LISTEN WITH PATIENCE, AND ACCEPT WHAT I CANNOT CONTROL.”',
    ],
  },

  audioScene: {
    title: 'A MOMENT TO SEEK HIS BLESSINGS',
    subtitle: 'Govindam Ādi-Puruṣaṁ Tam Ahaṁ Bhajāmi',
    mantraText: 'May purity of thought, clarity of voice, and peace of heart guide our path.',
  },

  restlessMind: {
    statements: {
      headline: 'THE MIND…',
      description: 'RESTLESS. WANDERING. ALWAYS PULLING US IN DIFFERENT DIRECTIONS.',
      reflectionPart1: 'SOMETIMES, THE HARDEST BATTLE IS NOT OUTSIDE US…',
      reflectionPart2: '…BUT WITHIN OUR OWN MINDS.',
    },
  },

  wisdom: {
    statements: [
      'A RESTLESS MIND CAN MAKE EVEN A SIMPLE MOMENT FEEL COMPLICATED.',
      'IT CAN PULL US TOWARD FEAR, CONFUSION, EXPECTATIONS, AND DOUBT.',
      'BUT WISDOM BEGINS WHEN WE LEARN TO OBSERVE THE MIND, RATHER THAN LETTING EVERY THOUGHT CONTROL US.',
    ],
    gitaVerse: {
      sanskrit:
        'asaṁśayaṁ mahā-bāho mano durnigrahaṁ calam\nabhyāsena tu kaunteya vairāgyeṇa ca gṛhyate',
      citation: 'Bhagavad Gītā 6.35',
      translation:
        '“O mighty-armed son of Kunti, without doubt the mind is restless and difficult to curb, but by continuous practice and detachment, it can be mastered.”',
    },
    concludingLines: [
      'When the mind calms, we stop reacting to every phantom fear.',
      'We begin to listen. We begin to understand.',
    ],
  },

  finalPause: {
    eyebrow: 'THE SACRED CALM',
    title: 'With A Quiet Heart & An Open Mind…',
    description:
      'Having paused to remember what is pure, eternal, and true, I feel ready to ask you a few honest questions with sincerity, care, and no expectations.',
    actionPrompt: 'PROCEED TO THE QUESTIONS',
  },
};
