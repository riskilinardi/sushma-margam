import type { EmblemName } from "@/components/ui/Emblem";
import { piecePhotos, type PiecePhoto } from "./piece-photos";

export type LyricLine = {
  // Two lines that share one meaning are kept together, a line break
  // between them.
  transliteration: string;
  meaning: string;
  // Sung more than once in a row, where Sushma marks it "(x2)".
  times?: number;
};

export type Verse = {
  // What the verse is, where the piece's notes speak of it, like the
  // Thillana's tribute to Rama.
  title?: string;
  // In Nagendra Haraya each verse opens with, and salutes, one syllable of
  // Na-Ma-Shi-Va-Ya.
  syllable?: string;
  lines: LyricLine[];
};

export type ProgrammeItem = {
  slug: string;
  name: string;
  // Its mark, from what the piece is about: Ganesha, Krishna's flute,
  // Shiva's trident.
  emblem: EmblemName;
  kind: string;
  tagline: string;
  story: string;
  watch?: string;
  listen?: string;
  raagam?: string;
  taalam?: string;
  composer?: string;
  photo: PiecePhoto;
  lyrics?: Verse[];
};

// In Sushma's words, from her programme notes, each with her photo for the
// piece. Only the songs she has given lyrics for are in the songbook.
export const programme: ProgrammeItem[] = [
  {
    slug: "pushpanjali",
    name: "Pushpanjali",
    emblem: "lotus",
    kind: "Invocation",
    tagline: "An offering of flowers",
    story:
      "An invocatory opening Nritta piece which translates to an ‘offering of flowers’. The dancer lays down symbolic flowers at the feet of the Divine, in honour of her Gurus, and to everyone present.",
    watch: "Clean lines, sharp angles and aesthetic poses.",
    raagam: "Nattai",
    taalam: "Adi",
    composer: "Murali Pavithran",
    photo: piecePhotos.pushpanjali,
  },
  {
    slug: "ganesha-shlokam",
    name: "Ganesha Shlokam",
    emblem: "ganesha",
    kind: "Prayer",
    tagline: "Remover of obstacles",
    story:
      "Performed at the beginning to invoke Lord Ganesha as the remover of obstacles, it helps the dancer anchor stability and balance, and as a patron of the arts, ensures a smooth, focused, and auspicious journey.",
    watch:
      "The hand gestures (mudras) that depict Ganesha’s trunk, tusk, large ears, and his big belly.",
    photo: piecePhotos.ganeshaShlokam,
    lyrics: [
      {
        lines: [
          {
            transliteration: "Vakratunda Mahakaya Suryakoti Samaprabha",
            meaning:
              "O Lord, with the curved trunk and mighty form, whose brilliance equals a million suns",
          },
          {
            transliteration: "Nirvighnam Kuru Me Deva Sarvakaryeshu Sarvada",
            meaning:
              "Please make all my undertakings free of obstacles, always",
          },
        ],
      },
      {
        lines: [
          {
            transliteration: "Gajananam Gajananam Bhuta Ganadi Sevitam",
            meaning:
              "To the elephant-faced one, who is served and revered by the bhutas (elemental beings) and ganas (celestial attendants)",
          },
          {
            transliteration: "Kapittha Jambu Phala Sara Bhakshitam",
            meaning:
              "Who partakes in the essence of Kapittha (wood apple) and Jambu (rose apple/jamun) fruits",
          },
          {
            transliteration: "Uma Sutam Shoka Vinasha Karanam",
            meaning:
              "The son of Goddess Uma (Parvati), who is the destroyer of all sorrows",
          },
          {
            transliteration: "Namami Vighneshvara Pada Pankajam",
            meaning:
              "I bow down to the lotus feet of Lord Vighneshvara (the remover of obstacles)",
          },
        ],
      },
    ],
  },
  {
    slug: "jathiswaram",
    name: "Jathiswaram",
    emblem: "bells",
    kind: "Pure Dance",
    tagline: "Melody meets rhythm",
    story:
      "A pure dance seamlessly blending melodies (Swaras) and multiple rhythmic patterns of syllables set to a beat (Jathis).",
    watch: "Clean lines and rhythmic precision.",
    raagam: "Hindolam",
    taalam: "Adi",
    photo: piecePhotos.jathiswaram,
  },
  {
    slug: "kannanai-paadu-maname",
    name: "Kannanai Paadu Maname",
    emblem: "feather",
    kind: "Krishna Shabdam",
    tagline: "An ode to Krishna",
    story:
      "A Shabdam that pays homage to Lord Krishna, calling for one’s inner mind to devote oneself to him every day, highlighting key events of his lore.",
    watch:
      "Hand gestures (mudras) that depict Krishna’s bamboo flute, peacock feather, and cheeky expressions that showcase Krishna’s playful personality.",
    raagam: "Yamunakalyani",
    taalam: "Adi",
    composer: "Guru Surajananda",
    photo: piecePhotos.kannanaiPaaduManame,
    lyrics: [
      {
        lines: [
          {
            transliteration: "Kannanai Paadu Maname",
            meaning: "O noble mind, sing of Kannan (Krishna)",
          },
          {
            transliteration: "Nal Maname Nal Maname",
            meaning: "O noble mind, O noble mind",
          },
          {
            transliteration: "Kannanai Paadu Nal Maname",
            meaning: "O noble mind, sing of Kannan (Krishna)",
            times: 2,
          },
          {
            transliteration: "Manivannanai Paadu Anudiname",
            meaning: "Sing of the one with sapphire-blue hued skin, every day",
          },
          {
            transliteration: "Kannanai Paadu Nal Maname",
            meaning: "O noble mind, sing of Kannan (Krishna)",
          },
          {
            transliteration: "Manninai Unda Balaganai",
            meaning: "The child who swallowed the sand (earth)",
          },
          {
            transliteration: "Vinniram Konda Gopalanai",
            meaning: "The shepherd whose colour is like the sky",
          },
          {
            transliteration: "Kannanai Paadu Nal Maname",
            meaning: "O noble mind, sing of Kannan (Krishna)",
          },
          {
            transliteration: "Panninai Kuzhalil Isaittavanai",
            meaning: "The one who played melodies on his flute",
          },
          {
            transliteration: "Vennaiyai Thirudi Pusittavanai",
            meaning: "The one who stole and ate the pot of butter",
          },
          {
            transliteration: "Pandavar Nizhalai Irundavanai",
            meaning:
              "The one who stood by the Pandavas (5 brothers) like a shadow",
          },
          {
            transliteration: "Pangudan Geetanai Tandavanai",
            meaning:
              "He, who bestowed the Bhagavad Gita with grace and fondness",
          },
          {
            transliteration: "Kannanai Paadu Nal Maname",
            meaning: "O noble mind, sing of Kannan (Krishna)",
          },
          {
            transliteration: "Manivannanai Paadu Anudiname",
            meaning: "Sing of the one with sapphire-blue hued skin, every day",
          },
          {
            transliteration: "Kannanai Paadu Nal Maname",
            meaning: "O noble mind, sing of Kannan (Krishna)",
          },
          {
            transliteration: "Nal Maname Nal Maname",
            meaning: "O noble mind, O noble mind",
          },
        ],
      },
    ],
  },
  {
    slug: "unnai-ninaindhu",
    name: "Unnai Ninaindhu",
    emblem: "flute",
    kind: "Krishna Varnam",
    tagline: "Thinking of you",
    story:
      "Unnai Ninaindhu (“Thinking of You”) centres on single-minded devotion and longing for Lord Krishna. As a Varnam, it anchors the Margam by weaving together intricate rhythmic footwork (Jathis) with layered emotional storytelling (Abhinaya), where each recurring line opens up memories and layers of complex feelings.",
    watch:
      "How crisp, measured footwork (Jathis and Korvais) alternates with slower expressive passages where the dancer unpacks the meaning of each line through facial expressions (Rasas) and hand gestures (mudras).",
    raagam: "Devamanohari",
    taalam: "Adi",
    composer: "Pappanasam Sivan",
    photo: piecePhotos.unnaiNinaindhu,
    lyrics: [
      {
        lines: [
          {
            transliteration:
              "Unnai Ninaindu Nenjam Paaghai Uruguginraal Iravu Paghal Mukunda",
            meaning:
              "Thinking of you day and night, my heart is melting, Mukunda (Krishna)",
          },
          {
            transliteration:
              "Oru Vazhi Ariyaal Endru Solli Vaa Ennuyir Tozhi Viraindu Sendru Vaa",
            meaning:
              "My dear friend, go quickly and tell him that I know no other way",
          },
          {
            transliteration:
              "Unadu Neela Mani Vanna Meniyum Ulaga Vaseegara Venu Gnaanamum",
            meaning:
              "Your sapphire-blue complexioned form, and your flute music that enchants the world…",
          },
          {
            transliteration:
              "Manamohana Eela Naghai Mathi Vadanamum, Ezhaiyaal Marakkalagumo?",
            meaning:
              "…your heart’s captivating gentle smile, and your moon-like face, how can this girl forget them?",
          },
        ],
      },
      {
        lines: [
          {
            transliteration: "Ullam Kall Kanna Enru Kel Unadu",
            meaning: "Tell me Kanna (Krishna), is your heart made of stone?",
          },
          {
            transliteration: "Kanjan Nenjai Pirandhu Venjinam Taninda Undan",
            meaning:
              "You tore open Kamsan’s chest, and destroyed his cruelty, calming your own fury",
          },
          {
            transliteration:
              "Nalliravile Vem Sirayile Jnaalamuyya Avataaram Seida Un",
            meaning:
              "You, who took birth in the dead of night within a cruel prison for the salvation of the world",
          },
          {
            transliteration:
              "Ayar Kulam Vanda Shodaiyudan Nandan Aghamum Vizhiyum Kulira Vilaiyaadina Un",
            meaning:
              "You, who arrived in the cowherd clan and played joyfully, soothing the hearts and eyes of Yashoda and Nanda…",
          },
          {
            transliteration:
              "Vadana Matiyaik Karuvizhiyaik Kuru Naghaiyai Ninaindu Varunduvadai\nUnarndum Irangilai Un",
            meaning:
              "…even after knowing how I languish thinking of your moon-like face, dark eyes, and gentle smile, you still show no mercy",
          },
          {
            transliteration:
              "Draupadi Maanam Kaatta Udaaran Bhu Bhaaram Teerkka Vanda Dheeran\nShripati Raadha Rukmini Pati Dina Sharanyan Karunanidhi Un",
            meaning:
              "The magnanimous Lord who protected Draupadi’s honour; the valiant hero who came to relieve the earth’s burden; the consort of Lakshmi, Radha, and Rukmini; the refuge of the helpless and ocean of compassion",
          },
        ],
      },
    ],
  },
  {
    slug: "nagendra-haraya",
    name: "Nagendra Haraya",
    emblem: "serpent",
    kind: "Shiva Stotra",
    tagline: "Five sacred syllables",
    story:
      "A classic Sanskrit hymn in praise of Lord Shiva, this meditative piece weaves devotion to him around the 5 sacred syllables Na-Ma-Shi-Va-Ya (Panchakshara). Each verse salutes one syllable while painting a vivid portrait of Shiva.",
    listen:
      "The recurring refrain Tasmai [Na/Ma/Shi/Va/Ya] Karaya Namah Shivaya at the end of each verse.",
    watch:
      "Hand gestures (mudras) and stances (sthaanakas) to depict Shiva’s attributes (e.g. snakes, trident, the Ganga, blue throat).",
    taalam: "Khanda Chapu",
    composer: "Adi Shankaracharya",
    photo: piecePhotos.nagendraHaraya,
    lyrics: [
      {
        syllable: "Na",
        lines: [
          {
            transliteration: "Nagendra Haraya Trilochanaya",
            meaning:
              "He, who has the king of snakes as his garland and who has 3 eyes",
          },
          {
            transliteration: "Bhasmangaragaya Maheswaraya",
            meaning:
              "He, whose body is smeared with sacred ashes and who is the Great Lord",
          },
          {
            transliteration: "Nityaya Suddhaya Digambaraya",
            meaning:
              "He, who is eternal, who is ever pure with the 4 directions as his clothes",
          },
          {
            transliteration: "Tasmai Na Karaya Namah Shivaya",
            meaning:
              "Salutations to Shiva, who is represented by the syllable ‘Na’",
          },
        ],
      },
      {
        syllable: "Ma",
        lines: [
          {
            transliteration: "Mandakini Salila Chandana Charchitaya",
            meaning:
              "He, who is worshipped with water from the Mandakini River and is smeared with sandalwood paste",
          },
          {
            transliteration: "Nandisvara Pramathanatha Maheswaraya",
            meaning:
              "He, who is Nandi’s Lord and of the ghosts & goblins, the Great Lord",
          },
          {
            transliteration: "Mandara Pushpa Bahupushpa Supujitaya",
            meaning:
              "He, who is worshipped with Mandara and many other flowers",
          },
          {
            transliteration: "Tasmai Ma Karaya Namah Shivaya",
            meaning:
              "Salutations to Shiva, who is represented by the syllable ‘Ma’",
          },
        ],
      },
      {
        syllable: "Shi",
        lines: [
          {
            transliteration: "Shivaya Gauri Vadanabja Brinda",
            meaning:
              "He, who is auspicious and who is the newly risen sun, causing Gauri’s lotus-face to blossom",
          },
          {
            transliteration: "Suryaya Dakshadhvara Nashakaya",
            meaning: "He, who is the destroyer of Daksha’s sacrifice",
          },
          {
            transliteration: "Sri Nilakanthaya Vrishadhvajaya",
            meaning: "He, whose throat is blue and whose emblem is a bull",
          },
          {
            transliteration: "Tasmai Shi Karaya Namah Shivaya",
            meaning:
              "Salutations to Shiva, who is represented by the syllable ‘Shi’",
          },
        ],
      },
      {
        syllable: "Va",
        lines: [
          {
            transliteration: "Vashishtha Kumbhodbhava Gautamarya",
            meaning:
              "He, who is worshipped by the best and most respected sages – Vashishtha, Agastya, and Gautama",
          },
          {
            transliteration: "Munindra Devarchita Shekharaya",
            meaning: "And also by the Gods, and who is the universe’s crown",
          },
          {
            transliteration: "Chandrarka Vaishvanara Lochanaya",
            meaning: "He, who has the moon, sun, and fire as his 3 eyes",
          },
          {
            transliteration: "Tasmai Va Karaya Namah Shivaya",
            meaning:
              "Salutations to Shiva, who is represented by the syllable ‘Va’",
          },
        ],
      },
      {
        syllable: "Ya",
        lines: [
          {
            transliteration: "Yagna Svarupaya Jatadharaya",
            meaning:
              "He, who embodies Yagna (sacrifice) and who has matted locks",
          },
          {
            transliteration: "Pinaka Hastaya Sanatanaya",
            meaning: "He, who has the Pinaka bow in his hand and is eternal",
          },
          {
            transliteration: "Divyaya Devaya Digambaraya",
            meaning:
              "He, who is divine, who is the shining one, and has the 4 directions as his clothes",
          },
          {
            transliteration: "Tasmai Ya Karaya Namah Shivaya",
            meaning:
              "Salutations to Shiva, who is represented by the syllable ‘Ya’",
          },
        ],
      },
      {
        lines: [
          {
            transliteration: "Panchaksharamidam Punyam Yah Pathechchiva",
            meaning:
              "He, who recites this sacred 5-syllable hymn in the presence of Lord Shiva",
          },
          {
            transliteration: "Sannidhau Shivalokamavapnoti Shivena Saha Modate",
            meaning:
              "Attains the divine abode of Shiva and rejoices in the eternal bliss with Him",
          },
        ],
      },
    ],
  },
  {
    slug: "bala-gopala",
    name: "Bala Gopala",
    emblem: "discus",
    kind: "Krishna",
    tagline: "Krishna, the protector",
    story:
      "A richly detailed portrait of Lord Krishna, this piece praises Lord Krishna as an ocean of compassion, valour, and the supreme protector of the universe. Through Sanskrit imagery, the composition fluidly melds his tender, playful grace with his heroic strength as a cosmic guardian and protector of his devotees.",
    watch:
      "Hand gestures (mudras) that depict Krishna’s bamboo flute, and how the dancer constantly shifts between softer and fluid gestures & expressions, and bolder & intense movements when the music recounts Krishna’s battle against tyranny.",
    raagam: "Bhairavi",
    taalam: "Adi",
    composer: "Sri Muthuswami Dikshitar",
    photo: piecePhotos.balaGopala,
    lyrics: [
      {
        lines: [
          {
            transliteration: "Balagopala Palayashu Mam",
            meaning: "O Lord Krishna, protect me",
          },
          {
            transliteration: "Bhaktavatsala Kripajaladhe Hari",
            meaning:
              "You’re the ocean of compassion and mercy, guiding your devotees",
          },
          {
            transliteration:
              "Chanura Mallahara Nipunathara Charana Nihata Shakatasura Murahara",
            meaning:
              "O skilled vanquisher of Chanura (wrestler), whose foot struck down Shakatasura (demon)",
          },
          {
            transliteration: "Manikya Makutahara Valayadhara",
            meaning:
              "O wearer of ruby-encrusted crown, necklace, and bracelets",
          },
          {
            transliteration: "Mattebha Kumbha Bhedana Patutara",
            meaning: "O splitter of the mad fortress of the mad elephant",
          },
          {
            transliteration: "Apahata Kamsasura Nata Bhusura",
            meaning:
              "O destroyer of Kamsa (tyrant king), honoured by the virtuous",
          },
          {
            transliteration:
              "Drona Karna Duryodhanadi Hara Draupadi Mana Samraksana-kara",
            meaning:
              "O destroyer of Drona, Karna, Duryodhana, O protector of Draupadi’s dignity",
          },
          {
            transliteration:
              "Vainika Gayaka Guruguha Nuta Pura Vairi Vihita Gopika Manohara",
            meaning:
              "O adored by veena players, singers, and by Guruguha (poet), O beloved stealer of Gopikas’ hearts, bestowed by Shiva’s grace",
          },
        ],
      },
    ],
  },
  {
    slug: "bho-shambho",
    name: "Bho Shambho",
    emblem: "trident",
    kind: "Shiva Keertanam",
    tagline: "The Lord of Dance",
    story:
      "A Keertanam that acts as an ecstatic call to Lord Shiva in his cosmic form as Nataraja, the Lord of Dance. This piece traces a longing to move beyond worldly boundaries and merge with Shiva’s boundless cosmic presence, all through the dancer’s movement and devotional aura.",
    watch:
      "Gestures and postures that mirror calling out and seeking divine guidance and union. Also, watch for hand gestures (mudras) and stances (sthaanakas) to depict Shiva’s attributes (e.g. snakes, trident, the Ganga, blue throat).",
    raagam: "Revathi",
    taalam: "Adi",
    composer: "Swami Dayananda Saraswati",
    photo: piecePhotos.bhoShambho,
    lyrics: [
      {
        lines: [
          {
            transliteration: "Bho Shambho Shiva Shambho Swayambho",
            meaning: "O Shambho (Shiva), the self-existent one!",
          },
          {
            transliteration:
              "Gangadhara Shankara Karunakara Mamava Bhavasagara Taraka",
            meaning:
              "O Shiva, bearer of the Ganga, the compassionate one! Protect me and help me cross the ocean of worldly existence",
          },
          {
            transliteration:
              "Nirguna Parabrahma Swaroopa Gamagama Bhoota Prapancha Rahita",
            meaning:
              "You are the formless supreme being, beyond the past, present, and future, and free from the material world",
          },
          {
            transliteration:
              "Nijaguha Nihita Nitanta Ananda Ananda Atishaya Akshayalinga",
            meaning:
              "Residing in the depths of the heart, you are the infinite, eternal symbol of unparalleled bliss",
          },
          {
            transliteration:
              "Matanga Munivara Vandita Isha Sarva Digambara Veshtita Vesha\nNitya Niranjana Nitya Natesha Isha Sabhesha Sarvesha",
            meaning:
              "O Lord worshipped by the sage Matanga, the one clothed in all directions, the eternal and pure, the cosmic dancer, the Lord of the assembly, the Lord of all",
          },
        ],
      },
      {
        lines: [
          {
            transliteration: "Om Namaste Astu Bhagavan",
            meaning: "Om, I bow to you, O Lord (God)",
          },
          {
            transliteration: "Vishveshvaraya Mahadevaya",
            meaning: "Salutations to the Lord of the Universe, the Great God",
          },
          {
            transliteration: "Tryambakaya Tripurantakaya",
            meaning:
              "Salutations to the Three-eyed one, the destroyer of the three cities (Tripura)",
          },
          {
            transliteration: "Trikagnikalaya",
            meaning:
              "Salutations to the one who embodies the three fires (spiritual, physical, and mental)",
          },
          {
            transliteration: "Kalagnirudraya Neelakanthaya Mritunjayaya",
            meaning:
              "Salutations to the one who is the time-fire Rudra, the blue-throated one, and the conqueror of death",
          },
          {
            transliteration: "Sarveshvaraya Sadashivaya",
            meaning: "Salutations to the Lord of all, the ever auspicious one",
          },
          {
            transliteration: "Shriman Mahadevaya Namah",
            meaning: "Salutations to the illustrious Great God, Mahadev",
          },
        ],
      },
    ],
  },
  {
    slug: "thillana",
    name: "Thillana",
    emblem: "bow",
    kind: "Finale",
    tagline: "A jubilant finale",
    story:
      "Driven by lively rhythmic syllables and melodic phrases, this piece celebrates speed, sculptural geometry, and musical interplay, pausing briefly for a poetic tribute to Lord Rama before surging to a jubilant finish.",
    watch:
      "Visual symmetry of the choreography: clean pathways, brisk turns, and sudden freezes into poses. Also, watch for hand gestures (mudras) that depict attributes of Lord Rama, specifically his bow and arrow.",
    raagam: "Amrithavarshini",
    taalam: "Adi",
    composer: "Madurai N. Krishnan",
    photo: piecePhotos.thillana,
    lyrics: [
      {
        title: "The tribute to Rama",
        lines: [
          {
            transliteration:
              "Annalai Anudinamum Undanil Sundara Muga Ramarai Kaana Venungal",
            meaning:
              "Daily, we long to behold the handsome face of our Lord Rama in you…",
          },
          {
            transliteration:
              "Enda Neramum Sinthanai Seiya Vandarul Purivai Ananda Ramanai",
            meaning:
              "…Come and bestow your grace so that we may meditate upon the blissful Rama at all times",
          },
        ],
      },
    ],
  },
  {
    slug: "mangalam",
    name: "Mangalam",
    emblem: "diya",
    kind: "Closing",
    tagline: "An auspicious farewell",
    story:
      "The traditional concluding item offering deep gratitude and an auspicious farewell to close the performance.",
    photo: piecePhotos.mangalam,
  },
];

export const songs = programme.filter(
  (item): item is ProgrammeItem & { lyrics: Verse[] } =>
    item.lyrics !== undefined,
);
