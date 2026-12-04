export type StoryChapter = {
  // From her own words in the chapter.
  title: string;
  paragraphs: string[];
  // Where her story ends, set apart beneath the last chapter.
  ending?: [string, string];
};

// Her story, in her words, a chapter to a page: each page turns where her
// life did.
export const story: StoryChapter[] = [
  {
    title: "By Accident",
    paragraphs: [
      "My story began by accident in 2005, tucked into the corner of a humid studio in Boon Lay Community Club, imitating older dancers taught by Ms. Krishnna Kumarri, while my mother chatted with an old friend nearby. Roped into their performance on the spot, I had my unofficial glimpse and debut to Indian dance.",
      "At 7, I began formal Bharatanatyam training under Ms. M. Dhana Bharathi, to connect with my Tamil and Hindu roots (Thanks ma & pa). Back then, Saturday mornings meant endless adavus and mudras that felt more like an academic chore than anything remotely spiritual. Even after my Bala Nrityam with Vellai Thamarai in 2010, the allure of the stage immediately faded against weekly drills. Hence, stepping away at 12 for national exams felt like a euphoric escape.",
    ],
  },
  {
    title: "A Lifeline",
    paragraphs: [
      "Yet, when my adolescence brought upon slipping grades, frayed relationships, and ultimately a second hiatus at 16, the silence grew too heavy to bear. Amidst the syncopated chaos of teenage anxiety and hormones, I craved the one constant I had once willingly abandoned: the steadiness of the dance floor.",
      "Returning after my ‘O’ levels following a depressive episode, I stepped into dance not as an obligated student, but as someone ready to heal. Through months of intensive yet accommodating one-on-one (and eventually group) classes with Ms. Malini Bhaskar, I rebuilt my footing and transformed a childhood chore into a lifeline of mine.",
    ],
  },
  {
    title: "Who I Am",
    paragraphs: [
      "When Ms. Malini had to move on, I came under the wing of my current guru, Sri Neewin Hershall. An unapologetic perfectionist, he has drilled, nagged at, and shaped me through the years, and ultimately my diploma programme with relentless care, his special way of caring for his students. Under his meticulous eye, raw devotion was forged into discipline and artistry.",
    ],
    ending: [
      "Today, dance is no longer something I simply do, it’s who I am.",
      "And who I am as a performer on any stage is a mosaic of everyone and everything that came before me.",
    ],
  },
];
