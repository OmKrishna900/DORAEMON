// ============================================================================
// PHASE 20 CONFIGURATION: THE CHOICE THAT MATTERS
// ============================================================================
// Three Paths. One Honest Conversation.
//
// 1. Opening: The Moment of Truth
// 2. Choice Chamber: The 3 interactive dimensional path cards
// 3. Personal Message: "Before you decide..."
// 4. Decision Interaction & Confirmation
// ============================================================================

export type PathId = 'PATH_1' | 'PATH_2' | 'PATH_3';

export interface PathConfig {
  id: PathId;
  number: string;
  title: string;
  subtitle: string;
  tagline: string;
  themeColor: {
    primary: string;
    secondary: string;
    border: string;
    glow: string;
    bgGradient: string;
  };
  revealHeading: string;
  revealSubtitle: string;
  paragraphs: string[];
  boldPrompt: string;
  buttonLabel: string;
  buttonSubtext?: string;
  confirmationMessage: string;
}

export interface Phase20Config {
  audio: {
    letterSong: string;
  };
  opening: {
    statements: string[];
    holdDurationMs: number;
    chamberHeading: string;
    chamberSubheading: string;
  };
  personalMessage: {
    heading: string;
    paragraphs: string[];
    boldEmphasis: string;
    closingPrompt: string;
    signOff: string;
  };
  decisionArea: {
    heading: string;
    subheading: string;
    confirmButtonText: string;
    changeButtonText: string;
  };
  paths: Record<PathId, PathConfig>;
}

