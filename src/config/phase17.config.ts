// ============================================================================
// PHASE 17 CONFIGURATION: THE NICKNAMES, THE POSTCARD & THE LETTER
// ============================================================================
// A three-part emotional journey:
// 1. Playful sequence of 16 personal nicknames
// 2. Vintage sealed postal card invitation
// 3. Real-time typewriter handwritten letter with exclusive soundtrack
// ============================================================================

export interface Phase17Config {
  audioPath: string;
  fallbackAudioPath: string;
  nicknames: string[];
  nicknameDisplayDurationMs: number;
  postcard: {
    heading: string;
    sender: string;
    recipient: string;
    invitation: string;
    supporting: string;
    prompt: string;
  };
  letter: {
    openingReflection: string[];
    greeting: string;
    paragraphs: string[];
    highlightParagraphIndex: number;
    closingLines: string[];
    signOff: string;
    signature: string;
  };
  typewriter: {
    baseCharDelayMs: number;
    punctuationDelayMs: number;
    paragraphDelayMs: number;
  };
}

export const phase17Config: Phase17Config = {
  audioPath: '/audio/phase17-letter.mp3',
  fallbackAudioPath: '/phase17-letter.mp3',

  // 16 exact nicknames in exact chronological order
  nicknames: [
    'hippopotamus',
    'hathi',
    'chotimon',
    'pagli',
    'bhondu',
    'bheguni',
    'cheguni',
    'teluni',
    'meluni',
    'chamkendini',
    'bambolino',
    'tambolino',
    'hagmagdola chagmagbola',
    'pagal',
    'bandariya',
    'doraemon',
  ],

  nicknameDisplayDurationMs: 1800,

  postcard: {
    heading: 'A LITTLE NOTE, FROM ME TO YOU',
    sender: 'From: Om Krishna',
    recipient: 'To: Someone who means a lot',
    invitation: '“Want to know why I\'m doing all this?”',
    supporting: 'There\'s something I\'ve been wanting to tell you.',
    prompt: 'Tap to open your letter',
  },

  letter: {
    openingReflection: [
      '“When a friendship reaches its final chapter, make one last effort. If the person still matters to your heart, give it your all, so you never regret not trying.',
      'If you revive the bond, cherish it. If you lose it, accept it. Either way, leave with no regrets. Because sometimes, you either win back the person you never wanted to lose, or you finally find the strength to accept life without them.”',
    ],
    greeting: 'Hey, hippopotamus,',
    paragraphs: [
      'You probably know by now that I don\'t do things like this without a reason. Honestly, there\'s a lot I\'ve been keeping inside because sometimes I don\'t know how to explain what I feel without making everything complicated.',
      'The truth is, I don\'t want to lose you.',
      'Out of all the memories I have from Bhadrak, you became one of the most special ones. So much of that time feels difficult to look back on, but somehow, knowing you gave me memories I still want to hold on to.',
      'Maybe that\'s why I care so much.',
      'I know talking every day doesn\'t mean talking twenty-four hours a day. I understand that you have your own life, your own work, your own moods, and your own limits. I\'m not asking you to be available every moment.',
      'But sometimes, I miss the way things used to feel between us.',
      'I miss the version of our friendship where I felt that you genuinely cared about what I had to say. I miss being able to share random thoughts, little things that happened during my day, and things that might not seem important to anyone else.',
      'And when I hear things like, “Tu zyada bolta hai,” or that I\'m irritating or that I overshare, I won\'t lie—it hurts.',
      'Maybe you don\'t always mean it the way I understand it. Maybe sometimes I\'m talking too much without realizing it. I can accept that, and I know I also have things I need to improve.',
      'But when those words come from someone who matters so much to me, I start wondering whether my presence has become something you would rather avoid.',
      'Sometimes it feels like you can talk comfortably with everyone else, but when it comes to me, even a simple conversation feels difficult. I don\'t know if that\'s really how you feel, or if I\'m misunderstanding things. That\'s exactly why I want to ask you instead of assuming.',
      'I know I\'m not someone who can easily talk to everyone. I don\'t open up to every person I meet. When I become comfortable with someone, I naturally want to share more of my little world with them.',
      'And somewhere along the way, you became a part of that world.',
      'Maybe that\'s why the distance feels different to me. It\'s not about counting messages or expecting you to reply instantly. It\'s about missing a connection that once felt natural.',
      'You often talk about limits, and I understand that boundaries are important. I don\'t want either of us to feel uncomfortable or pressured.',
      'I just hope we can understand the difference between healthy boundaries and the small things that can slowly hurt a friendship—like speaking in anger, being unnecessarily harsh, or making someone feel that their care is a burden.',
      'I want both of us to grow. If I\'m being too much sometimes, please tell me honestly. I\'ll try to understand and improve. But I hope we can talk about it with kindness instead of letting misunderstandings quietly create distance between us.',
      'I don\'t expect you to be perfect, and I\'m not perfect either. I just want us to be honest enough to tell each other when something feels wrong.',
      'And if something has changed for you, please tell me. If something I do irritates you, help me understand it. If you need more space, you can tell me that too. I\'d rather understand the truth than keep guessing what is happening.',
      'I\'m writing all of this because you matter to me, not because you owe me a particular answer.',
      'I can\'t control how another person feels, and I don\'t want to. I can only explain what is happening inside me and hope that you\'ll understand where I\'m coming from.',
      'I still value the memories we\'ve made. I still care about the friendship we\'ve had. And if there is something we can understand, improve, or make better between us, I\'d genuinely like to try.',
      'I don\'t need every moment of your time. I just miss feeling that there\'s still a little place for me in your world, too.',
      'So, please, whenever you\'re comfortable, tell me honestly what you feel. I\'ll listen.',
      'No pressure to give me a perfect answer. I just want us to understand each other a little better.',
    ],
    highlightParagraphIndex: 22, // Index of "I don't need every moment of your time..."
    closingLines: [
      'So, please, whenever you\'re comfortable, tell me honestly what you feel. I\'ll listen.',
      'No pressure to give me a perfect answer. I just want us to understand each other a little better.',
    ],
    signOff: 'From,',
    signature: 'Om Krishna',
  },

  typewriter: {
    baseCharDelayMs: 24, // Fast and fluid reading pace
    punctuationDelayMs: 140, // Thoughtful pause at punctuation
    paragraphDelayMs: 380, // Natural pause between paragraphs
  },
};
