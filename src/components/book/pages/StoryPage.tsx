import type { StoryChapter } from "@/content/story";
import { numerals, PageHeading } from "./PageHeading";
import { Reading } from "./Reading";
import "./story.css";

type StoryPageProps = {
  chapter: StoryChapter;
  number: number;
};

// A chapter of her story. It runs down a gold thread from page to page,
// with a knot where each part begins, and opens with a gilded initial as a
// printed chapter does. The last ends on where she is today, set apart on
// a lit knot, before the page of the teachers who brought her there.
export function StoryPage({ chapter, number }: StoryPageProps) {
  const [first, ...rest] = chapter.paragraphs;

  return (
    <Reading className="relative h-full">
      <div className="mx-auto my-auto w-full max-w-md py-5 lg:max-w-2xl">
        <PageHeading
          eyebrow={`Her Story · ${numerals[number - 1]}`}
          title={chapter.title}
        />
        <div
          data-thread
          className="story-thread mt-7 text-[1.0625rem] leading-normal text-ivory/90 lg:mt-10 lg:text-xl"
        >
          <p data-settle>
            <span className="story-initial text-gilded font-display">
              {first[0]}
            </span>
            {first.slice(1)}
          </p>
          {rest.map((paragraph) => (
            <p key={paragraph} data-settle>
              {paragraph}
            </p>
          ))}
          {chapter.ending && (
            <div data-settle className="story-today">
              <p className="text-gilded text-2xl leading-snug text-balance italic lg:text-3xl">
                {chapter.ending[0]}
              </p>
              <p className="mt-2 text-ivory/85 italic">{chapter.ending[1]}</p>
            </div>
          )}
        </div>
      </div>
    </Reading>
  );
}
