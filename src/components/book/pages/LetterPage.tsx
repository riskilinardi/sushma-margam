import type { Chapter, Thanks } from "@/content/thanks";
import { PageHeading } from "./PageHeading";
import { Reading } from "./Reading";
import "./letter.css";

const NUMERALS = ["I", "II", "III", "IV"];

type LetterPageProps = {
  chapter: Chapter;
  number: number;
};

// A page of Sushma's thank-yous. On a phone each name sits above her words;
// on a wide screen the names stand to the left of a gold rule, as credits do
// in a printed programme. A chapter that runs longer than the screen
// scrolls rather than shrinking her words.
export function LetterPage({ chapter, number }: LetterPageProps) {
  return (
    <Reading className="relative h-full">
      <div className="mx-auto my-auto w-full max-w-md py-5 lg:max-w-3xl">
        <PageHeading
          eyebrow={`From Sushma · ${NUMERALS[number - 1]}`}
          title={chapter.title}
        />
        <ul className="mt-7 space-y-6 lg:mt-10 lg:space-y-8">
          {chapter.thanks.map((thanks) => (
            <Entry key={thanks.to} thanks={thanks} />
          ))}
        </ul>
      </div>
    </Reading>
  );
}

function Entry({ thanks }: { thanks: Thanks }) {
  return (
    <li
      data-settle
      className="letter-entry lg:grid lg:grid-cols-[2fr_3fr] lg:gap-x-8"
    >
      <div className="lg:pt-1 lg:text-right">
        <h3 className="font-display text-[0.8rem] leading-snug tracking-[0.2em] text-balance text-gold-200 uppercase">
          {thanks.to}
        </h3>
        {thanks.aside && (
          <p className="mt-0.5 text-sm text-ivory/70 italic">
            {thanks.href ? (
              <a
                href={thanks.href}
                target="_blank"
                rel="noreferrer"
                className="underline decoration-gold-500/50 underline-offset-4 transition-colors hover:text-gold-200"
              >
                {thanks.aside}
              </a>
            ) : (
              thanks.aside
            )}
          </p>
        )}
      </div>
      <div className="letter-words mt-2 space-y-2 pl-4 text-[1.0625rem] leading-snug text-ivory/90 lg:mt-0 lg:pl-6 lg:text-lg">
        {thanks.words.map((paragraph) => (
          <p key={paragraph}>{withQuotes(paragraph)}</p>
        ))}
      </div>
    </li>
  );
}

// What she quotes (her dad's question, a song title) is set in gold.
// An apostrophe inside a quote, as in ‘I’m That Girl’, doesn't end it.
function withQuotes(text: string) {
  return text.split(/(“[^”]+”|‘.+?’(?!\w))/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="text-gold-200 italic">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