export const phase20Config: Phase20Config = {
  audio: {
    letterSong: '/audio/phase20-letter.mp3',
  },
  opening: {
    statements: [
      '“AFTER EVERYTHING I HAVE SHARED…”',
      '“THERE IS JUST ONE THING LEFT.”',
      '“I WANT TO KNOW WHAT YOU WANT FOR US.”',
    ],
    holdDurationMs: 3200,
    chamberHeading: 'THREE POSSIBLE PATHS.',
    chamberSubheading: 'You don\'t have to choose what I want. Choose what feels honest to you.',
  },

  personalMessage: {
    heading: 'BEFORE YOU DECIDE…',
    paragraphs: [
      'Jyotishree, please take a little time to think about these options.',
      'I have put a lot of thought into this website, and I had imagined doing something special for your birthday, too. That is one reason this means so much to me. I wanted to create something personal, something that could express the things I often struggle to put into words.',
      'I still hope we can understand each other again. I still hope we can laugh at our silly jokes, talk honestly, and build a friendship that feels comfortable for both of us.',
      'If you choose the second path, I will be genuinely happy to try again with you. I won\'t expect everything to change instantly, and I know that rebuilding trust takes time and effort from both people.',
      'But please don\'t choose it only because you feel bad for me, because I worked hard on this, or because you are worried about how I might feel. I want your answer to be honest. If we begin again, I want it to be because we both want to—not because either of us feels trapped.',
      'Whatever you decide, I hope we can treat each other with kindness.',
    ],
    boldEmphasis:
      'But more than the website, the birthday plans, or all the effort behind them, I don\'t want to lose a friendship that has genuinely meant so much to me. Please choose carefully, not because one option is perfect, but because your honest feelings matter.',
    closingPrompt: 'I\'M READY TO LISTEN.',
    signOff: '— Om Krishna',
  },

  decisionArea: {
    heading: 'SO, WHICH PATH FEELS RIGHT TO YOU?',
    subheading: 'Take your time. You can review each path\'s explanation before confirming.',
    confirmButtonText: 'CONFIRM MY CHOICE',
    changeButtonText: 'CHANGE OR REVIEW CHOICE',
  },

  paths: {
    PATH_1: {
      id: 'PATH_1',
      number: '01',
      title: 'THE FRIENDSHIP AS IT IS',
      subtitle: '“We can remain friends, even if things are different now.”',
      tagline: 'Quiet, calm, and honest normality.',
      themeColor: {
        primary: '#38BDF8',
        secondary: '#0284C7',
        border: 'rgba(56, 189, 248, 0.4)',
        glow: 'rgba(56, 189, 248, 0.25)',
        bgGradient: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95), rgba(8, 47, 73, 0.5))',
      },
      revealHeading: 'WE CAN KEEP THINGS NORMAL.',
      revealSubtitle:
        'We can continue our friendship as it is now, without trying to return to how things used to be.',
      paragraphs: [
        'There\'s something I want you to understand about me. When I consider someone close to my heart, being around them as though they were just another ordinary person can be difficult for me.',
        'I can talk normally, but sometimes I have to hold back things I would naturally want to share. I may stop myself from saying something, expressing how I feel, or talking the way I once did. From the outside, it might look like everything is fine. Inside, it can feel as though I am constantly reminding myself that things are different now.',
        'That is why this kind of normality can hurt me. Not because you owe me the friendship we once had, but because the closeness meant something real to me.',
        'Still, if this is the kind of friendship you genuinely feel comfortable having, I will respect your choice. I would rather understand where we stand than keep guessing.',
      ],
      boldPrompt:
        'Would you prefer that we continue our friendship as it is today, without trying to rebuild the closeness we once shared?',
      buttonLabel: 'THIS IS THE FRIENDSHIP I PREFER',
      confirmationMessage:
        'Thank you for being honest. I understand that you would prefer to keep our friendship as it is.',
    },

    PATH_2: {
      id: 'PATH_2',
      number: '02',
      title: 'A NEW BEGINNING',
      subtitle: '“Let\'s understand each other again, one honest conversation at a time.”',
      tagline: 'Warmth, hope, and mutual growth.',
      themeColor: {
        primary: '#F59E0B',
        secondary: '#D97706',
        border: 'rgba(251, 191, 36, 0.55)',
        glow: 'rgba(245, 158, 11, 0.35)',
        bgGradient: 'linear-gradient(135deg, rgba(30, 27, 75, 0.95), rgba(69, 26, 3, 0.6))',
      },
      revealHeading: 'WHAT IF WE TRIED AGAIN?',
      revealSubtitle: 'One step at a time. With honesty, patience, and room for both of us to grow.',
      paragraphs: [
        'Jyotishree, what if we stopped carrying every old misunderstanding into every new conversation and gave ourselves a chance to understand each other again?',
        'I don\'t expect us to forget everything overnight. I know that some things hurt me, and there may be things I did that irritated you, exhausted you, or made our friendship difficult. We don\'t have to pretend those things never happened.',
        'Instead, what if we talked about them honestly?',
        'I want to understand the things that bother you, the habits I need to improve, and the moments when my way of expressing care becomes too much. I want to learn to listen without immediately defending myself. If something hurts you, I want you to feel comfortable telling me rather than keeping it inside until it becomes another misunderstanding.',
        'And I hope we can make space for my feelings, too. I don\'t need you to agree with everything I say. I just hope we can speak to each other with kindness, even when we disagree.',
        'I miss the natural conversations, the silly nicknames, the little moments, and the version of our friendship in which talking to each other felt easy. I miss calling you Doraemon, Chhoti Bachchi, and all those ridiculous names that somehow became part of our little world.',
        'You were one of the reasons I had such a happy time, and I will always value that. I don\'t want to pretend those memories meant nothing just because things became difficult.',
        'I also know that neither of us can go backward and become exactly who we were before. Maybe we can grow into something better: a friendship where we can be ourselves, respect one another\'s space, communicate more honestly, and feel comfortable saying when something is wrong.',
        'And about the problems we sometimes joke about, including the pora-muha mindset I have teased you about, I don\'t want this to become a situation where I try to fix you or you try to fix me. We can support each other, encourage each other, and work on our own habits together. We are both allowed to grow at our own pace.',
        'I don\'t need us to talk every minute of the day. I don\'t need you to give up your time, your peace, or your own life for me. I simply hope we can find a way of being friends that feels comfortable, caring, and genuine for both of us.',
        'If you choose this path, I would love to start again, slowly. No pressure to become exactly like we were before. No expectation that everything will be perfect from tomorrow. Just two people willing to understand each other a little better than they did yesterday.',
      ],
      boldPrompt:
        'I promise that if a problem comes up, I will try to listen first, understand your perspective, and work toward a solution instead of allowing another misunderstanding to grow. I cannot promise that I will never make a mistake, but I can promise to take your feelings seriously and keep trying to do better. Because, despite everything, I still believe that a friendship that mattered this much deserves an honest conversation before we decide what it can become.',
      buttonLabel: 'YES, LET\'S GIVE OUR FRIENDSHIP ANOTHER CHANCE',
      buttonSubtext:
        'One step at a time. With honesty, patience, and room for both of us to grow.',
      confirmationMessage:
        'Thank you for being willing to try again. Let\'s take things slowly and understand each other, one step at a time.',
    },

    PATH_3: {
      id: 'PATH_3',
      number: '03',
      title: 'A PEACEFUL GOODBYE',
      subtitle:
        '“If we cannot find a friendship that works for both of us, we can be honest about that, too.”',
      tagline: 'Quiet, reflective, and dignified clarity.',
      themeColor: {
        primary: '#94A3B8',
        secondary: '#64748B',
        border: 'rgba(148, 163, 184, 0.45)',
        glow: 'rgba(148, 163, 184, 0.2)',
        bgGradient: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95), rgba(30, 41, 59, 0.6))',
      },
      revealHeading: 'SOME THINGS MATTER, EVEN WHEN THEY CANNOT CONTINUE.',
      revealSubtitle: 'Giving both of us the honesty and clarity we deserve.',
      paragraphs: [
        'I won\'t pretend that losing our closeness would be easy for me. It would hurt, because you have been an important part of my life and because the memories we made genuinely matter to me.',
        'But I also understand that a friendship cannot be held together by one person\'s wishes alone.',
        'If you feel that continuing this friendship is no longer right for you, I would rather hear the truth than ask you to stay in something that no longer feels comfortable.',
        'I sometimes struggle with the uncertainty of being somewhere between the closeness we once had and the distance we experience now. I miss knowing where I stand. But I also know that I cannot decide your feelings for you.',
        'If you choose to step away, I will need time to accept it, and I won\'t pretend that it won\'t affect me. Still, I want to respect your honesty and give both of us the chance to move forward without continually reopening the same uncertainty.',
        'This isn\'t an invitation to make a decision out of guilt or fear of hurting me. It\'s simply an honest acknowledgment that we may want different things, and that both of us deserve clarity.',
        'Whatever happens, I will value the good memories we shared. You were part of a genuinely happy chapter of my life, and that will remain meaningful to me.',
      ],
      boldPrompt:
        'If a peaceful goodbye is what you truly want, I would rather understand that honestly than ask you to stay against your wishes.',
      buttonLabel: 'I THINK IT\'S BEST TO LET GO',
      confirmationMessage:
        'Thank you for telling me honestly. I will respect your decision and give us both room to move forward.',
    },
  },
};
