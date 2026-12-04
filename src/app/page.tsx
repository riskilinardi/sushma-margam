import { Book, type BookPage } from "@/components/book/Book";
import { CoverPage } from "@/components/book/pages/CoverPage";
import { GalleryPage } from "@/components/book/pages/GalleryPage";
import { ItemPage } from "@/components/book/pages/ItemPage";
import { LetterPage } from "@/components/book/pages/LetterPage";
import { LyricsPage } from "@/components/book/pages/LyricsPage";
import { Petals } from "@/components/book/pages/Petals";
import { ProgrammePage } from "@/components/book/pages/ProgrammePage";
import { StoryPage } from "@/components/book/pages/StoryPage";
import { TeachersPage } from "@/components/book/pages/TeachersPage";
import { ThanksPage } from "@/components/book/pages/ThanksPage";
import { WishesPage } from "@/components/book/pages/WishesPage";
import { programme } from "@/content/programme";
import { story } from "@/content/story";
import { letter } from "@/content/thanks";

const pages: BookPage[] = [
  { name: "Cover", content: <CoverPage />, fill: true },
  { name: "Wishes", content: <WishesPage />, fill: true },
  // Her story, a chapter to a page, listed in the contents as her
  // thank-yous are.
  ...story.map((chapter, index) => ({
    name: index === 0 ? "Her Story" : chapter.title,
    content: <StoryPage chapter={chapter} number={index + 1} />,
    fill: true,
    under: index === 0 ? undefined : "Her Story",
  })),
  { name: "Her Teachers", content: <TeachersPage /> },
  { name: "Programme", content: <ProgrammePage /> },
  ...programme.map((item, index) => ({
    name: item.name,
    content: <ItemPage item={item} number={index + 1} />,
    fill: true,
    dark: true,
    under: "Programme",
  })),
  { name: "Gallery", content: <GalleryPage />, fill: true },
  { name: "Lyrics", content: <LyricsPage />, fill: true },
  // Her thank-yous. In the contents the first page stands for them all and
  // the other chapters sit under it.
  ...letter.map((chapter, index) => ({
    name: index === 0 ? "Her Thank Yous" : chapter.title,
    content: <LetterPage chapter={chapter} number={index + 1} />,
    fill: true,
    under: index === 0 ? undefined : "Her Thank Yous",
  })),
  { name: "Thank You", content: <ThanksPage />, over: <Petals /> },
];

export default function Home() {
  return (
    <Book
      pages={pages}
      moments={{
        "Cover>Wishes": "ring",
        // Her outline opens onto her story.
        "Wishes>Her Story": "her",
        "*>Lyrics": "fan",
      }}
    />
  );
}
