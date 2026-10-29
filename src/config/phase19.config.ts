// ============================================================================
// PHASE 19 CONFIGURATION: THE THINGS WE GIVE, THE THINGS WE SEEK
// ============================================================================
// A cinematic reflection on overthinking, overcare & understanding others
// Theme: "Before expecting understanding, learn to understand."
//
// Sequence:
// 1. Opening: Stillness & reflective questions
// 2. Part One: Chapter I - "When Care Becomes Too Much" (Video 1: GDAS1)
// 3. Part One Reflection: "Caring deeply is human... balance is wisdom"
// 4. Part Two: Chapter II - "What We Expect... And What We Give" (Video 2: GDAS2)
// 5. The Central Message: "Learn to give, too"
// 6. Final Thought Before Next Chapter: "No blame. No assumptions."
// ============================================================================

export interface Phase19Config {
  assets: {
    video1: string;
    video2: string;
  };
  opening: {
    statements: string[];
    holdDurationMs: number;
  };
  chapter1: {
    label: string;
    title: string;
    videoPath: string;
    thematicOverlays: string[];
    reflection: {
      line1: string;
      line2: string;
    };
  };
  chapter2: {
    label: string;
    title: string;
    videoPath: string;
    thematicOverlays: string[];
  };
  centralMessage: {
    eyebrow: string;
    sequentialLines: string[];
    finalThought: string;
  };
  finalScreen: {
    statement1: string;
    statement2: string;
    buttonPrompt: string;
  };
}

export const phase19Config: Phase19Config = {
  assets: {
    video1: '/videos/phase19-gdas1.mp4',
    video2: '/videos/phase19-gdas2.mp4',
  },

  opening: {
    statements: [
      '“SOMETIMES, WE FEEL TOO MUCH…”',
      '“…AND SOMETIMES, WE EXPECT TOO MUCH.”',
      '“BUT HAVE WE FIRST UNDERSTOOD WHAT IS HAPPENING WITHIN US?”',
    ],
    holdDurationMs: 3200,
  },

  chapter1: {
    label: 'CHAPTER I',
    title: 'WHEN CARE BECOMES TOO MUCH',
    videoPath: '/videos/phase19-gdas1.mp4',
    thematicOverlays: [
      'OVERTHINKING',
      'OVERSHARING',
      'OVERCARE',
      'OVERLOVE',
    ],
    reflection: {
      line1: 'CARING DEEPLY IS HUMAN.',
      line2: 'LEARNING HOW TO CARE WITHOUT LOSING OUR BALANCE IS WISDOM.',
    },
  },

  chapter2: {
    label: 'CHAPTER II',
    title: 'WHAT WE EXPECT… AND WHAT WE GIVE.',
    videoPath: '/videos/phase19-gdas2.mp4',
    thematicOverlays: [
      'EXPECTATIONS CAN HIDE UNMET NEEDS.',
      'UNDERSTANDING BEGINS WITH SELF-AWARENESS.',
      'WHAT WE HOPE TO RECEIVE, WE CAN ALSO LEARN TO GIVE.',
    ],
  },

  centralMessage: {
    eyebrow: 'MUTUAL CARE & PERSPECTIVE',
    sequentialLines: [
      'BEFORE ASKING FOR MORE UNDERSTANDING…',
      '…LET US LEARN TO UNDERSTAND.',
      'BEFORE EXPECTING PATIENCE…',
      '…LET US PRACTISE PATIENCE, TOO.',
    ],
    finalThought:
      'THE THINGS WE HOPE TO RECEIVE FROM OTHERS ARE ALSO THINGS WE CAN LEARN TO OFFER.',
  },

  finalScreen: {
    statement1: 'NO BLAME. NO ASSUMPTIONS. JUST A LITTLE MORE UNDERSTANDING.',
    statement2: 'SOME THINGS ARE BETTER UNDERSTOOD WITH AN OPEN HEART.',
    buttonPrompt: 'CONTINUE TO THE QUESTIONS',
  },
};
