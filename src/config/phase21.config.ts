// ============================================================================
// PHASE 21 CONFIGURATION: THE FINAL CHAPTER
// “FROM KRISHNA'S BLESSINGS… BACK TO KRISHNA”
// ============================================================================

export interface Phase21Config {
  assets: {
    krishnaVideo: string;
    krishnaFallbackImage: string;
  };
  openingVideoLines: string[];
  transitionLines: string[];
  firstLetterPassages: {
    text: string;
    label?: string;
    isKeyPause?: boolean;
    isConclusion?: boolean;
  }[];
  oneLineMessage: {
    part1: string;
    part2: string;
    fullThought: string;
  };
  finalLetterPassages: {
    text: string;
    label?: string;
    isQuote?: boolean;
    quoteSecondary?: string;
    isPromise?: boolean;
    isPeak?: boolean;
  }[];
  finalWebsiteFarewell: {
    statements: string[];
    signatureIntro: string;
    signatureName: string;
  };
  veryLastScreen: {
    blessing: string;
    future1: string;
    future2: string;
    storyEnds: string;
    wishesRemain: string;
    radheRadhe: string;
  };
}

export const phase21Config: Phase21Config = {
  assets: {
    krishnaVideo: '/videos/phase21-krishna-final.mp4',
    krishnaFallbackImage: '/images/phase18-krishna.jpg',
  },

  // 1. OPENING — RETURN TO THE SUPREME PERSONALITY OF GODHEAD
  openingVideoLines: [
    '“EVERY JOURNEY BEGINS SOMEWHERE…”',
    '“OURS BEGAN WITH A PRAYER.”',
    '“AND BEFORE THESE WORDS COME TO AN END…”',
    '“I WISH TO LEAVE EVERYTHING IN THE HANDS OF THE ONE WHO KNOWS EVERY HEART.”',
    '“THE SUPREME PERSONALITY OF GODHEAD…”',
    '“LORD SHRI KRISHNA.”',
  ],

  // 2. THE TRANSITION — WHEN WORDS BECOME QUIET
  transitionLines: [
    '“AND NOW…”',
    '“THE QUESTIONS HAVE ENDED.”',
    '“THE CHOICES HAVE BEEN OFFERED.”',
    '“THE WORDS I WANTED TO SAY… HAVE BEEN SAID.”',
    '“WHAT HAPPENS NEXT IS NOT MINE ALONE TO DECIDE.”',
    '“SO, FOR THE LAST TIME…”',
    '“LET ME SPEAK FROM MY HEART.”',
  ],

  // 3. THE FIRST LETTER — “I REMEMBER WHEN…”
  firstLetterPassages: [
    {
      text: '“From conversations that once overflowed with messages… to conversations that sometimes end with a ‘seen.’”',
      label: 'MEMORIES OF CLOSENESS',
    },
    {
      text: '“From replying to every little thing… to the quiet spaces where words used to be.”',
      label: 'THE QUIET SPACES',
    },
    {
      text: '“From feeling like someone’s priority… to wondering where I fit in their life.”',
      label: 'THE SHIFT',
    },
    {
      text: '“From wanting to take care of someone who had not always received the care they deserved… to wondering whether my own care had started to feel overwhelming.”',
      label: 'THE QUESTION OF CARE',
    },
    {
      text: '“For a month, our conversations brought me a kind of happiness I had genuinely missed. And somewhere along the way, the person I felt so close to began to feel distant—almost like a stranger.”',
      label: 'A SUDDEN DISTANCE',
    },
    {
      text: '“We went from silly conversations and childish little moments… to a silence that made me think about how much things can change.”',
      label: 'THE WEIGHT OF SILENCE',
    },
    {
      text: '“I still remember the happiness I felt when I realised that you considered me someone close to you. That meant more to me than I probably ever managed to explain.”',
      label: 'WHAT IT MEANT TO ME',
    },
    {
      text: '“And perhaps the part that hurt most was not simply that things changed…”',
      label: 'THE UNANSWERED HURT',
    },
    {
      text: '“It was that I could no longer tell whether the closeness I treasured still felt the same to you.”',
      label: 'THE UNCERTAINTY',
    },
    {
      text: '“Maybe I cared too intensely. Maybe my expectations became too much. Maybe we both experienced this friendship differently.”',
      label: 'THE PAUSE',
      isKeyPause: true,
    },
    {
      text: '“I cannot decide what you felt, and I do not want to speak on your behalf.”',
      label: 'RESPECTING YOUR TRUTH',
    },
    {
      text: '“But I can tell you what was true for me…”',
      label: 'WHAT WAS TRUE FOR ME',
    },
    {
      text: '“You were never just another conversation on my screen, Jyotishree. For a while, you became someone whose little messages could brighten an ordinary day.”',
      label: 'LETTER CONCLUSION',
      isConclusion: true,
    },
  ],

  // 4. THE ONE-LINE MESSAGE — A THOUGHT THAT STAYS
  oneLineMessage: {
    part1: '“SOME PEOPLE ENTER OUR LIVES…”',
    part2: '“…HOPING TO BE MORE THAN A PASSING MOMENT.”',
    fullThought:
      '“Some people quietly hope to become a lasting part of someone\'s life. And when that doesn\'t happen, they learn that caring deeply also means respecting what the other person can give.”',
  },

  // 5. THE FINAL LETTER — “NO MATTER WHAT, YOU WERE DEAR TO ME”
  finalLetterPassages: [
    {
      text: '“AND NO MATTER HOW THIS STORY ENDS…”',
      label: 'LOOKING BACK',
    },
    {
      text: '“THERE IS ONE THING I DON\'T WANT TO END WITH BITTERNESS.”',
      label: 'WITHOUT BITTERNESS',
    },
    {
      text: '“Jyotishree, no matter how distant things have become, or how differently we may see our friendship today, you will always be someone I remember with affection.”',
      label: 'ALWAYS REMEMBERED',
    },
    {
      text: '“You will still be my Chotimon, my Doraemon, and my Hippopotamus—the silly names attached to silly jokes, little memories, and moments that once made an ordinary day feel special.”',
      label: 'THE NICKNAMES',
    },
    {
      text: '“I cannot ask you to feel the same way I do. I cannot decide what place I should have in your life. And I don\'t want you to stay close to me out of guilt, obligation, or fear of hurting me.”',
      label: 'FREE FROM OBLIGATION',
    },
    {
      text: '“But if life ever feels heavy, and you genuinely want someone to listen, you can reach out to me. You do not have to pretend to be cheerful, find the perfect words, or explain everything at once.”',
      label: 'AN OPEN DOOR',
    },
    {
      text: '“You once became a reason for my happiness during a difficult stretch of ordinary days. And if I can ever offer you a little kindness in return, I would be glad to do so.”',
      label: 'A LITTLE KINDNESS',
    },
    {
      text: '“WHEN LIFE IS BEAUTIFUL, WE OFTEN RUN TOWARD THE PEOPLE WE LOVE.”',
      quoteSecondary:
        '“WHEN LIFE FEELS HEAVY, SOMETIMES WE NEED THE PEOPLE WHO CAN OFFER US LOVE WITHOUT JUDGEMENT.”',
      label: 'THE REFLECTION',
      isQuote: true,
    },
    {
      text: '“I hope that, whatever happens between us, you never feel that you have to hide your difficult days from everyone.”',
      label: 'NEVER HIDE',
    },
    {
      text: '“You deserve kindness, patience, understanding, and friendships in which you can feel comfortable being yourself.”',
      label: 'WHAT YOU DESERVE',
    },
    {
      text: '“And I hope I learn to offer those things more thoughtfully, too—not just through words, but through my actions.”',
      label: 'LEARNING IN RETURN',
    },
    {
      text: '“If we ever find our way back to a friendship, I hope it will be calmer, healthier, and more comfortable for both of us. Not a return to exactly how things were, but a chance to build something better.”',
      label: 'THE FINAL PROMISE',
      isPromise: true,
    },
    {
      text: '“And if our paths become different, I will still be grateful that, for a little while, they crossed.”',
      label: 'GRATEFUL FOR OUR PATHS',
      isPeak: true,
    },
  ],

  // 6. THE FINAL MESSAGE — A BEAUTIFUL GOODBYE TO THE WEBSITE
  finalWebsiteFarewell: {
    statements: [
      '“THIS WEBSITE WAS MY WAY OF SAYING THE THINGS I COULDN\'T ALWAYS SAY WELL.”',
      '“EVERY PAGE CARRIED A LITTLE OF MY THOUGHT, MY HOPE, AND MY HEART.”',
      '“But a website can express my feelings. It cannot decide yours.”',
      '“So take care of yourself, Jyotishree. Keep smiling when you can, give yourself patience when you need it, and never feel that you have to answer me before you are ready.”',
      '“Thank you for the conversations, the laughter, the nicknames, and the little moments that became memories for me.”',
      '“Whatever tomorrow brings, I hope it brings you peace.”',
    ],
    signatureIntro: '“WITH WARMTH, PRAYERS, AND A HEART THAT WISHES YOU WELL…”',
    signatureName: '— Om Krishna Malla',
  },

  // 7. THE VERY LAST SCREEN — END WHERE WE BEGAN
  veryLastScreen: {
    blessing: '“KRISHNA\'S BLESSINGS BE WITH YOU.”',
    future1: '“WHATEVER THE FUTURE HOLDS…”',
    future2: '“MAY IT BRING BOTH OF US WISDOM, PEACE, AND KINDNESS.”',
    storyEnds: '“THE STORY ENDS HERE.”',
    wishesRemain: '“BUT THE GOOD WISHES REMAIN.”',
    radheRadhe: '“RADHE RADHE.”',
  },
};
