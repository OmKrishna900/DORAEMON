export interface MemoryItem {
  id: number;
  code: string;
  tag: string;
  title: string;
  intro: string;
  statement: string;
  reflection: string;
  closingLine: string;
  imageSrc: string;
}

export const MEMORIES_DATA: MemoryItem[] = [
  {
    id: 1,
    code: 'MEMORY 01',
    tag: 'FESTIVE CHRONICLES // 01',
    title: 'THE GARBA NIGHT DEBRIEF',
    intro: 'Before the festive lights fade, the most important ritual begins: reviewing every single detail together.',
    statement: 'We discussed about the Garba Night',
    reflection:
      'The colors, the excitement, the outfits, and our endless banter analyzing the night. Looking back, the conversations before and after the event were just as memorable as the celebration itself.',
    closingLine: 'A festive night made unforgettable by our post-event debrief.',
    imageSrc: '/images/memories/SS1.jpg',
  },
  {
    id: 2,
    code: 'MEMORY 02',
    tag: 'HYPOTHETICAL ARCHIVES // 02',
    title: 'THE UNHINGED ALTERNATE REALITY',
    intro: 'Some conversations start with a casual "what if" and instantly turn into a comedy sketch.',
    statement: 'We are talking what if we marry each other!',
    reflection:
      'Joking about what kind of disaster it would be if we ever ended up married. Two best friends debating house rules, arguments, and daily chaos with total theatrical seriousness.',
    closingLine: 'A hilarious alternate universe that exists only in our texts.',
    imageSrc: '/images/memories/SS2.jpg',
  },
  {
    id: 3,
    code: 'MEMORY 03',
    tag: 'ACADEMIC CRISIS // 03',
    title: 'THE MIDNIGHT SYLLABUS PANIC',
    intro: 'Between all the jokes and teasing, the harsh reality of exams always managed to make an entrance.',
    statement: 'Talking about padhai!!',
    reflection:
      'Serious negotiations about how much syllabus was left, making grand study schedules, and mutually reassuring each other that we would somehow survive. Even stress felt lighter when shared.',
    closingLine: 'Studying was tough, but suffering through exams together made it bearable.',
    imageSrc: '/images/memories/SS3.jpg',
  },
  {
    id: 4,
    code: 'MEMORY 04',
    tag: 'FRIENDSHIP PROTOCOLS // 04',
    title: 'THE TERRITORIAL BEST FRIEND CONFESSION',
    intro: 'Friendship carries its own unspoken hierarchy, and sometimes you just have to state it out loud.',
    statement: 'I get jealous when you talk with Sriya and Subhalaxmi!',
    reflection:
      'A playful yet completely sincere confession about wanting your time and attention. Admitting that little possessive spark that only the closest best friends share without feeling awkward.',
    closingLine: 'Because nobody else is allowed to be your favorite person to tease.',
    imageSrc: '/images/memories/SS4.jpg',
  },
  {
    id: 5,
    code: 'MEMORY 05',
    tag: 'UNFILTERED COMFORT // 05',
    title: 'THE AUNTY NIGHTY SUPREMACY',
    intro: 'True comfort is reaching the stage where all glamour gives way to absolute, unapologetic reality.',
    statement: "When you are wearing aunty's nighty!!!",
    reflection:
      "Catching you rocking aunty's nighty with maximum pride and comfort. No filters, no pretense—just pure, authentic HIPPO energy in peak domestic mode.",
    closingLine: 'The ultimate badge of best-friend familiarity.',
    imageSrc: '/images/memories/SS5.jpg',
  },
  {
    id: 6,
    code: 'MEMORY 06',
    tag: 'PURE ENERGY // 06',
    title: 'MAIN CHARACTER ON THE FLOOR',
    intro: 'When music takes over and all everyday inhibitions vanish into thin air.',
    statement: 'You are dancing!!',
    reflection:
      'Watching you dance with completely unrestrained joy and laughter. The kind of raw, genuine happiness that reminds you why some moments belong in a permanent showcase.',
    closingLine: 'Unfiltered joy captured at its brightest.',
    imageSrc: '/images/memories/SS6.jpg',
  },
  {
    id: 7,
    code: 'MEMORY 07',
    tag: 'AESTHETIC BUREAU // 07',
    title: 'THE GLAMOUR DEPARTMENT AUDIT',
    intro: 'The preparation, the delicate winged eyeliner, and the final look awaiting approval.',
    statement: 'Your Makeup!',
    reflection:
      'Reviewing your look before heading out, debating whether the shades matched, and teasing you about the effort. Beneath all the teasing was genuine appreciation for how radiant you looked.',
    closingLine: 'Archived for the permanent fashion tribunal.',
    imageSrc: '/images/memories/SS7.jpg',
  },
  {
    id: 8,
    code: 'MEMORY 08',
    tag: 'NOSTALGIA ECHOES // 08',
    title: 'ECHOES OF A SPECIAL ERA',
    intro: 'Certain chats carry the quiet fragrance of a season of life that gently shifted.',
    statement: 'Just a type of conversation that is no more',
    reflection:
      'A rhythm of talking that belonged to a specific time in our journey. People grow, daily routines change, but the warmth of how freely we spoke back then stays forever alive in these words.',
    closingLine: 'A chapter that may have changed shape, but never lost its value.',
    imageSrc: '/images/memories/SS8.jpg',
  },
  {
    id: 9,
    code: 'MEMORY 09',
    tag: 'CONFIDENTIAL INTEL // 09',
    title: 'THE GOSSIP INVESTIGATION UNIT',
    intro: 'Nobody uncovers everyday neighborhood mysteries quite like two partners in crime.',
    statement: 'Who Gossips!!',
    reflection:
      'Debating who was actually the bigger gossiper while trading top-secret updates with dramatic reactions. An official investigation where both detectives were completely guilty.',
    closingLine: 'Top secret reports classified by the highest authorities.',
    imageSrc: '/images/memories/SS9.jpg',
  },
  {
    id: 10,
    code: 'MEMORY 10',
    tag: 'MIDNIGHT PHILOSOPHY // 10',
    title: 'WHAT REAL LOVE ACTUALLY MEANS',
    intro: 'Late-night hours often strip away the surface, making room for thoughts from the heart.',
    statement: 'Discussing whats real love!',
    reflection:
      'Pausing the laughter to talk about genuine care, loyalty, and what truly matters when it comes to love. A reminder of the mature, thoughtful depth that always ran beneath our playful bond.',
    closingLine: 'Moments when friendship felt like a sanctuary of honesty.',
    imageSrc: '/images/memories/SS10.jpg',
  },
  {
    id: 11,
    code: 'MEMORY 11',
    tag: 'CULINARY SCHEMES // 11',
    title: 'THE RESTAURANT SUMMIT MEETING',
    intro: 'Every memorable food expedition starts with intense, highly competitive menu negotiations.',
    statement: 'Planning to go to a restaurant',
    reflection:
      'Plotting where to eat, arguing over cuisine options, and calculating how many desserts could reasonably be ordered. Food plans with HIPPO were never simple trips—they were tactical operations.',
    closingLine: 'The dream menu remains on the official archive record.',
    imageSrc: '/images/memories/SS11.jpg',
  },
  {
    id: 12,
    code: 'MEMORY 12',
    tag: 'AFFECTIONATE ROASTS // 12',
    title: 'THE ICONIC FATTY CONVERSATION',
    intro: 'Only a bond built on rock-solid trust can trade insults with pure affection.',
    statement: 'When you are fatty!!',
    reflection:
      'Teasing you about being chubby while you defended yourself with unmatched spirit. A classic HIPPOPOTAMUS moment where every roast was just a disguised way of saying you matter.',
    closingLine: 'The hallmark of genuine best friendship.',
    imageSrc: '/images/memories/SS12.jpg',
  },
  {
    id: 13,
    code: 'MEMORY 13',
    tag: 'BOLLYWOOD DRAMA // 13',
    title: 'THE LAILA MAJNU REENACTMENT',
    intro: 'When an ordinary everyday conversation suddenly turns into a tragic Bollywood blockbuster.',
    statement: 'Laila Majnu!!',
    reflection:
      'Comparing our banter to classic dramatic lovers with total melodrama. Exaggerated expressions, tragic dialogues, and uncontrollable laughter over things that made zero logical sense.',
    closingLine: 'A Bollywood classic in our own private script.',
    imageSrc: '/images/memories/SS13.jpg',
  },
  {
    id: 14,
    code: 'MEMORY 14',
    tag: 'ROYAL NEGOTIATIONS // 14',
    title: 'THE THREE-CRORE ROYAL DEMAND',
    intro: 'Ambition is good, but some demands require clearance from the Reserve Bank of India.',
    statement: 'You are demanding 3Cr as dowry!!',
    reflection:
      'Casually throwing around multi-crore demands like it was pocket change. The supreme confidence with which you claimed three crores as an absolute baseline requirement will forever be legendary.',
    closingLine: 'Financial negotiations that belong in the comedy archives.',
    imageSrc: '/images/memories/SS14.jpg',
  },
  {
    id: 15,
    code: 'MEMORY 15',
    tag: 'UNLIMITED BANDWIDTH // 15',
    title: 'THE TALKATIVE HIPPO BROADCAST',
    intro: 'Once the voice note microphone is pressed, there is no stopping the avalanche.',
    statement: 'Talkative HIPPO!!!!!',
    reflection:
      'Paragraphs upon paragraphs of non-stop updates, side quests, and sudden thoughts. Even when your messages looked like an entire novel, I never skipped a single word.',
    closingLine: 'Unlimited talk time, powered by HIPPO energy.',
    imageSrc: '/images/memories/SS15.jpg',
  },
  {
    id: 16,
    code: 'MEMORY 16',
    tag: 'TIMELESS CHATS // 16',
    title: 'THE MAGIC OF UNNECESSARY TALKS',
    intro: 'The most meaningful conversations are often the ones that had zero practical agenda.',
    statement: 'Unnecessary discussion!! But i loved the most!!',
    reflection:
      'Debating random theories, dissecting trivial events, and talking for hours about absolutely nothing. We resolved nothing, achieved nothing, and yet those were the exact chats I treasured the most.',
    closingLine: 'The sweet luxury of wasting time with the right person.',
    imageSrc: '/images/memories/SS16.jpg',
  },
  {
    id: 17,
    code: 'MEMORY 17',
    tag: 'SACRED GROUND // 17',
    title: 'WHEN PRIORITY WAS EFFORTLESS',
    intro: 'Certain chapters in life feel grounded because presence was never a negotiation.',
    statement: 'The times when your priority was me!!',
    reflection:
      'Remembering days when replies were instant, time was never rationed, and being in each other\'s corner was as natural as breathing. A quiet, precious reminder of how deep our connection was.',
    closingLine: 'A feeling that time and distance can never take away.',
    imageSrc: '/images/memories/SS17.jpg',
  },
  {
    id: 18,
    code: 'MEMORY 18',
    tag: 'SPIRITUAL PERSPECTIVES // 18',
    title: 'THE DEVOTION DISCUSSIONS',
    intro: 'Moments when our chatter paused and we looked toward something larger than ourselves.',
    statement: 'Discussion on devotees',
    reflection:
      'Reflecting on faith, surrender, and the peaceful strength that guides people. Seeing your spiritual side and sharing perspectives on devotion brought a gentle serenity to our friendship.',
    closingLine: 'A thoughtful reflection on faith and reverence.',
    imageSrc: '/images/memories/SS18.jpg',
  },
  {
    id: 19,
    code: 'MEMORY 19',
    tag: 'SACRED RITUALS // 19',
    title: 'POOJA TIME & BLESSINGS',
    intro: 'Traditional festive warmth meeting the everyday comfort of home.',
    statement: 'Pooja time!',
    reflection:
      'Sharing updates amidst incense, diyas, and temple preparations. Moments of sacred tradition where we sent each other blessings and shared the warmth of auspicious days.',
    closingLine: 'Peace, prayers, and good wishes shared between friends.',
    imageSrc: '/images/memories/SS19.jpg',
  },
  {
    id: 20,
    code: 'MEMORY 20',
    tag: 'THE FESTIVE EPILOGUE // 20',
    title: 'THE DANDIYA NIGHT CONTROVERSY',
    intro: 'Defending cultural definitions with the stubborn passion only HIPPO possesses.',
    statement: 'When we are discussing its not dandiya night!!',
    reflection:
      'Fiercely correcting the technical difference between Garba and Dandiya night. A classic debate to wrap up our archive, filled with stubborn explanations, laughs, and pure personality.',
    closingLine: 'The final argument that proves HIPPO is always right (almost).',
    imageSrc: '/images/memories/SS20.jpg',
  },
];
