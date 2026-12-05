export type Thanks = {
  to: string;
  // Beneath the name: who they are, or the names in a group.
  aside?: string;
  href?: string;
  words: string[];
};

export type Chapter = {
  title: string;
  thanks: Thanks[];
};

// Sushma's thank-yous, in her order and her words, a chapter to a page.
export const letter: Chapter[] = [
  {
    title: "Blessings",
    thanks: [
      {
        to: "Lord Nataraja",
        words: [
          "For aligning the universe so that through every ebb and flow, I found my way back to the art form.",
        ],
      },
      {
        to: "Bhaskar’s Arts Academy",
        words: [
          "For allowing me to grace this space and celebrate this milestone with my loved ones.",
        ],
      },
      {
        to: "Sri Neewin Hershall",
        words: [
          "My unwavering anchor, who saw my potential before I ever could, whose wisdom reminded me that life’s heaviest storms are only temporary.",
        ],
      },
      {
        to: "M. Dhana Bharathi & Malini Bhaskar",
        words: [
          "Ms. Bharathi, for planting the seeds of this art form within me.",
          "Ms. Malini, for welcoming me back post-hiatus and expanding my horizons in every direction.",
          "Thank you for nurturing my foundation and giving me the courage to keep evolving.",
        ],
      },
    ],
  },
  {
    title: "My Family",
    thanks: [
      {
        to: "My Mommy",
        words: [
          "My dance mom, biggest investor, and permanent front row. A woman who’d never forgive herself for missing a show. You stood 10 toes down even when I lost myself and my spark, and backed a dream long before it had a stage. Tonight is your ROI.",
        ],
      },
      {
        to: "My Daddy",
        words: [
          "My favourite sceptic and grump, who always asks “When is this going to end?” while never once missing a pickup during peak hours. Thank you for always sending and fetching me from class and supporting me in the ways you know best (spoiler alert: it’s not ending anytime soon!)",
        ],
      },
      {
        to: "Anneh & Anni",
        words: [
          "My comedic brother, who I was always guaranteed a laugh from his weekly check-ins of “Tha Ka Dhi Mi Tha Ka Dhi Mi Tham” class & questionable adavus.",
          "My spunky sister-in-law, who joined the team and showed up without hesitation.",
          "Thank you both for being my corner and keeping the joy alive.",
        ],
      },
    ],
  },
  {
    title: "My Team",
    thanks: [
      {
        to: "Sushma’s Margam Motomamis",
        aside: "Vaishnavi, Prisha, Bhavna, Theekshaa, Sandiya",
        words: [
          "My fellow dancers who proved that Divas can in fact do it all – holding down the chaos behind the scenes, and look stunning all at once. Thank you for running the show so I could simply just… dance.",
        ],
      },
      {
        to: "Shanthi Shanmugam",
        aside: "Aunty Shanthi",
        words: [
          "The calm to my frenzy, from getting my costume tailored in India to fixing every last-minute crisis. Thank you for dressing me up in grace tonight, and reminding me that I’m never alone.",
        ],
      },
      {
        to: "Krishnna Kumarri",
        aside: "Teacher Krishnna",
        words: [
          "My kindergarten teacher, my 1st glimpse into Indian dance, and the one who always believed in my abilities. Only a veteran performer can pin hair and outfits that survive 90-minute shows. Thank you for being chapter 1 in my dance journey (and keeping my hair and outfit secure!)",
        ],
      },
      {
        to: "Danusshri Kumar",
        aside: "@thewhimsyworkshop.d",
        href: "https://www.instagram.com/thewhimsyworkshop.d/",
        words: [
          "For sparing me the sensory nightmare of Alta and sitting down with me in the calm before the storm, to adorn me in henna. Every mudra and adavu tonight carries your artistry.",
        ],
      },
    ],
  },
  {
    title: "My People",
    thanks: [
      {
        to: "Suritina",
        aside: "Riski and Qistina",
        words: [
          "The two-thirds of our trio: you met the art form with curiosity and pure acts of service, from Qistina’s weekly check-ins reminding me to rest, to Riski coding tonight’s programme into existence. Thank you for loving all facets of me.",
        ],
      },
      {
        to: "Lavanya",
        aside: "Lava",
        words: [
          "Nearly ten years of friendship, and still my first call when life shifts. A year ago today, you were the first to hear that this diploma journey was finally beginning. Thank you for always listening to my most far-fetched dreams, and believing in them anyway.",
        ],
      },
      {
        to: "My Pop Music Trinity",
        aside: "Beyoncé, Lady Gaga, and Rosalía",
        words: [
          "For reminding me to ‘Marry the Night’ through every class, to dance simply ‘porque me nace’ – the art is within me, and to step on stage knowing ‘I’m That Girl’.",
        ],
      },
    ],
  },
];
